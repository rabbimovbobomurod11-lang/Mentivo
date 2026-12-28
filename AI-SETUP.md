# Mentivo AI backend setup

Mentivo is hosted on GitHub Pages, which serves static files and cannot safely hold an OpenAI API key. This repository includes a Cloudflare Worker backend in `worker.js`.

## Before setup
An adult parent/guardian should manage the AI provider account, billing, API key, and deployment. API usage may incur charges. Never commit an API key to GitHub or place it in `index.html`.

## 1. Create the backend
1. In Cloudflare, create a new Worker.
2. Paste the contents of `worker.js` into its editor and deploy.
3. In the Worker settings, open **Settings → Variables and Secrets**.
4. Add a Secret named `OPENAI_API_KEY` with the API key value.
5. Optionally add a plain variable named `OPENAI_MODEL` if your project uses a different supported model. The default in this file is `gpt-6.3-astra`.
6. Deploy the Worker again after setting secrets.

Cloudflare's official secrets guide: https://developers.cloudflare.com/workers/configuration/secrets/

## 2. Connect Mentivo
After deploying, copy the Worker URL. In `index.html`, set this line to that URL:

```js
const endpoint=window.MENTIVO_AI_ENDPOINT||"";
```

For the first simple setup, replace the empty string with the Worker URL plus the route if you use one, for example:

```js
const endpoint="https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev";
```

Commit the change to GitHub. The Worker currently allows the Mentivo GitHub Pages origin and local Wrangler preview origins.

## 3. Test
Open Mentivo, go to AI Tutor, send a short test question, then test a follow-up question to verify conversation context.

## Notes
- The browser sends the recent chat turns to the Worker; this starter backend does not store chat transcripts in a database.
- A small in-memory guard is not a production-grade abuse/rate-limit system. Before public launch, add durable per-user rate limits, usage budgets, and monitoring.
- Do not ask learners to submit passwords, payment data, or sensitive personal information.
- The API model must be enabled for the provider project. If the default model is unavailable, set `OPENAI_MODEL` to a model available to that project.
