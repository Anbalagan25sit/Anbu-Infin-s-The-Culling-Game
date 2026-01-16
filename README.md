# Culling Game - Gamified Habit Tracker

A Solo Leveling-inspired habit tracking web application where users become "Hunters" and complete daily "Quests" to level up and rank up.

## Features

- 🎮 **Gamified Habit Tracking** - Turn habits into daily quests with XP rewards
- ⚔️ **Solo Leveling Rank System** - Progress from E-Rank to National Level Hunter
- 🔥 **Streak System** - Maintain daily streaks for XP multipliers (up to 2.5x)
- 🏆 **Leaderboards** - Compete with friends in weekly rankings
- 👥 **Social Features** - Add friends, compare progress, view activity feeds
- 🎯 **Achievement System** - Unlock titles and earn shadow buffs
- ✨ **Beautiful Animations** - Framer Motion powered rank-up celebrations

## Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS
- Framer Motion (animations)
- Zustand (state management)
- Recharts (graphs)
- Socket.io-client (real-time updates)

### Backend
- Node.js + Express
- MongoDB + Mongoose
- Socket.io (WebSocket)
- JWT Authentication
- node-cron (scheduled tasks)

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

1. Clone the repository:
```bash
cd "culling game"
```

2. Install server dependencies:
```bash
cd server
npm install
```

3. Create server `.env` file:
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

4. Install client dependencies:
```bash
cd ../client
npm install
```

### Running the App

1. Start MongoDB (if local)

2. Start the backend server:
```bash
cd server
npm run dev
```

3. Start the frontend development server:
```bash
cd client
npm run dev
```

4. Open http://localhost:5173 in your browser

## Game Mechanics

### XP System
- Base XP per quest depends on difficulty (E: 10, D: 25, C: 50, B: 100, A: 200, S: 500)
- Streak multiplier: 1 + (streakDays × 0.05), max 2.5x
- Level formula: level = floor(0.3 × √totalXP)

### Rank Progression
| Rank | Level Range |
|------|-------------|
| E    | 1-9         |
| D    | 10-24       |
| C    | 25-49       |
| B    | 50-74       |
| A    | 75-99       |
| S    | 100-149     |
| National | 150+    |

### Quest Slots
Higher ranks unlock more habit/quest slots:
- E-Rank: 5 slots
- D-Rank: 7 slots
- C-Rank: 10 slots
- B-Rank: 12 slots
- A-Rank: 15 slots
- S-Rank: 18 slots
- National: 25 slots

## Project Structure

```
culling game/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Route pages
│   │   ├── store/          # Zustand stores
│   │   └── utils/          # Helpers & constants
│   └── index.html
│
└── server/                 # Express backend
    ├── src/
    │   ├── models/         # MongoDB schemas
    │   ├── routes/         # API routes
    │   ├── middleware/     # Auth middleware
    │   ├── socket/         # WebSocket handlers
    │   ├── jobs/           # Scheduled tasks
    │   └── utils/          # Game system logic
    └── index.js
```

## License

MIT
