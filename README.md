<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/0c95cfdc-6abb-4d98-9d32-efa08de64dfd

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env` and set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`.
   Generate a session secret with `openssl rand -hex 32`.
3. Set `GEMINI_API_KEY` if you use Gemini-backed features.
4. Run the app:
   `npm run dev`

Keep `.env` private and never commit real passwords, API keys, or session secrets.
