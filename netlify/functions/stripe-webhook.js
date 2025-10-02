// Stripe Webhook Handler for subscription events
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Simple in-memory store (replace with database in production)
// In production, use Neon PostgreSQL or Netlify Blobs
const subscriptions = new Map();

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  const sig = event.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let stripeEvent;

  try {
    // Verify webhook signature
    stripeEvent = stripe.webhooks.constructEvent(
      event.body,
      sig,
      webhookSecret
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Invalid signature' })
    };
  }

  // Handle different event types
  switch (stripeEvent.type) {
    case 'checkout.session.completed':
      const session = stripeEvent.data.object;
      console.log('Checkout completed:', session.id);

      // Store subscription info
      if (session.subscription) {
        const subscription = await stripe.subscriptions.retrieve(session.subscription);
        await storeSubscription({
          customerId: session.customer,
          subscriptionId: session.subscription,
          status: subscription.status,
          email: session.customer_email,
          userId: session.metadata.userId,
          currentPeriodEnd: new Date(subscription.current_period_end * 1000)
        });
      }
      break;

    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      const subscription = stripeEvent.data.object;
      console.log('Subscription updated:', subscription.id);

      await updateSubscription({
        subscriptionId: subscription.id,
        status: subscription.status,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000)
      });
      break;

    case 'invoice.payment_failed':
      const invoice = stripeEvent.data.object;
      console.log('Payment failed for:', invoice.customer);
      // Handle failed payment (send email, update status, etc.)
      break;

    default:
      console.log(`Unhandled event type: ${stripeEvent.type}`);
  }

  return {
    statusCode: 200,
    body: JSON.stringify({ received: true })
  };
};

// Helper functions (replace with actual database calls)
async function storeSubscription(data) {
  // In production, store in PostgreSQL via Neon
  subscriptions.set(data.email, data);
  console.log('Subscription stored:', data);
}

async function updateSubscription(data) {
  // In production, update in PostgreSQL via Neon
  const existing = Array.from(subscriptions.values())
    .find(sub => sub.subscriptionId === data.subscriptionId);

  if (existing) {
    Object.assign(existing, data);
    console.log('Subscription updated:', existing);
  }
}