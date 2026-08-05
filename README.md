# TalentLense

TalentLense is an enterprise trainee performance management and decision support platform specifically designed for technical bootcamp programs. 

It provides an end-to-end ecosystem for Learning & Development (L&D) managers, Trainers, and Trainees to track curriculum progression, record assessments, visualize performance analytics, and automatically generate deterministic Talent Intelligence (Project Readiness and Domain Recommendations).

## Architecture Overview
TalentLense follows a strictly decoupled, microservice-ready architecture.

- **Frontend**: A lightweight Single Page Application (SPA) built purely with Vanilla JavaScript, HTML5, and CSS3. It leverages the HTML5 History API for seamless routing without full-page reloads. The design language is heavily inspired by Microsoft Fluent and the Azure Portal.
- **Backend**: A high-performance Python backend built with **FastAPI**. It provides a fully documented REST API (`/api/v1/...`). 
- **Data Layer**: Currently utilizes local JSON files (`backend/data/`) to act as a mock database for the Proof of Concept. The architecture is designed so that swapping this layer out for SQLAlchemy/PostgreSQL requires zero changes to the service layers.

## Technology Stack
- **Frontend**: Vanilla JS, HTML5, Vanilla CSS3, Chart.js
- **Backend**: Python 3.10+, FastAPI, Uvicorn
- **Deployment**: Vercel (Frontend), Render (Backend)

## Core Features
1. **Master Data Management**: Full CRUD for Bootcamps, Batches, Trainers, and Trainees.
2. **Assessment & Evaluation**: Role-restricted assessment creation and a robust grid for entering marks, percentages, and structured feedback.
3. **Performance Analytics**: Server-side aggregation of scores, grades (A-D), pass/fail percentages, and completion timelines.
4. **Talent Intelligence**: A deterministic, configurable JSON rule engine (`intelligence_rules.json`) that calculates Project Readiness, recommends project domains (with confidence %), and issues priority-based Learning Recommendations.
5. **Reporting & Insights Hub**: An executive reporting suite aggregating analytics across Trainees, Trainers, Batches, and Bootcamps.

## Project Structure
```text
TalentLense/
├── backend/
│   ├── config/              # Configurable rule engines (Intelligence rules)
│   ├── core/                # FastAPI configuration (CORS, ENV)
│   ├── data/                # JSON datastores and Recommendation library
│   ├── routes/              # FastAPI Router endpoints
│   ├── services/            # Business Logic (Analytics, Intelligence, Reports)
│   └── main.py              # Application Entrypoint
├── frontend/
│   ├── assets/              # Global CSS (variables.css, components.css, layout.css)
│   ├── components/          # Reusable JS UI components (Sidebar, TopNav, Modals)
│   ├── config/              # Frontend configuration (API Base URLs)
│   ├── pages/               # Individual SPA views (Dashboard, Profiles, Reports)
│   ├── services/            # API communication (api.js)
│   ├── utils/               # Client-side router (router.js)
│   └── index.html           # SPA Shell
├── docs/                    # Architecture and Demo Guides
├── render.yaml              # Backend deployment config
└── vercel.json              # Frontend deployment config
```

## Local Setup Instructions

### Backend
1. Ensure Python 3.10+ is installed.
2. Navigate to the project root.
3. Install dependencies (assuming a `requirements.txt` exists, otherwise install manually):
   ```bash
   pip install fastapi uvicorn
   ```
4. Run the server:
   ```bash
   uvicorn backend.main:app --reload --port 8000
   ```
5. The API will be available at `http://localhost:8000`. API Docs are auto-generated at `http://localhost:8000/docs`.

### Frontend
1. The frontend requires no build step or package manager (no Node.js required).
2. Serve the `frontend/` directory using any static file server. For example:
   ```bash
   npx serve frontend -p 3000
   # OR
   python -m http.server 3000 -d frontend
   ```
3. Open `http://localhost:3000` in your browser.

*Note: Ensure `frontend/config/config.js` is pointing `API_BASE_URL` to `http://localhost:8000/api/v1`.*

## Deployment
TalentLense is optimized for cloud deployment.
- **Frontend (Vercel)**: The included `vercel.json` automatically rewrites all paths to `index.html` to support the Vanilla JS History API routing.
- **Backend (Render)**: The included `render.yaml` automatically provisions a Python environment, installs dependencies, and runs Uvicorn on the correct `$PORT`. Ensure you set the `ALLOWED_ORIGINS` environment variable in Render to your Vercel production URL.

## Future Enhancement Opportunities
- **Database Migration**: Swap the `data_service.py` JSON handlers with SQLAlchemy ORM mapped to a PostgreSQL instance.
- **Authentication**: Replace the mock `localStorage` login simulator with JWT-based OAuth2 authentication (e.g., Azure AD integration).
- **AI Integration**: Feed the deterministic insights generated by the `talent_intelligence_service` into an LLM context prompt to generate highly personalized, natural-language executive summaries without risking hallucinations.
