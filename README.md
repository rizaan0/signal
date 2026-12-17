# Signal

Signal is a workspace for Gmail and Calendar. You describe what you want in ordinary language. Signal searches mail, reads threads, and drafts replies. Sending, replying, and changing the calendar wait until you confirm.

Public pages for the product live at `/privacy` and `/terms`.

## What you can do

- **Inbox.** Open connected mail, refresh it, and read a short heading for each message. Promotional and no-reply mail is tagged.
- **Search.** Look through mail by sender, date, or phrase.
- **Chat.** Ask Signal to find a thread, summarize it, archive it, star it, trash it, or draft a reply. Sends and replies need your approval.
- **Calendar.** List what is coming up, then create, update, or delete events after you confirm.
- **Conversations.** Chats stay in the sidebar so you can return to them.
- **Account.** Connect or disconnect Gmail, edit your profile, choose notifications, and delete chat history. Gmail messages stay in Gmail.

## Stack

- **Next.js 16** with the App Router, on React 19
- **Supabase** for sign-in, accounts, conversations, and connected inboxes
- **Google Gemini** for chat, called from the server
- **Gmail and Google Calendar** through the Google APIs, with OAuth tokens stored for each connected inbox
- **Tailwind CSS 4** and **Framer Motion** for layout and motion

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/rizaan0/signal.git
cd signal
npm install
```

### 2. Environment

Copy `.env.example` to `.env` and fill it in.

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Gemini
GEMINI_API_KEY=your_gemini_api_key

# Google OAuth for Gmail and Calendar
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GMAIL_REDIRECT_URI=http://localhost:3000/api/gmail/callback
```

`GMAIL_REDIRECT_URI` is the full callback URL. Locally it is the value above. In production, set it to your deployed callback, for example `https://your-domain.example/api/gmail/callback`. The app does not fall back to localhost if this is missing.

Optional:

- `LLM_MODEL` overrides the Gemini model. The default is `gemini-3.7-flash`.
- `TOKEN_ENCRYPTION_KEY` is a 32-byte hex key. When it is set, Gmail tokens are stored encrypted. Leave it unset only for local development.

### 3. Supabase

In the Supabase SQL editor, run `supabase/setup.sql` once. It creates the tables the app expects and can be run again safely.

The same schema is split into ordered files under `supabase/migrations/` if you prefer to apply it step by step:

```
supabase/migrations/0001_init.sql
supabase/migrations/0002_audit_logs.sql
supabase/migrations/0003_user_preferences.sql
supabase/migrations/0004_supabase_auth.sql
```

For Google sign-in, open Authentication, then Providers, and enable Google with the same client id and secret. Supabase’s own callback is:

```
https://your-project.supabase.co/auth/v1/callback
```

That URL is for signing in. It is separate from `GMAIL_REDIRECT_URI`, which connects a mailbox.

### 4. Google Cloud

1. Create a project in [Google Cloud Console](https://console.cloud.google.com).
2. Enable the Gmail API and the Google Calendar API.
3. Create an OAuth client of type Web application.
4. Add both redirect URIs: the Supabase auth callback, and the exact `GMAIL_REDIRECT_URI` for each environment.
5. On the consent screen, add these scopes:
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/gmail.modify`
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/calendar.events`
6. The consent screen also asks for a public privacy policy and terms of service. Use `/privacy` and `/terms` on the deployed site.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The landing page is always the first screen. Get started opens Create account when you are signed out, and the chat when this browser is already signed in.

## How the repo is laid out

```
src/
  app/
    page.tsx                 Landing
    privacy/  terms/         Public legal pages
    legal/                   Same documents for a signed-in reader
    (auth)/                  Create account and welcome back
    (app)/                   Chat, inbox, search, conversations, account
    api/                     Session, Gmail connect, inbox, preferences
  components/                Landing, auth frame, chat, inbox, account UI
  lib/
    agent.ts                 Turns a request into tool calls
    llm.ts                   Gemini requests, server only
    gmail.ts                 OAuth client and token refresh
    gmail-tools.ts           Mail search, read, send, archive, and related actions
    calendar-tools.ts        List, create, update, and delete events
supabase/
  setup.sql                  Full schema, safe to re-run
  migrations/                The same schema, one step at a time
```
