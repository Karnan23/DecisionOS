# DecisionOS

**AI-powered Decision Intelligence System**

DecisionOS helps individuals and teams make structured, reasoned decisions using AI analysis, decision memory, and outcome tracking. Instead of relying on gut feeling, every decision goes through a structured framework — from input to action plan to outcome learning.

---

## Features

- **AI Reasoning Engine** — Multi-provider support (OpenAI GPT-4, Anthropic Claude, Groq Llama). Analyzes options using structured frameworks and generates scored recommendations with reasoning.
- **Decision Frameworks** — Auto-selects the best framework per decision type: SWOT, Cost-Benefit, Risk Matrix, Weighted Scoring.
- **Decision Memory** — Every decision, analysis, and outcome is stored and searchable. Build a personal or organizational intelligence history over time.
- **Action Plan Generator** — After choosing an option, the AI generates a week-by-week action plan automatically.
- **Outcome Tracking & Learning** — Record what actually happened vs what was predicted. The system evaluates prediction accuracy to improve future decisions.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) + Tailwind CSS |
| Backend | FastAPI + PostgreSQL + SQLAlchemy |
| Auth | Custom JWT (bcrypt password hashing) |
| AI | OpenAI / Anthropic Claude / Groq (multi-provider) |
| Migrations | Alembic |
| Deploy | Vercel (frontend) + Railway (backend) |

---

## Project Structure

```
DecisionOS/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/   # auth, decisions
│   │   ├── core/               # config, database, security
│   │   ├── models/             # SQLAlchemy models
│   │   ├── schemas/            # Pydantic schemas
│   │   └── services/           # AI, decision engine, learning engine
│   ├── alembic/                # Database migrations
│   ├── requirements.txt
│   ├── Dockerfile
│   └── railway.toml
├── frontend/
│   └── src/
│       ├── app/                # Next.js pages
│       ├── components/         # Sidebar, layout
│       ├── lib/                # API client, Zustand store, utils
│       ├── styles/             # Global CSS + Tailwind config
│       └── types/              # TypeScript types
├── docker/
│   └── docker-compose.yml
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 15+

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # fill in your values
alembic upgrade head
uvicorn app.main:app --reload
```

Backend runs at `http://localhost:8000`
API docs at `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`

### Environment Variables

**Backend** (`backend/.env`):

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `SECRET_KEY` | JWT secret — generate with `python -c "import secrets; print(secrets.token_hex(32))"` |
| `DEFAULT_AI_PROVIDER` | `openai` \| `anthropic` \| `groq` |
| `DEFAULT_AI_MODEL` | e.g. `llama-3.3-70b-versatile` |
| `GROQ_API_KEY` | Your Groq API key |
| `OPENAI_API_KEY` | Your OpenAI API key (optional) |
| `ANTHROPIC_API_KEY` | Your Anthropic API key (optional) |
| `APP_ENV` | `development` \| `production` |
| `CORS_ORIGINS` | Frontend URL(s), comma-separated |

**Frontend** (`.env.local`):

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL, e.g. `http://localhost:8000/api/v1` |

---

## Deployment

### Backend → Railway

1. Connect your GitHub repo to [Railway](https://railway.app)
2. Point to the `backend/` directory
3. Add all environment variables in Railway dashboard
4. Add a PostgreSQL plugin and copy the `DATABASE_URL`
5. Railway auto-detects `railway.toml` — migrations run automatically on deploy

### Frontend → Vercel

1. Import your GitHub repo to [Vercel](https://vercel.com)
2. Set root directory to `frontend/`
3. Add environment variable: `NEXT_PUBLIC_API_URL` = your Railway backend URL + `/api/v1`
4. Deploy

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Create account |
| POST | `/api/v1/auth/login` | Sign in |
| GET | `/api/v1/auth/me` | Current user |
| GET | `/api/v1/decisions` | List decisions |
| POST | `/api/v1/decisions` | Create decision |
| GET | `/api/v1/decisions/:id` | Get decision |
| POST | `/api/v1/decisions/:id/analyze` | Run AI analysis |
| POST | `/api/v1/decisions/:id/choose` | Choose option + generate action plan |
| POST | `/api/v1/decisions/:id/outcome` | Record outcome |
| GET | `/api/v1/decisions/stats` | Dashboard stats |

Full interactive docs available at `/docs` when running locally.

---

## Roadmap

### V2 — Team Collaboration
- Workspace support for teams
- Invite members and share decisions
- Role-based access (admin, member, viewer)
- Comments and discussion threads on decisions

### V3 — Intelligence Layer
- RAG pipeline over past decisions — AI learns from your history
- Decision templates library for common scenarios
- Knowledge graph connecting related decisions and outcomes
- Email and Slack notifications for action plan deadlines
- Analytics dashboard with decision quality trends

### Future
- Mobile app (React Native)
- API webhooks for third-party integrations
- Export decisions to PDF reports
- Enterprise SSO support

---

## License

MIT License — see [LICENSE](LICENSE) for details.