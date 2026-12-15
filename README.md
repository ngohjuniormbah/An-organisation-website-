# La Gloire de Dieu Website

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set a strong `ADMIN_PASSWORD` and generate `ADMIN_SESSION_SECRET` with:

   ```sh
   openssl rand -hex 32
   ```

4. Start the website with `npm run dev`.

Keep `.env` private. Never commit passwords, API keys, or session secrets.

## Deploy

Configure `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` as environment variables in the hosting provider. Set `SITE_URL` to the public site origin when using a custom domain, for example `https://example.org` (no path). Vercel's production domain is used automatically when `SITE_URL` is unset.

The app serves `/robots.txt` and `/sitemap.xml`. Since the site uses hash-based navigation, the sitemap lists only the homepage. Page titles, descriptions, language metadata, and structured data follow the selected French or English language; admin and member login views are marked `noindex`.

The deployment also sets browser security headers. These headers improve defense in depth but do not replace secure environment variables, dependency updates, or access controls.
