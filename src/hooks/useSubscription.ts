import { useState, useEffect } from 'react';

interface SubscriptionStatus {
  valid: boolean;
  status: 'active' | 'trialing' | 'inactive' | 'no_subscription' | 'checking';
  features?: {
    maxPatients: number | 'unlimited';
    audioRecording: boolean;
    aiTranscription: boolean;
    aiSummaries: boolean;
    exportData: boolean;
    cloudSync: boolean;
    prioritySupport: boolean;
  };
  trialEnd?: Date;
  currentPeriodEnd?: Date;
  message?: string;
}

export function useSubscription() {
  const [subscription, setSubscription] = useState<SubscriptionStatus>({
    valid: false,
    status: 'checking'
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkSubscription();

    // Re-check subscription every 5 minutes
    const interval = setInterval(checkSubscription, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const checkSubscription = async () => {
    try {
      // Get stored email from localStorage
      const email = localStorage.getItem('user_email');
      const licenseKey = localStorage.getItem('license_key');

      if (!email && !licenseKey) {
        // No credentials, user needs to sign up
        setSubscription({
          valid: false,
          status: 'no_subscription',
          message: 'Please subscribe to access premium features'
        });
        setIsLoading(false);
        return;
      }

      // Verify with Netlify function
      const response = await fetch('/.netlify/functions/verify-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, licenseKey })
      });

      const data = await response.json();

      if (data.valid) {
        setSubscription({
          valid: true,
          status: data.status,
          features: data.features,
          trialEnd: data.trialEnd ? new Date(data.trialEnd) : undefined,
          currentPeriodEnd: data.subscription?.currentPeriodEnd
            ? new Date(data.subscription.currentPeriodEnd)
            : undefined
        });

        // Store customer ID for future reference
        if (data.customerId) {
          localStorage.setItem('stripe_customer_id', data.customerId);
        }
      } else {
        setSubscription({
          valid: false,
          status: data.status || 'inactive',
          message: data.message || 'Subscription not active'
        });
      }
    } catch (error) {
      console.error('Failed to verify subscription:', error);

      // In case of network error, allow limited functionality
      setSubscription({
        valid: true, // Allow basic features offline
        status: 'active',
        features: {
          maxPatients: 5,
          audioRecording: true,
          aiTranscription: false,
          aiSummaries: false,
          exportData: true,
          cloudSync: false,
          prioritySupport: false
        },
        message: 'Working offline - limited features available'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const hasFeature = (feature: keyof SubscriptionStatus['features']) => {
    return subscription.features?.[feature] === true;
  };

  const canAddPatient = (currentCount: number) => {
    const max = subscription.features?.maxPatients;
    if (max === 'unlimited') return true;
    return currentCount < (max || 0);
  };

  return {
    subscription,
    isLoading,
    hasFeature,
    canAddPatient,
    checkSubscription
  };
}