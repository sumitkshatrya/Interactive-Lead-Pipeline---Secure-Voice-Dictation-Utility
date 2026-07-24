# Interactive Lead Pipeline & Secure Voice Dictation Utility

MERN application for lead capture and authenticated Deepgram voice-note transcription.

## Folder structure
- `client/` - React (Vite) + Tailwind + Router
- `server/` - Express + MongoDB (Mongoose) + JWT + Deepgram transcription

## Prerequisites
- Node.js 18+ (Node 20 LTS recommended)
- MongoDB running (local or Atlas)
- Deepgram API key (for voice transcription)

## Setup
### Server
```bash
cd server
cp .env.example .env
npm i
npm run dev
```

Set a long, unique `JWT_SECRET`, your `MONGODB_URI`, and `DEEPGRAM_API_KEY` in
`server/.env`. The repository ignores this file, so credentials stay local.

Authentication supports standard user accounts and admin accounts. A default
admin user is created in the database on startup using the credentials from
`.env`. To create additional admins through the signup screen, set a strong `ADMIN_INVITE_CODE` in
`server/.env`; normal signup always creates a standard user account.

For UI or API work without MongoDB, set `MONGODB_SKIP=true`. The health check
will still respond, while lead and note endpoints return `503` until the
database is available.

### Client
```bash
cd ../client
cp .env.example .env
npm i
npm run dev
```

## Build
```bash
# server
cd server && npm run build

# client
cd ../client && npm run build
```

## Verification

```bash
cd server && npm run lint
cd ../client && npm run build
```

Once the API is running, `curl http://localhost:5000/health` reports whether
MongoDB is connected.

## Notes
- Backend exposes:
  - `GET /health`
  - `POST /api/auth/login`
  - `POST /api/auth/signup`
  - `POST /api/leads`
- `POST /api/transcribe`
  - `GET /api/notes`
- `DELETE /api/notes/:id`

## Deepgram production configuration

The API key stays on the server: do not add `DEEPGRAM_API_KEY` to the client or
commit `server/.env`. The transcription endpoint submits uploaded audio to
Deepgram's prerecorded API using `DEEPGRAM_MODEL` (default: `nova-3`) with smart
formatting and punctuation enabled. Configure the client deployment URL with
`CLIENT_ORIGIN`, and set a suitable `MAX_UPLOAD_BYTES` for your deployment.
# Interactive-Lead-Pipeline---Secure-Voice-Dictation-Utility
