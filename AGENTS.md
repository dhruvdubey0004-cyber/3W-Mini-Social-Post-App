# Project Rules (AGENTS.md)

- **Frontend**: React + Basic CSS only. Do not use TailwindCSS.
- **Backend**: Node.js + Express + MongoDB. Use only 2 collections: `users` and `posts`.
- **Auth & Security**: Always hash passwords with `bcryptjs` and use JWT for authentication.
- **Secrets**: Keep all secrets (`MONGO_URI`, `JWT_SECRET`, `PORT`) in `.env`. Never hardcode them in code.
