# Coy Discover

A mobile-first swipe discovery demo built with React, Express and MongoDB Atlas.

## Requirements
- Node.js 18+
- MongoDB Atlas database

## 1. Configure MongoDB
1. Create a MongoDB Atlas cluster.
2. Create a database user and allow your development IP in Network Access.
3. Copy the Node.js connection string.
4. Copy to `server/.env` and set `MONGODB_URI`.


## 2. Install dependencies
Open two terminals:

```bash
cd server
npm install
```

```bash
cd client
npm install
```

## 3. Seed the database
From `server/`:

```bash
npm run seed
```

This creates one demo user, 32 mock profiles, five incoming likes (not exposed in the feed), and one mutual match for the initial demo.
Running the seed script again resets the demo collections.

## 4. Start the application
Terminal 1, from `server/`:

```bash
npm run dev
```

Terminal 2, from `client/`:

```bash
npm run dev
```

Open http://localhost:5173.

## API
- `GET /api/health`
- `GET /api/feed`
- `POST /api/swipe` with `{ "targetUserId": "...", "action": "like" }` or `pass`
- `GET /api/matches`

The demo user is selected server-side. There is no external authentication, as allowed by the assignment.

## Privacy and matching notes
- Feed responses only contain profiles the demo user has not swiped on.
- Incoming likes are never returned by the feed endpoint.
- Only mutual likes create a Match document.
- The matches endpoint returns only Match documents containing the demo user.
- Swipe uniqueness is enforced by a MongoDB compound unique index.

 This assignment demo deliberately uses a single fixed demo user.
