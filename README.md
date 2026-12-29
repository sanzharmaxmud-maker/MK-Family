# MK Family

MK Family is a web-based AI guide with a chat interface and an optional WhatsApp integration through the Vonage Messages API.

**Live website:** https://mk-family-sanzharmaxmud-maker.vercel.app  
**Repository:** https://github.com/sanzharmaxmud-maker/MK-Family

## Features

- AI-powered chat on the website.
- Gemini API integration for AI responses.
- WhatsApp message handling through the Vonage Messages API Sandbox.
- Server-side API routes for inbound WhatsApp messages and delivery-status callbacks.
- Deployable on Vercel.

## Technology

- React 19 and TypeScript
- Vite and TanStack Start/Router
- Tailwind CSS
- Google Gemini API
- Vonage Messages API
- Vercel Functions

## Run locally

1. Install Node.js (a current LTS release is recommended).
2. Clone the repository:

   ```bash
   git clone https://github.com/sanzharmaxmud-maker/MK-Family.git
   cd MK-Family
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Add the required environment variables to your local environment or Vercel project settings. Never commit real credentials.

5. Start the development server:

   ```bash
   npm run dev
   ```

## Environment variables

Configure these values in Vercel Project Settings → Environment Variables (or in a local, untracked environment file):

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | API key used for Gemini AI responses |
| `VONAGE_API_KEY` | Vonage API key |
| `VONAGE_API_SECRET` | Vonage API secret |
| `VONAGE_WHATSAPP_FROM` | WhatsApp sender configured for the Vonage integration |

Do not publish API keys, API secrets, access tokens, or private configuration files.

## Vonage WhatsApp Sandbox

For Sandbox testing, configure the Vonage Sandbox inbound webhook to:

```text
https://mk-family-sanzharmaxmud-maker.vercel.app/api/vonage/inbound
```

Configure the delivery-status webhook to:

```text
https://mk-family-sanzharmaxmud-maker.vercel.app/api/vonage/status
```

The WhatsApp Sandbox requires the test user's WhatsApp account to join the Sandbox before messaging it. Sandbox availability and message restrictions are controlled by Vonage.

## Useful scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the app and run database migrations |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Run the test suite |
| `npm run lint` | Run ESLint |

## Deployment

The project is configured for deployment on Vercel. Connect this GitHub repository to a Vercel project, configure the environment variables in the Vercel dashboard, and deploy the `main` branch.

## Security

- Keep all credentials in environment variables.
- Never put API secrets in frontend code or commit them to Git.
- If a credential is ever committed or exposed, rotate it with the provider.
