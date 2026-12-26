# SkillSwap

A peer-to-peer skill exchange platform for students. Instead of paying for courses,
users trade skills directly — you teach what you know, and learn what you want,
matched with someone whose needs mirror yours.

## How it works

1. Sign up with a skill you can **teach** and a skill you want to **learn**.
2. The matching engine finds:
   - **Mutual matches** — someone who teaches what you want to learn, and wants to learn what you teach.
   - **Partial matches** — someone who teaches what you want to learn (one-directional).
3. Send a connect request. If the other person had already requested you back, it's automatically marked mutual.
4. Track and manage your matches from the dashboard.

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB (Atlas)
- **Auth:** JWT + bcrypt password hashing

## Project Structure

```
skillswap/
├── client/          React frontend
│   └── src/
│       ├── api/         axios instance with auth interceptor
│       ├── context/      AuthContext for session state
│       └── pages/        Login, Signup, Dashboard, Matches, Profile
└── server/          Express backend
    ├── models/       User.js, Match.js
    ├── routes/        auth.js, users.js, match.js
    └── middleware/    auth.js (JWT verification)
```

## Running Locally

### 1. Backend

```bash
cd server
npm install
cp .env.example .env   # fill in MONGO_URI and JWT_SECRET
npm run dev
```

Get a free `MONGO_URI` from [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env   # points to your local API by default
npm run dev
```

Visit `http://localhost:5173`.

## API Endpoints

| Method | Endpoint                        | Description                    |
|--------|----------------------------------|---------------------------------|
| POST   | `/api/auth/signup`              | Create account                 |
| POST   | `/api/auth/login`                | Log in                          |
| GET    | `/api/users/me`                  | Get current user profile        |
| PUT    | `/api/users/me`                  | Update profile                  |
| GET    | `/api/match/suggestions`         | Get mutual/partial matches      |
| POST   | `/api/match/request/:id`         | Send a match request            |
| PUT    | `/api/match/:id/respond`         | Accept/reject a match request   |
| GET    | `/api/match/my`                  | List your matches               |

## Deployment

- **Frontend:** Vercel (set `VITE_API_URL` to your deployed backend URL)
- **Backend:** Render / Railway (set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` env vars)

## Possible Next Steps

- Real-time chat between matched users (Socket.io)
- Fuzzy/tag-based skill matching instead of exact string match
- Rating/review system after a completed skill exchange
