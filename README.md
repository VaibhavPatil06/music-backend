# Decentrawood Backend

This is a runnable implementation of the Decentrawood music backend with core features: user auth, uploads to IPFS, basic song model, streaming events, rewards distribution, queues, and socket.io integration.

Prerequisites:
- Node.js >= 20
- MongoDB
- Redis
- (Optional) IPFS daemon for full IPFS integration
- ffprobe/ffmpeg for accurate audio probing

Quick start (local):
1. Copy environment variables:
   cp env.example .env
   Edit .env to set secrets and URIs.

2. Install dependencies:
   npm install

3. Run the application:
   npm start

Development:
- Start in dev mode with nodemon:
  npm run dev

Docker (recommended):
- Start services with docker-compose:
  docker compose up --build

API docs:
- After server starts, visit http://localhost:4000/api/docs

Main endpoints:
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/refresh
- POST /api/auth/logout
- GET /api/auth/me
- POST /api/artists (create song)
- POST /api/artists/:id/upload (multipart audio upload)
- POST /api/users/stream/start
- POST /api/users/stream/stop

Notes:
- Many external integrations are stubbed for demo: paymentAdapter, searchAdapter, IPFS pinning (can use local IPFS daemon).
- The system uses BullMQ for background work (requires Redis).

Running tests:
- Tests are not included in this trimmed example. Add jest + mongodb-memory-server tests as needed.

Security:
- Ensure JWT secrets are set to secure values.
- Use HTTPS and secure cookies in production.

License: MIT
