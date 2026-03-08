# demo-ecommerce-ai

A demo e-commerce backend with AI-powered features.
Used as a test fixture for [l10n-llm-auditor](https://github.com/YOUR_USERNAME/l10n-llm-auditor).

## Features
- Customer support chatbot (`src/chatbot.js`)
- Product description generator (`src/product-descriptions.ts`)
- Content moderation API (`api/content-moderator.ts`)
- Recommendation engine (`api/recommendations.py`)
- Translation service (`utils/translation-service.ts`)

## Intentional L10N issues (for scanner testing)
This repo contains deliberate localization bugs for auditor validation:
- `src/chatbot.js` — no locale context on any LLM call
- `src/product-descriptions.ts` — locale param received but never forwarded
- `api/recommendations.py` — mixed: one function missing locale, one drops it

## License
MIT
