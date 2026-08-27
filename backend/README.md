# 🔥 FireLens — AI-Powered Wildfire Monitoring & Response Planning Platform (Backend)

FireLens transforms raw satellite thermal anomalies (NASA FIRMS) into high-fidelity, actionable wildfire intelligence. By fusing real-time satellite observations, Open-Meteo weather feeds, geospatial asset proximity modeling, a 5-factor risk scoring engine, explainable AI, and ground-truth field verification workflows, FireLens empowers disaster authorities and volunteer NGOs to detect, assess, and respond to wildfires before they become catastrophic.

---

## 🛰️ System Architecture & Workflow

```
NASA SATELLITE DATA (VIIRS / MODIS)
         ↓
 NASA FIRMS AREA API
         ↓
3-HOUR PRIORITY DETECTION FILTER
         ↓
  FIRE DATA INGESTION (Idempotent & Deduplicated)
         ↓
 INCIDENT CLUSTERING (Spatial & Temporal Grouping)
         ↓
WEATHER & WIND ANALYSIS (Open-Meteo Speed, Bearing & Direction Alignment)
         ↓
 GEOSPATIAL ANALYSIS (PostGIS / Haversine Nearest Assets: Villages, Hospitals, Schools, Roads)
         ↓
   RISK ENGINE (5-Factor Weighted Score 0–100)
         ↓
  EXPLAINABLE AI (Data-Grounded Operational Rationale)
         ↓
RECOMMENDED ACTION (Planning Agent: Monitor / Verify / Deploy / Escalate)
         ↓
ADMIN APPROVAL (Human-in-the-Loop Emergency Authorization)
         ↓
ALERT DISPATCH (Multi-channel: SMS, WhatsApp, Email, Push)
         ↓
NGO RESPONSE TASK (Disaster Rapid Response Deployment)
         ↓
 FIELD REPORT (Photo & Observation Submission)
         ↓
VERIFICATION AGENT (Status Upgrade & Risk Recalculation)
         ↓
COMPLETE INCIDENT TIMELINE & AUDIT LOG
```

---

## 📁 Repository & Backend Folder Structure

