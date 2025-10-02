# 🚀 EMDR System - Netlify Deployment Guide

## Quick Start Deployment (15 minutes)

### Step 1: Set Up Stripe (5 minutes)
1. Go to [stripe.com](https://stripe.com) and create an account
2. Get your API keys from the Dashboard:
   - **Test keys** for development (start with these!)
   - **Live keys** for production (after testing)
3. Create your subscription products:
   - Go to Products → Add Product
   - Create 3 products: Basic ($29), Professional ($79), Enterprise ($199)
   - For each product, create a **recurring** price
   - Copy each Price ID (starts with `price_`)

### Step 2: Prepare Your Code (2 minutes)

1. Update the Price IDs in `src/components/PricingPage.tsx`:
```javascript
priceId: 'price_1ABC123...', // Replace with your actual Stripe Price ID
```

2. Install Stripe dependency:
```bash
npm install stripe
```

3. Commit your changes:
```bash
git add .
git commit -m "Add payment integration"
git push origin main
```

### Step 3: Deploy to Netlify (5 minutes)

#### Option A: Deploy via Netlify CLI
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize and deploy
netlify init
netlify deploy --prod
```

#### Option B: Deploy via GitHub
1. Push code to GitHub
2. Go to [app.netlify.com](https://app.netlify.com)
3. Click "Add new site" → "Import an existing project"
4. Connect GitHub and select your repo
5. Build settings will auto-detect from `netlify.toml`
6. Click "Deploy site"

### Step 4: Configure Environment Variables (3 minutes)

In Netlify Dashboard → Site Settings → Environment Variables, add:

```env
# Stripe Keys (get from Stripe Dashboard)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Optional: For AI features
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Your site URL
URL=https://your-site.netlify.app
```

### Step 5: Set Up Stripe Webhook

1. In Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://your-site.netlify.app/.netlify/functions/stripe-webhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Copy the webhook signing secret → Add to Netlify env vars as `STRIPE_WEBHOOK_SECRET`

## 🎉 You're Live!

Your app is now deployed with:
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Serverless payment processing
- ✅ Subscription management
- ✅ 125,000 free function calls/month

## Testing Your Deployment

### Test Subscription Flow:
1. Visit your site: `https://your-site.netlify.app`
2. Click "Pricing" or "Subscribe"
3. Use Stripe test card: `4242 4242 4242 4242`
4. Any future date, any CVC
5. Verify subscription activated

### Test Cards:
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Requires authentication: `4000 0025 0000 3155`

## Cost Breakdown

### Monthly Costs:
- **Netlify Free Tier**: $0
  - 100GB bandwidth
  - 300 build minutes
  - 125k function invocations
- **Stripe**: ~2.9% + 30¢ per transaction
- **Total to start**: $0/month + transaction fees

### When to Upgrade:
- Over 125k function calls → Netlify Pro ($19/month)
- Need team features → Netlify Team ($29/month per member)
- High volume → Consider dedicated infrastructure

## Database Options (Optional)

### Option 1: Neon PostgreSQL (Recommended)
```javascript
// Sign up at neon.tech (free tier: 3GB)
// Add to environment variables:
DATABASE_URL=postgresql://user:pass@host/db
```

### Option 2: Netlify Blobs (Simple)
```javascript
// Built-in key-value storage
// No additional setup needed
import { getStore } from '@netlify/blobs';
const store = getStore('subscriptions');
```

## Advanced Features

### Add Customer Portal:
```javascript
// In netlify/functions/create-portal.js
const session = await stripe.billingPortal.sessions.create({
  customer: customerId,
  return_url: `${process.env.URL}/dashboard`,
});
```

### Add Usage-Based Billing:
```javascript
// Track API calls or session minutes
await stripe.subscriptionItems.createUsageRecord(
  subscriptionItemId,
  { quantity: 100, timestamp: 'now' }
);
```

## Monitoring & Analytics

### Free Options:
1. **Netlify Analytics** (built-in): Basic traffic stats
2. **Stripe Dashboard**: Revenue, MRR, churn
3. **Sentry** (free tier): Error tracking
4. **LogRocket** (free tier): Session replay

## Security Checklist

- [x] Environment variables set (never commit secrets!)
- [x] HTTPS enabled (automatic with Netlify)
- [x] Webhook signature verification
- [x] CORS headers configured
- [x] Rate limiting on functions (Netlify handles this)

## Support & Next Steps

### Common Issues:
1. **"Function timeout"**: Functions have 10s limit, use background processing
2. **"CORS error"**: Check headers in function responses
3. **"Subscription not found"**: Ensure webhook events are received

### Scale Your App:
1. Add more subscription tiers
2. Implement team/organization accounts
3. Add usage analytics
4. Create affiliate program
5. Add white-label options

### Get Help:
- Netlify Forums: answers.netlify.com
- Stripe Discord: discord.gg/stripe
- Your app issues: support@your-domain.com

## 🎊 Congratulations!

You now have a production-ready EMDR therapy system with:
- Secure payment processing
- Subscription management
- Global CDN distribution
- Serverless scalability
- HIPAA-ready infrastructure

**Time to market: 15 minutes**
**Starting cost: $0/month**
**Revenue potential: Unlimited**

Ready to scale? The infrastructure handles thousands of users without changes!