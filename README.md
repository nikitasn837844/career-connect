# Career Connect – College Career Development Platform

A full-stack MERN application connecting **Students**, **Companies**, and **College Alumni** with dedicated dashboards, skill assessments, leaderboard, and alumni mentorship.

---

## Project Structure

```
miniproject/
├── client/                  # Frontend (React 19 + Vite + Tailwind CSS + Lucide)
│   ├── public/              # Static assets
│   ├── src/
│   │   ├── assets/          # Icons, images
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # React Context (AuthContext, etc.)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── layouts/         # Layout wrappers
│   │   ├── pages/           # Portals & auth pages
│   │   │   ├── auth/        # Login, Register, RoleSelection
│   │   │   ├── student/     # Student portal
│   │   │   ├── company/     # Company portal
│   │   │   └── alumni/      # Alumni portal
│   │   ├── services/        # Axios API instances
│   │   ├── App.jsx          # Root component & Phase 1 verification
│   │   ├── index.css        # Tailwind directives
│   │   └── main.jsx         # React root
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js       # Vite config with backend proxy
│
├── server/                  # Backend (Node.js + Express.js + Mongoose)
│   ├── config/              # Database connection & configurations
│   ├── controllers/         # Request handling logic
│   ├── middleware/          # JWT auth, role validation, error handling
│   ├── models/              # Mongoose schemas
│   ├── routes/              # Express API route endpoints
│   ├── utils/               # Token generators, helper functions
│   ├── .env                 # Server environment variables (gitignored)
│   ├── .env.example         # Example environment template
│   ├── package.json
│   └── server.js            # Express server entry point
│
├── .gitignore
└── README.md
```

---

## How to Run the Project

### 1. Start the Backend API Server
Open a terminal in the root folder:
```powershell
cd server
npm run dev
```
- API Server runs at: `http://localhost:5000`
- Health check endpoint: `http://localhost:5000/api/health`

### 2. Start the Frontend Application
Open a second terminal in the root folder:
```powershell
cd client
npm run dev
```
- Frontend application runs at: `http://localhost:5173`
- Click the **"Ping API Server"** button to verify the client-server bridge.

