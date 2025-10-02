import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Zap, Shield, Brain, Loader2 } from 'lucide-react';

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  priceId: string; // Stripe Price ID
  description: string;
  features: string[];
  notIncluded?: string[];
  recommended?: boolean;
}

const plans: PricingPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    price: 29,
    priceId: 'price_basic', // TODO: Replace with your actual Stripe Price ID from dashboard
    description: 'Perfect for individual therapists starting with EMDR',
    features: [
      'Up to 10 patients',
      'Basic bilateral stimulation',
      'Session recording',
      'Local data storage',
      'Export session notes'
    ],
    notIncluded: [
      'AI transcription',
      'AI summaries',
      'Cloud sync'
    ]
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 79,
    priceId: 'price_professional', // Replace with actual Stripe Price ID
    description: 'For established practices with multiple clients',
    features: [
      'Up to 100 patients',
      'Advanced bilateral patterns',
      'AI-powered transcription',
      'Smart session summaries',
      'Cloud backup & sync',
      'Priority email support',
      'HIPAA compliance tools'
    ],
    recommended: true
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 199,
    priceId: 'price_enterprise', // Replace with actual Stripe Price ID
    description: 'For clinics and group practices',
    features: [
      'Unlimited patients',
      'All Professional features',
      'Multi-therapist support',
      'Advanced analytics',
      'Custom integrations',
      'Dedicated support',
      'Training sessions',
      'White-label options'
    ]
  }
];

export function PricingPage() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');

  const handleSubscribe = async (plan: PricingPlan) => {
    setSelectedPlan(plan.id);
    setIsLoading(true);

    try {
      // Get user email if not already provided
      const userEmail = email || localStorage.getItem('user_email') || prompt('Enter your email:');

      if (!userEmail) {
        alert('Email is required for subscription');
        setIsLoading(false);
        return;
      }

      // Call Netlify function to create Stripe checkout session
      const response = await fetch('/.netlify/functions/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: plan.priceId,
          userId: localStorage.getItem('user_id') || 'pending',
          email: userEmail
        }),
      });

      const data = await response.json();

      if (data.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        throw new Error('Failed to create checkout session');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      alert('Failed to start subscription. Please try again.');
    } finally {
      setIsLoading(false);
      setSelectedPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-bold text-white mb-4"
          >
            Choose Your Plan
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-slate-300"
          >
            Start with a 7-day free trial. Cancel anytime.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-green-600/20 text-green-400 rounded-full"
          >
            <Shield size={16} />
            <span className="text-sm font-medium">HIPAA Compliant • Bank-Level Security</span>
          </motion.div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.3 }}
              className={`relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl border ${
                plan.recommended
                  ? 'border-blue-500/50 shadow-xl shadow-blue-500/20'
                  : 'border-slate-700/50'
              } p-8 hover:scale-105 transition-transform duration-300`}
            >
              {plan.recommended && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-bold px-4 py-1 rounded-full">
                    RECOMMENDED
                  </div>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-slate-400 text-sm mb-4">{plan.description}</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-white">${plan.price}</span>
                  <span className="text-slate-400">/month</span>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-2">
                    <Check className="text-green-400 mt-0.5" size={16} />
                    <span className="text-slate-300 text-sm">{feature}</span>
                  </div>
                ))}
                {plan.notIncluded?.map((feature) => (
                  <div key={feature} className="flex items-start gap-2 opacity-50">
                    <X className="text-slate-500 mt-0.5" size={16} />
                    <span className="text-slate-500 text-sm line-through">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Subscribe Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSubscribe(plan)}
                disabled={isLoading && selectedPlan === plan.id}
                className={`w-full py-3 px-4 rounded-xl font-medium transition-all ${
                  plan.recommended
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white'
                    : 'bg-slate-700 hover:bg-slate-600 text-white'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isLoading && selectedPlan === plan.id ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 size={18} className="animate-spin" />
                    Processing...
                  </div>
                ) : (
                  'Start Free Trial'
                )}
              </motion.button>
            </motion.div>
          ))}
        </div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-wrap items-center justify-center gap-8 py-8 border-t border-slate-800"
        >
          <div className="flex items-center gap-2 text-slate-400">
            <Zap className="text-yellow-400" size={20} />
            <span>Instant activation</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Shield className="text-green-400" size={20} />
            <span>Secure payments via Stripe</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Brain className="text-purple-400" size={20} />
            <span>AI-powered features</span>
          </div>
        </motion.div>

        {/* FAQ or Additional Info */}
        <div className="mt-12 text-center">
          <p className="text-slate-400 mb-4">
            Questions? Email us at{' '}
            <a href="mailto:support@emdr-system.com" className="text-blue-400 hover:text-blue-300">
              support@emdr-system.com
            </a>
          </p>
          <p className="text-xs text-slate-500">
            By subscribing, you agree to our Terms of Service and Privacy Policy.
            <br />
            Your payment information is processed securely by Stripe.
          </p>
        </div>
      </div>
    </div>
  );
}