```
Fire-Lens/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI factory, CORS, static mounts, lifespan events
│   │   ├── config.py                # Pydantic Settings & environment variables
│   │   ├── database.py              # SQLAlchemy engine, session maker, base model
│   │   │
│   │   ├── core/                    # Core infrastructure & middleware
│   │   │   ├── security.py          # Direct bcrypt password hashing & JWT tokens
│   │   │   ├── auth_deps.py         # Role dependencies (require_admin, require_ngo)
│   │   │   ├── logging_config.py    # Structured logging with secret sanitization
│   │   │   └── errors.py            # Global validation & exception handlers
│   │   │
│   │   ├── models/                  # SQLAlchemy ORM Database Models
│   │   │   ├── user.py              # User & UserRole (ADMIN, NGO, COMMUNITY)
│   │   │   ├── fire_detection.py    # Satellite thermal detections & unique index
│   │   │   ├── fire_incident.py     # Clustered fire incidents & geometry
│   │   │   ├── weather_record.py    # Temperature, humidity, wind telemetry
│   │   │   ├── nearby_asset.py      # Identified critical assets & distances
│   │   │   ├── risk_assessment.py   # Multi-factor score breakdown & explanation
│   │   │   ├── alert.py             # Emergency alerts & multi-channel recipients
│   │   │   ├── response_task.py     # NGO dispatch tasks & acceptance tracking
│   │   │   ├── community_report.py  # Field ground truth reports & photo metadata
│   │   │   ├── timeline_event.py    # Event audit trail & timeline
│   │   │   └── audit_log.py         # Administrative audit logging
│   │   │
│   │   ├── schemas/                 # Pydantic Schemas (API Request/Response Validation)
│   │   │   ├── auth.py              # Login, register, token, user profile
│   │   │   ├── fire.py              # Fire detection response, FIRMS status
│   │   │   ├── incident.py          # Incident detail, list item, location schemas
│   │   │   ├── weather.py           # Weather & wind analysis schemas
│   │   │   ├── asset.py             # Nearby asset schemas
│   │   │   ├── risk.py              # 5-factor breakdown & AI analysis schemas
│   │   │   ├── alert.py             # Alert creation & approval schemas
│   │   │   ├── task.py              # NGO response task schemas
│   │   │   ├── report.py            # Field report submission & verification
│   │   │   ├── timeline.py          # Timeline event schemas
│   │   │   └── analytics.py         # Dashboard analytics & metrics schemas
│   │   │
│   │   ├── services/                # External & Domain Services
│   │   │   ├── firms_service.py     # NASA FIRMS API ingestion & 3-hour priority filter
│   │   │   ├── weather_service.py   # Open-Meteo weather integration & caching
│   │   │   ├── geospatial_service.py# Asset discovery, distance & bearing calculations
│   │   │   ├── notification_service.py # Multi-channel notification dispatcher (Demo mode)
│   │   │   └── demo_data_service.py # Realistic demo dataset & seeding (FL-0042)
│   │   │
│   │   ├── agents/                  # Intelligent AI Agents
│   │   │   ├── incident_agent.py    # Spatial & temporal fire clustering
│   │   │   ├── risk_agent.py        # 5-factor risk scoring engine (0–100)
│   │   │   ├── explanation_agent.py # Evidence-based AI explanation generator
│   │   │   ├── planning_agent.py    # Response action recommendation
│   │   │   ├── alert_agent.py       # Alert drafting & approval enforcement
│   │   │   └── verification_agent.py# Field report verification & risk recalculation
│   │   │
│   │   ├── jobs/                    # Automated Background Processing
│   │   │   ├── scheduler.py         # APScheduler background runner
│   │   │   └── ingestion_job.py     # Periodic FIRMS check & incident refresh
│   │   │
│   │   ├── utils/                   # Math & Geospatial Utilities
│   │   │   ├── geo_utils.py         # Haversine distance, bounding box, centroid
│   │   │   ├── wind_utils.py        # Azimuth bearing & wind alignment risk calculation
│   │   │   └── file_utils.py        # Secure photo upload validation & storage
│   │   │
│   │   └── routers/                 # REST API Routers
│   │       ├── auth.py              # POST /api/auth/login, register, me, seed-users
│   │       ├── fires.py             # GET /api/fires, /api/fires/latest, /api/fires/status
│   │       ├── incidents.py         # GET /api/incidents, /{id}, /{id}/risk, assets, timeline
│   │       ├── analysis.py          # POST /api/incidents/{id}/analyze
│   │       ├── alerts.py            # GET /api/alerts, POST /api/incidents/{id}/approve-alert
│   │       ├── tasks.py             # GET /api/tasks, GET /api/tasks/{id}, POST accept
│   │       ├── reports.py           # POST /api/incidents/{id}/reports, GET reports
│   │       ├── verification.py      # POST /api/reports/{id}/verify
│   │       ├── analytics.py         # GET /api/analytics
│   │       └── health.py            # GET /api/health
│   │
│   ├── tests/                       # Pytest Test Suite (25 Tests)
│   ├── scripts/                     # Operational & Seeding Scripts
│   │   ├── init_db.py               # Table creation helper
│   │   ├── seed_db.py               # Demo scenario & accounts seeding
│   │   └── run_ingestion.py         # Manual trigger for FIRMS ingestion
│   │
│   ├── uploads/                     # Upload directory for field observation photos
│   ├── .env.example                 # Environment variable template
│   ├── requirements.txt             # Python dependencies
│   ├── Dockerfile                   # Production container definition
│   └── README.md                    # Backend documentation
├── docker-compose.yml               # PostgreSQL + PostGIS + Redis container orchestration
└── README.md                        # Root repository guide
```

---

## ⚡ Quick Start & Installation

### 1. Prerequisites
- Python 3.10+ (tested on Python 3.11, 3.12, 3.13)
- PostgreSQL with PostGIS (in production) or SQLite (for local zero-dependency testing)

### 2. Setup Virtual Environment
```bash
git clone https://github.com/NavanidhiNagaraj/Fire-Lens.git
cd Fire-Lens

# Create and activate virtual environment
python -m venv .venv
# On Windows PowerShell:
.venv\Scripts\Activate.ps1
# On Linux/macOS:
source .venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt
```

### 3. Environment Configuration
Copy `.env.example` to `backend/.env` (or project root):
```bash
cp backend/.env.example backend/.env
```

