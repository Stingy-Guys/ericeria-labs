# ERICERIA LABS

A production-oriented React and Cloudflare Pages landing experience for ERICERIA LABS CO., LTD.

## Development

```sh
npm install
npm run dev
```

The chatbot operates through `POST /api/chat`. The local `.env` file contains launch placeholders and is intentionally ignored by Git. Valid credentials are configured only in the Cloudflare Pages runtime.

```sh
npm run build
```

## Cloudflare Pages

- Build command: `npm run build`
- Build output: `dist`
- Production branch: `main`
- Functions directory: `functions`

Configure `XAI_API_KEY` as a secret and set `XAI_BASE_URL`, `XAI_MODEL`, `APP_NAME`, `APP_URL`, `COMPANY_NAME`, and `CONTACT_EMAIL` as environment variables.

The production chatbot uses xAI after `XAI_API_KEY`, `XAI_MODEL`, and `XAI_BASE_URL` are configured in Cloudflare Pages.