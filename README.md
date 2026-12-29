# SpinOff

**Live Demo:** [spin-off-seven.vercel.app](https://spin-off-seven.vercel.app/)

![SpinOff Preview](./docs/preview.jpg)

A full-stack elimination-mode decision wheel built with Node.js, Express, React, and GSAP. Create custom lists, spin the wheel with physics-driven motion and tactile sound, and eliminate each picked option until the final choice settles.

---

## Architecture

```text
spinoff/
├── backend/                  # Express.js REST API (Port 5000)
│   ├── controllers/          # Business logic (CRUD, Elimination Spin, Reset)
│   ├── data/                 # Persistent lists.json storage
│   ├── middlewares/          # logger, validateList, errorHandler
│   ├── routes/               # /api/lists Express Router
│   ├── utils/                # File-system storage helpers
│   └── server.js             # Entry point
└── frontend/                 # React + Vite SPA (Port 5173)
    └── src/
        ├── api.js            # Fetch wrapper for backend REST API
        ├── utils/sound.js    # Web Audio API tick & chime synthesizer
        └── components/       # Wheel (GSAP), TopBar, RecentDock, Modals
```

---

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/Justomar50/spinoff.git
cd spinoff
```

### 2. Run the Backend
```bash
cd backend
npm install
npm run dev
```
The API runs on `http://localhost:5000`.

### 3. Run the Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Tech Stack

- **Backend**: Node.js, Express 5, CORS, File-System JSON Storage
- **Frontend**: React 19, Vite, GSAP, Framer Motion, Canvas Confetti, Lucide Icons, Web Audio API