Key environment variables:
```ini
# NASA FIRMS API Access (Get free key at: https://firms.modaps.eosdis.nasa.gov/api/map_key/)
NASA_FIRMS_MAP_KEY=your_nasa_firms_map_key_here
FIRE_DATA_MODE=auto            # 'auto', 'live', or 'demo'
FIRE_DATA_REFRESH_MINUTES=10   # Polling frequency
FIRE_REGION=india              # Target geographical region
FIRE_BBOX=68.1,6.7,97.4,35.5   # India bounding box (min_lon,min_lat,max_lon,max_lat)
FIRE_LOOKBACK_HOURS=3          # High-priority recent window

# Database (PostgreSQL + PostGIS in production, SQLite for local testing)
DATABASE_URL=sqlite:///./firelens.db
# DATABASE_URL=postgresql://firelens_user:firelens_pass@localhost:5432/firelens_db

# Security & JWT Auth
JWT_SECRET=your_super_secret_jwt_key_here
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Open-Meteo Weather Integration
OPEN_METEO_ENABLED=true

# Notification Provider Mode ('demo', 'mock', 'live')
NOTIFICATION_MODE=demo

# Clustering & Risk Thresholds
INCIDENT_CLUSTER_DISTANCE_KM=2.0
INCIDENT_CLUSTER_TIME_HOURS=6.0
```

### 4. Initialize Database & Seed Demo Scenario
```bash
# Seed demo accounts and scenario FL-0042
python backend/scripts/seed_db.py
```

Default credentials created:
| Role | Email | Password | Organization |
|---|---|---|---|
| **ADMIN** | `admin@firelens.org` | `adminpassword123` | FireLens HQ |
| **NGO** | `ngo@firelens.org` | `ngopassword123` | Disaster Rapid Response NGO |
| **COMMUNITY**| `community@firelens.org`| `communitypass123`| Kallatti Village Panchayat |

### 5. Start Backend Server
```bash
uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000 --reload
```

---

## 📖 Swagger / OpenAPI Contract for Frontend

