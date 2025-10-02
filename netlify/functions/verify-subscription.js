// Verify user subscription status
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event, context) => {
  // Enable CORS
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
      }
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const { email, licenseKey } = JSON.parse(event.body);

    if (!email && !licenseKey) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          valid: false,
          error: 'Email or license key required'
        })
      };
    }

    // Look up customer in Stripe
    let customer = null;
    if (email) {
      const customers = await stripe.customers.list({
        email: email,
        limit: 1
      });
      customer = customers.data[0];
    }

    if (!customer) {
      return {
        statusCode: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          valid: false,
          status: 'no_subscription',
          message: 'No subscription found'
        })
      };
    }

    // Get active subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: customer.id,
      status: 'active',
      limit: 1
    });

    const activeSubscription = subscriptions.data[0];

    if (!activeSubscription) {
      // Check for trialing subscriptions
      const trialingSubs = await stripe.subscriptions.list({
        customer: customer.id,
        status: 'trialing',
        limit: 1
      });

      if (trialingSubs.data[0]) {
        return {
          statusCode: 200,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            valid: true,
            status: 'trialing',
            trialEnd: new Date(trialingSubs.data[0].trial_end * 1000),
            features: getAllFeatures(), // Give full access during trial
            customerId: customer.id
          })
        };
      }

      return {
        statusCode: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          valid: false,
          status: 'inactive',
          message: 'Subscription is not active'
        })
      };
    }

    // Subscription is active
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valid: true,
        status: 'active',
        subscription: {
          id: activeSubscription.id,
          currentPeriodEnd: new Date(activeSubscription.current_period_end * 1000),
          cancelAtPeriodEnd: activeSubscription.cancel_at_period_end,
          priceId: activeSubscription.items.data[0].price.id
        },
        features: getFeaturesForPlan(activeSubscription.items.data[0].price.id),
        customerId: customer.id
      })
    };

  } catch (error) {
    console.error('Subscription verification error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valid: false,
        error: 'Failed to verify subscription'
      })
    };
  }
};

function getAllFeatures() {
  return {
    maxPatients: 'unlimited',
    audioRecording: true,
    aiTranscription: true,
    aiSummaries: true,
    exportData: true,
    cloudSync: true,
    prioritySupport: true
  };
}

function getFeaturesForPlan(priceId) {
  // Map price IDs to feature sets
  const planFeatures = {
    'price_basic': {
      maxPatients: 10,
      audioRecording: true,
      aiTranscription: false,
      aiSummaries: false,
      exportData: true,
      cloudSync: false,
      prioritySupport: false
    },
    'price_professional': {
      maxPatients: 100,
      audioRecording: true,
      aiTranscription: true,
      aiSummaries: true,
      exportData: true,
      cloudSync: true,
      prioritySupport: false
    },
    'price_enterprise': getAllFeatures()
  };

  // Default to professional features if price ID not found
  return planFeatures[priceId] || planFeatures['price_professional'];
}