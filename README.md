# TACTIX — AI-Powered Football Education & 3D Simulation Platform

TACTIX is a web-based, AI-powered football education and realistic 3D simulation platform designed to teach players, coaches, and students the tactical, mechanical, and strategic nuances of football.

---

## 1. Monorepo Architecture

```text
TACTIX/
  ├── frontend/       # React 19 + Vite 6 + TypeScript + Three.js + Rapier 3D + Tailwind CSS
  ├── backend/        # Python 3.11 + FastAPI + Pydantic v2 + MongoDB Atlas + Local AI
  ├── assets/         # 3D Models (.glb), PBR textures, and curriculum graphics
  ├── docs/           # Technical specifications, architecture docs, and IFAB rules
  └── tests/          # Monorepo integration and end-to-end test suites
```

---

## 2. Technology Stack

- **Frontend**: React 19, Vite 6, TypeScript, Tailwind CSS, Three.js, React Three Fiber (R3F), Drei, Rapier 3D (`@dimforge/rapier3d-compat`), Zustand, React Router 7, Zod.
- **Backend**: Python 3.11, FastAPI, Pydantic v2, Motor / PyMongo (MongoDB Atlas), Google GenAI SDK (Gemini 2.5 Flash), Scikit-Learn.
- **Physics**: Fixed-timestep Rapier 3D engine ($60\text{ Hz}$) decoupled from rendering and network calls.
- **Tactical AI**: Local deterministic Behavior Trees, Finite-State Machines, and Utility-based decision-making.

---

## 3. Quick Start Guide

### Prerequisites
- Node.js >= 18.0.0
- Python >= 3.10
- npm / pnpm

### Backend Setup
1. Open terminal in `backend/`:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   pip install -r requirements.txt
   ```
2. Configure environment variables in `.env` (or copy `.env.example`):
   ```bash
   cp .env.example .env
   ```
3. Run FastAPI backend server:
   ```bash
   uvicorn app.main:app --app-dir . --host 127.0.0.1 --port 8000 --reload
   ```
4. Verify backend health:
   ```bash
   curl http://127.0.0.1:8000/health
   ```

### Frontend Setup
1. Open terminal in `frontend/`:
   ```bash
   npm install
   ```
2. Start Vite development server:
   ```bash
   npm run dev
   ```
3. Open browser at:
   - **Dashboard**: [http://127.0.0.1:5173/dashboard](http://127.0.0.1:5173/dashboard)
   - **3D Simulator**: [http://127.0.0.1:5173/simulator](http://127.0.0.1:5173/simulator)
   - **74-Technique Library**: [http://127.0.0.1:5173/techniques](http://127.0.0.1:5173/techniques)

---

## 4. Key Modules & Features

- **Professional Tactical Dashboard**: Real-time curriculum progress, spatial radar charts, positional role guides, and official IFAB rules library.
- **3D Match Simulator**: Regulation $105\text{m} \times 68\text{m}$ pitch with 22 articulated players, passing vector overlays, next-move prediction, and dual camera views (Tactical vs. Match perspective).
- **74-Technique Explorer**: Biomechanical breakdown across 8 categories (Ball Control, Passing, Dribbling, Shooting, Defending, Heading, Goalkeeping, Set Pieces).
- **AI Tactical Coach**: Context-aware tactical debriefs and formation counter-strategy explanations.

---

## 5. Testing & Verification

- **Backend tests**:
  ```bash
  backend\venv\Scripts\pytest.exe backend\tests -v
  ```
- **Frontend build test**:
  ```bash
  npm run build --prefix frontend
  ```

---

## 6. License
Proprietary & Confidential — TACTIX Football Intelligence Platform.
