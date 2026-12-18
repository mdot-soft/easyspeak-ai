# EasySpeak AI

**Learn English. Speak Confidently.**  
Powered by M DOT SOFT.

This is the initial Cloudflare Pages + Workers + D1 project scaffold. It includes:
- Responsive web/PWA starter interface
- Finalized EasySpeak emblem logo in `public/assets/`
- Cloudflare Worker API scaffold
- D1 database schema for users, learning progress, vocabulary and subscriptions

## Before deployment
1. Create a Cloudflare D1 database named `easyspeak-ai-db`.
2. Replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` in `wrangler.toml` with the actual database ID.
3. Run the SQL in `database/schema.sql` against the D1 database.
4. Deploy using Wrangler from the project root: `npx wrangler deploy`.

## Important
This is the first project scaffold, not a production-ready release. Student authentication, secure sessions, AI chat/voice provider integration, pronunciation scoring, payments and admin controls still need to be implemented and tested. Do not collect real student passwords until authentication is completed.

## Planned next modules
1. Secure student/admin authentication
2. AI tutor chat with Hindi, Urdu and Marathi explanations
3. Speech recognition and text-to-speech
4. Lessons, roleplay and vocabulary
5. Progress tracking and admin dashboard
6. Subscription/payment integration