Open your browser to:
👉 **[http://localhost:8000/docs](http://localhost:8000/docs)** (Interactive Swagger UI)  
👉 **[http://localhost:8000/redoc](http://localhost:8000/redoc)** (ReDoc UI)  
👉 **[http://localhost:8000/openapi.json](http://localhost:8000/openapi.json)** (OpenAPI 3.1 JSON Specification)

The frontend developer can consume all endpoints directly against `http://localhost:8000`.

---

## 🛰️ NASA FIRMS & 3-Hour Fire Pipeline

### Live Mode vs Demo Fallback
- **`auto` (Default)**: Ingests real NASA FIRMS data if `NASA_FIRMS_MAP_KEY` is provided. If the key is missing or NASA API is unreachable, it seamlessly switches to the demo dataset without crashing.
- **`live`**: Enforces strict NASA FIRMS live ingestion only.
- **`demo`**: Uses seeded realistic demonstration data.

### 3-Hour Priority Filter
NASA FIRMS observations are parsed and timestamped with their exact UTC satellite acquisition time (`acq_date` + `acq_time`).
- `GET /api/fires/latest`: Returns only detections where `acquisition_timestamp >= now_utc - 3 hours`.
- If zero observations exist in the last 3 hours, the API returns `detections_last_3_hours: 0` without fabricating fake data.
- The status API `GET /api/fires/status` provides data transparency:
  ```json
  {
    "source": "NASA FIRMS (VIIRS/MODIS)",
    "mode": "live",
    "last_fetch": "2026-08-27T14:30:00Z",
    "latest_detection": "2026-08-27T13:45:00Z",
    "detections_last_3_hours": 12,
    "detections_last_24_hours": 84
  }
  ```

---

## 🧮 Multi-Factor Risk Scoring Formula

FireLens backend calculates wildfire risk deterministically using a 5-factor weighted formula:

$$\text{Risk Score} = 0.30 \times \text{PopProx} + 0.25 \times \text{WindRisk} + 0.20 \times \text{FireIntensity} + 0.15 \times \text{CritInfra} + 0.10 \times \text{VerifConf}$$

| Factor | Weight | Description |
|---|---|---|
| **Population Proximity** | **30%** | Proximity to nearest human settlement/village ($d \le 1\text{ km} \to 100$, $1\text{--}2.5\text{ km} \to 92$, $2.5\text{--}4\text{ km} \to 70$) |
| **Wind Risk** | **25%** | Wind speed vector aligned towards the nearest village using forward azimuth bearing and angular difference |
| **Fire Intensity** | **20%** | Cumulative Fire Radiative Power (FRP in MW) and satellite detection cluster count |
| **Critical Infrastructure**| **15%**| Proximity to hospitals, schools, major highways, and protected wildlife sanctuaries |
| **Verification Confidence** | **10%**| Status weight: `SATELLITE_ONLY` (30), `COMMUNITY_REPORTED` (60), `COMMUNITY_VERIFIED` (85), `MANUALLY_VERIFIED` (100) |

### Risk Categorization:
- `0 – 30`: **LOW**
- `31 – 60`: **MEDIUM**
- `61 – 80`: **HIGH**
- `81 – 100`: **CRITICAL**

---

## 📋 REST API Reference

### 🔐 Authentication
- `POST /api/auth/login` — Login with OAuth2 form data / JSON body. Returns JWT token.
- `POST /api/auth/register` — Register a new user (`ADMIN`, `NGO`, `COMMUNITY`).
- `GET /api/auth/me` — Get profile of currently authenticated user.
- `POST /api/auth/seed-users` — Seed standard demo accounts.

### 🛰️ Satellite Fire Detections
- `GET /api/fires` — List ingested satellite detections with time and confidence filters.
- `GET /api/fires/latest` — Priority detections from the last 3 hours.
- `GET /api/fires/status` — Data source, active mode, last fetch time, and 3h/24h counts.
- `POST /api/fires/refresh` — Trigger manual FIRMS ingestion cycle.

### 📍 Fire Incidents
- `GET /api/incidents` — List fire incidents filtered by status or risk level.
- `GET /api/incidents/{id}` — Full incident intelligence object (by integer DB ID or code e.g. `FL-0042`).
- `GET /api/incidents/{id}/risk` — 5-factor risk score breakdown.
- `GET /api/incidents/{id}/assets` — Identified nearby assets (villages, hospitals, schools, roads, forests).
- `GET /api/incidents/{id}/timeline` — Chronological event audit log.

### 🧠 AI Analysis Engine
- `POST /api/incidents/{id}/analyze` — Run on-demand AI analysis (Geospatial + Weather + Risk + Explanation + Planning).

### 🚨 Alerts & Approval Workflow
- `GET /api/alerts` — List approved wildfire emergency alerts.
- `POST /api/incidents/{id}/approve-alert` — **ADMIN ONLY**: Approve emergency alert, dispatch notifications, and spawn NGO response task.

### 🚒 NGO Response Tasks
- `GET /api/tasks` — List response tasks for authorized NGO responders.
- `GET /api/tasks/{id}` — Single task details.
- `POST /api/tasks/{id}/accept` — Accept deployment task and update status to `ACCEPTED`.

### 📱 Field Reports & Verification
- `POST /api/incidents/{id}/reports` — Submit on-ground field report with photo and flame/smoke observation flags.
- `GET /api/incidents/{id}/reports` — List field reports for an incident.
- `POST /api/reports/{id}/verify` — **ADMIN/NGO**: Verify report, upgrade incident to `COMMUNITY_VERIFIED`, and trigger automatic risk score recalculation.

### 📊 Analytics & Health
- `GET /api/analytics` — High-level metrics, active/critical incidents, task completion velocity, and detection trends.
- `GET /api/health` — Service health and telemetry status.

---

## 🧪 Automated Testing

Run the complete test suite:
```bash
python -m pytest backend/tests -v
```

All 25 unit, integration, and API contract tests will execute:
- ✅ JWT Authentication, password hashing, and role authorization
- ✅ NASA FIRMS CSV parsing, 3-hour priority filtering, and duplicate prevention
- ✅ Incident Agent spatial & temporal clustering
- ✅ WeatherService & Wind azimuth bearing calculation
- ✅ Risk Engine 5-factor formula and level classification
- ✅ Grounded explainable AI generation and planning recommendations
- ✅ Admin approval authorization, alert dispatch, and NGO task workflow
- ✅ Field report photo upload, verification, and risk recalculation
- ✅ Analytics API metrics aggregation
- ✅ OpenAPI / Swagger contract compliance

---

## 🐳 Docker Deployment

To launch FireLens with PostgreSQL + PostGIS and Redis in production:
```bash
docker-compose up -d --build
```
Backend will be available at `http://localhost:8000`.
