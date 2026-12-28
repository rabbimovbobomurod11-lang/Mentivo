# Mentivo AI — free setup

Mentivo uses a Cloudflare Worker as a private backend and Cloudflare Workers AI for text generation. GitHub Pages cannot safely store AI credentials.

## Cost
Cloudflare currently documents a Workers AI free allocation of 10,000 Neurons per day on the Workers Free plan. If the daily free allocation is exhausted, requests fail until the allocation resets. Do not upgrade to a paid plan for this setup. Check the official pricing page before enabling anything: https://developers.cloudflare.com/workers-ai/platform/pricing/

Some models or account features may have separate requirements. If the dashboard asks for a payment method, paid plan, or upgrade, stop and review it with a parent/guardian rather than continuing.

## Adult-managed account
Because account and service terms can have age requirements, a parent or legal guardian should create/manage the Cloudflare account and review its terms. Do not share passwords, API keys, or payment information in chat or commit them to GitHub.

## 1. Create the Worker
1. A parent/guardian signs in to Cloudflare.
2. Open **Workers & Pages** and create a Worker.
3. Paste the repository's `worker.js` contents into the Worker editor and deploy.
4. Open the Worker **Settings → Bindings** section.
5. Add a **Workers AI** binding with the variable/binding name exactly `AI`.
6. Save and deploy again.

Official guide: https://developers.cloudflare.com/workers-ai/get-started/dashboard/
Binding details: https://developers.cloudflare.com/workers-ai/configuration/bindings/

## 2. Connect the Worker to Mentivo
1. Copy the deployed Worker URL (it ends in `.workers.dev`).
2. In `index.html`, find:
   `const endpoint=window.MENTIVO_AI_ENDPOINT||"";`
3. Replace the empty string with the Worker URL, for example:
   `const endpoint="https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev";`
4. Commit the change to the GitHub repository.
5. Wait for GitHub Pages to update, then open Mentivo → AI Tutor.

The Worker only accepts requests from the Mentivo GitHub Pages origin and local development origins listed in `worker.js`.

## 3. Free usage limit
The current documented free allocation is 10,000 Neurons per day. The exact number of messages depends on model, prompt length, and answer length. If the limit is reached, the Worker returns a friendly limit message and does not switch to paid usage. Do not enable a paid plan just to continue chatting.

## 4. Test
Send a short test question, then ask a follow-up question to check chat context. If the Worker says its AI binding is missing, check that the binding name is exactly `AI` and redeploy.

## Privacy and limitations
- The browser sends only the recent chat turns needed for context to the Worker.
- This starter version does not store chat transcripts in a database.
- Do not send passwords, payment data, private documents, or other sensitive personal information.
- This is a learning assistant, not an official IELTS/SAT scoring service.
- Free-tier quotas and model availability can change; re-check the official pricing and model documentation periodically.
