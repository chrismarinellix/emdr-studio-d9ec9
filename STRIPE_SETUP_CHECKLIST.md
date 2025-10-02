# ✅ Stripe Setup Checklist

## Account Creation
- [ ] Go to [stripe.com/register](https://dashboard.stripe.com/register)
- [ ] Create account with your email
- [ ] Verify email address
- [ ] Turn on **Test Mode** (toggle at top of dashboard)

## Get Your Keys (Developers → API Keys)
- [ ] Copy **Publishable key** (starts with `pk_test_`)
- [ ] Copy **Secret key** (starts with `sk_test_`)
- [ ] Save them somewhere safe

## Create Products (Products → Add Product)

### Basic Plan ($29/month)
- [ ] Name: "EMDR System Basic"
- [ ] Price: $29.00 monthly
- [ ] Copy the Price ID: ________________________

### Professional Plan ($79/month)
- [ ] Name: "EMDR System Professional"
- [ ] Price: $79.00 monthly
- [ ] Copy the Price ID: ________________________

### Enterprise Plan ($199/month)
- [ ] Name: "EMDR System Enterprise"
- [ ] Price: $199.00 monthly
- [ ] Copy the Price ID: ________________________

## Update Your Code

1. Open `src/components/PricingPage.tsx`
2. Replace the price IDs:
```javascript
// Line 21
priceId: 'price_YOUR_BASIC_ID_HERE',

// Line 38
priceId: 'price_YOUR_PROFESSIONAL_ID_HERE',

// Line 54
priceId: 'price_YOUR_ENTERPRISE_ID_HERE',
```

## Test Cards for Development

Use these card numbers for testing:

| Card | Number | Use Case |
|------|--------|----------|
| ✅ Success | 4242 4242 4242 4242 | Payment succeeds |
| ❌ Declined | 4000 0000 0000 0002 | Payment fails |
| 🔐 3D Secure | 4000 0025 0000 3155 | Requires authentication |

- **Expiry**: Any future date (e.g., 12/34)
- **CVC**: Any 3 digits (e.g., 123)
- **ZIP**: Any valid ZIP (e.g., 12345)

## After Deployment (Later)

### Set up Webhook (for production)
1. Go to Developers → Webhooks
2. Add endpoint: `https://YOUR-SITE.netlify.app/.netlify/functions/stripe-webhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Copy webhook signing secret

### Add to Netlify Environment Variables
1. Go to Netlify Dashboard → Site Settings → Environment Variables
2. Add:
   - `STRIPE_SECRET_KEY` = your secret key
   - `STRIPE_PUBLISHABLE_KEY` = your publishable key
   - `STRIPE_WEBHOOK_SECRET` = webhook secret

## Quick Test Flow

1. Visit your pricing page
2. Click "Start Free Trial" on any plan
3. Use test card: 4242 4242 4242 4242
4. Complete checkout
5. Check Stripe Dashboard → Payments to see the transaction

## Common Questions

**Q: Do I need a business to start?**
A: No! You can test everything in Test Mode without any business details.

**Q: When do I need real business info?**
A: Only when you're ready to accept real payments (go live).

**Q: Is Test Mode free?**
A: Yes, completely free. No charges for test transactions.

**Q: How do I switch to live mode?**
A: Toggle "Test mode" off in dashboard, complete business verification, use live API keys.

## Need Help?

- Stripe Docs: [stripe.com/docs](https://stripe.com/docs)
- Stripe Support: Available 24/7 in dashboard
- Test Dashboard: [dashboard.stripe.com/test](https://dashboard.stripe.com/test)