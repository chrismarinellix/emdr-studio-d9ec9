#!/bin/bash

echo "🚀 EMDR System - Netlify Deployment Script"
echo "==========================================="

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo "📦 Installing Netlify CLI..."
    npm install -g netlify-cli
fi

# Check if logged in to Netlify
echo "🔐 Checking Netlify authentication..."
netlify status || netlify login

# Build the project
echo "🔨 Building the project..."
npm run build

# Initialize Netlify site if not already done
if [ ! -f ".netlify/state.json" ]; then
    echo "🌐 Initializing Netlify site..."
    netlify init
fi

# Deploy to Netlify
echo "🚀 Deploying to Netlify..."
netlify deploy --prod

echo ""
echo "✅ Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Go to your Netlify dashboard"
echo "2. Add environment variables:"
echo "   - STRIPE_SECRET_KEY"
echo "   - STRIPE_PUBLISHABLE_KEY"
echo "   - STRIPE_WEBHOOK_SECRET"
echo "3. Set up Stripe webhook endpoint"
echo "4. Test with Stripe test cards"
echo ""
echo "📖 See DEPLOYMENT_GUIDE.md for detailed instructions"