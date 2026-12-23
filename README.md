# TailorCV — Student Resume Builder & Role Tailor

A clean, Google Gemini–inspired full-stack web application built for students who frequently tailor their resumes for different company roles and internships.

- **Frontend:** React 18 (Vite + TypeScript), Tailwind CSS, Lucide Icons
- **Backend:** Python FastAPI (`PyMuPDF` + `pdfplumber` PDF parsing, `python-docx` parsing & real `.docx` generation, optional Gemini/OpenAI AI tailoring with smart rule-based fallback)
- **Auth & Storage:** Clean mock/Firebase-ready Google OAuth login + per-user `localStorage` workspace persistence
- **Deployment Ready:** Netlify (`frontend/netlify.toml`) + Render (`backend/render.yaml` & `Procfile`)

---

## Project Structure

```text
RESUMER/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI routes & CORS
│   │   ├── config.py                # Environment configuration
│   │   ├── schemas.py               # Pydantic data models
│   │   ├── services/
│   │   │   ├── parser.py            # PDF (PyMuPDF/pdfplumber) & DOCX parser
│   │   │   ├── docx_generator.py    # Real ATS-friendly .docx generator
│   │   │   └── ai_tailor.py         # LLM-ready tailoring + rule-based fallback
│   │   └── tests/test_api.py        # API smoke tests
│   ├── requirements.txt
│   ├── render.yaml
│   ├── Procfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/              # Gemini-style Sidebar, TopBar, ScratchEditor, TailorFlow, Templates, ExportModal, AdSlot, Static Pages
│   │   ├── context/                 # AuthContext & ThemeContext (light/dark)
│   │   ├── data/                    # Role-based skill chips & static AdSense pages
│   │   ├── lib/                     # API client, localStorage adapter, Firebase-ready auth
│   │   └── types/resume.ts
│   ├── netlify.toml
│   ├── vite.config.ts
│   ├── package.json
│   └── .env.example
└── README.md
```

---

## Quick Start (Local Development)

### 1. Run the Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

> On Windows where `python` opens the Microsoft Store, use `py -3.12 -m venv .venv` instead.

Verify backend health at: `http://localhost:8000/api/health`  
Interactive Swagger docs at: `http://localhost:8000/docs`

### 2. Run the Frontend (React + Vite)

Open a second terminal:

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:8000`.

### 3. Run Backend Tests & Frontend Build

```powershell
# Backend smoke tests
cd backend
pytest

# Frontend type-check & production build
cd frontend
npm run build
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `HOST` | `0.0.0.0` | Server bind host |
| `PORT` | `8000` | Server port |
| `ENVIRONMENT` | `development` | `development` or `production` |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed frontend origins |
| `MAX_UPLOAD_MB` | `10` | Max PDF/DOCX upload size in MB |
| `AI_PROVIDER` | `none` | `gemini`, `openai`, or `none` (uses rule-based fallback) |
| `GEMINI_API_KEY` | *(blank)* | Optional Google Gemini API key |
| `GEMINI_MODEL` | `gemini-2.0-flash` | Gemini model name |
| `OPENAI_API_KEY` | *(blank)* | Optional OpenAI API key |
| `OPENAI_MODEL` | `gpt-4o-mini` | OpenAI model name |

### Frontend (`frontend/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Base URL of your deployed FastAPI backend (no trailing slash) |
| `VITE_FIREBASE_API_KEY` | *(blank)* | Optional Firebase Web SDK key (leave blank for demo Google OAuth) |
| `VITE_FIREBASE_AUTH_DOMAIN` | *(blank)* | Optional Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | *(blank)* | Optional Firebase project ID |
| `VITE_FIREBASE_APP_ID` | *(blank)* | Optional Firebase app ID |
| `VITE_ADSENSE_CLIENT_ID` | *(blank)* | Optional Google AdSense client ID (`ca-pub-...`) |
| `VITE_ADSENSE_SLOT_SIDEBAR` | *(blank)* | Optional AdSense slot ID for the sidebar card |
| `VITE_ADSENSE_SLOT_EXPORT` | *(blank)* | Optional AdSense slot ID for the export modal banner |

---

## Deployment

### Backend on Render
1. Push this repo to GitHub.
2. In Render, choose **New → Blueprint** (uses `backend/render.yaml`) or create a Web Service with **Root Directory:** `backend`.
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Set `CORS_ORIGINS` to your deployed Netlify URL (e.g. `https://your-app.netlify.app`).

### Frontend on Netlify
1. Create a new site from Git with **Base Directory:** `frontend`.
2. Build command: `npm run build` · Publish directory: `dist` (configured in `frontend/netlify.toml`).
3. Set `VITE_API_BASE_URL` to your Render backend URL.

---

## AdSense Readiness & Key Features

- Clean, minimalist **Google Gemini–inspired UI** with light/dark mode toggle and mobile-first responsive layout.
- **No intrusive pop-ups inside the editor** — only two subtle `AdSlot` placeholder components (bottom of sidebar + export modal banner).
- Static footer pages ready for AdSense review: **Resume & ATS Tips**, **About Us**, **Privacy Policy**, and **Terms of Service**.
- **3 single-column ATS-friendly templates**: Classic Minimal, Modern Clean, Technical Compact.
- **Real exports**: A4 print-accurate PDF export and genuine `python-docx` `.docx` generation that opens cleanly in Microsoft Word without warnings.
