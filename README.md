# CodeArena — Real-Time Multiplayer DSA Competition

A full-stack MERN web application for real-time competitive programming. Multiple users join a room, receive the same DSA problem simultaneously, write code in a Monaco Editor, and submit for live Judge0 execution. A real-time leaderboard ranks players by correctness and speed.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TailwindCSS, Monaco Editor |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Real-Time | Socket.IO |
| Code Execution | Judge0 (via RapidAPI) |
| Auth | JWT + bcryptjs |

---

## Project Structure

```
WE_mini_project/
├── client/                    # React + Vite frontend
│   ├── src/
│   │   ├── pages/             # Login, Signup, Dashboard, Room, Match
│   │   ├── components/        # Navbar, PlayerList, CodeEditor, Leaderboard
│   │   ├── context/           # AuthContext (JWT state)
│   │   ├── socket/            # Socket.IO singleton
│   │   └── services/          # Axios API instance
│   └── package.json
│
└── server/                    # Express backend
    ├── controllers/           # authController, roomController
    ├── models/                # User, Room, Problem schemas
    ├── routes/                # authRoutes, roomRoutes
    ├── middleware/            # JWT auth middleware
    ├── sockets/               # roomHandler (all Socket.IO logic)
    ├── utils/                 # judge0.js, generateRoomCode.js
    ├── scripts/               # seedProblems.js
    └── server.js
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/) running locally (or a MongoDB Atlas URI)
- [RapidAPI Judge0 key](https://rapidapi.com/judge0-official/api/judge0-ce) (free tier works)

---

## Setup & Run

### 1. Configure Server Environment

Edit `server/.env` and set your values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/dsa_competition
JWT_SECRET=your_secret_here
CLIENT_URL=http://localhost:5173
JUDGE0_API_KEY=your_rapidapi_key_here
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
```

### 2. Install Server Dependencies

```bash
cd server
npm install
```

### 3. Seed the Database with Problems

```bash
npm run seed
```

This adds 5 DSA problems (Sum Array, FizzBuzz, Reverse String, Count Vowels, Max Element) to MongoDB.

### 4. Start the Server

```bash
npm run dev
```

Server runs at `http://localhost:5000`

---

### 5. Install Client Dependencies

```bash
cd ../client
npm install
```

### 6. Start the Client

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## App Flow

```
1. Register / Login  →  JWT issued, Socket.IO authenticated
2. Dashboard         →  Create Room or Join Room by code
3. Room Lobby        →  See live player list, host starts match
4. Match Page        →  Problem shown to all players simultaneously
5. Code Editor       →  Write solution in JS / Python / C++
6. Submit            →  Judge0 executes code, compares output
7. Leaderboard       →  Updates live; score = correctness + speed
8. Match End         →  Timer expires or all players solve; final results shown
```

---

## Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join_room` | Client → Server | Join socket room |
| `room_update` | Server → Client | Player list refresh |
| `start_match` | Client → Server | Host triggers match |
| `match_started` | Server → Client | Problem + timer sent to all |
| `submit_solution` | Client → Server | Code submission |
| `submission_result` | Server → Client | Execution result (to submitter) |
| `leaderboard_update` | Server → Room | Live leaderboard broadcast |
| `match_end` | Server → Room | Final results |

---

## Judge0 Setup (Required for Code Execution)

1. Go to [RapidAPI Judge0 CE](https://rapidapi.com/judge0-official/api/judge0-ce)
2. Subscribe to the **Basic** (free) plan
3. Copy your `X-RapidAPI-Key`
4. Paste it into `server/.env` as `JUDGE0_API_KEY`

**Supported languages:** JavaScript (Node.js), Python 3, C++

---

## Scoring

```
Score = max(100, floor(1000 - elapsed_seconds × 0.5))
```

Players who solve first score higher. Unsolved submissions score 0.

---

## Deployment

| Service | Target |
|---------|--------|
| **Render / Railway** | `server/` — set env vars in dashboard |
| **Vercel** | `client/` — set `VITE_API_URL` and `VITE_SOCKET_URL` |

For production, update `CLIENT_URL` in server env to your Vercel domain and both `VITE_*` vars in client env to your Render/Railway URL.
