# CloudWise — ABES Cloud Hackathon 2026

## 1. Project overview
- **Name:** CloudWise — ABES Cloud Service & Cost Advisor
- **Student:** Ashish Anand
- **Roll number:** 2500320100322
- **Problem chosen:** Problem 2 — CloudWise
- **Summary:** Recommends cloud models, compares fictional costs, and simulates elastic scaling for startup workloads.

## 2. System parameters
Configured in `lib/config.ts`: variant suffix `22`; target utilization 70%; minimum instances 1; scale-up delay 1 hour; 24-hour simulation; 720-hour billing month; storage ₹2/GB-month; data transfer ₹5/GB; SaaS ₹150/user/month; reserved IaaS discount 40%; on-premise capital ₹240,000 amortized over 36 months plus ₹3,000/month upkeep.

**Personal variant limitation:** The supplied extracted problem text did not contain the roll-number-to-input lookup formula/table. The suffix 22 is identified from the roll number. Workload inputs are configurable; do not claim faculty-specific traffic/storage/user values unless confirmed from the original page 1 or faculty.

## 3. Technical architecture
- Frontend: Next.js App Router, React, Tailwind CSS, Recharts.
- Backend: Next.js Route Handlers (`POST /api/estimate`, scenarios APIs, `GET /api/health`).
- Database: Neon PostgreSQL using `@neondatabase/serverless`.
- Object storage: Not required.
- Hosting: Vercel Hobby free tier.
- Source control: Public GitHub repository.
- Service model rule: IaaS when OS-level control is required; otherwise PaaS. SaaS is also included in cost comparison.
- Deployment rule: Private Cloud when on-campus data is required; otherwise Public Cloud. Hybrid and Community are explained in the decision guide.
- Architecture diagram: `docs/architecture.svg`.

## 4. Proof of zero cost
Intended services: Vercel Hobby, Neon Free and GitHub Free. Select free plans only. Do not enter a card, start a paid trial or upgrade. The student must personally verify billing settings. All ABES Cloud rates in this app are fictional simulation values; the app does not provision billable infrastructure.

## 5. Scaling to 800 users
Potential bottlenecks include serverless concurrency/function quotas, database connection/query throughput, and provider free-tier throttling or pausing. Stateless API handlers support horizontal execution; Neon serverless SQL handles saved scenario persistence; the calculation engine is deterministic and request-scoped. For a production deployment, add rate limiting, caching, pagination and monitoring. The simulator models required capacity; it does not provision actual virtual machines.

## 6. Setup and API
### Local setup
```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```
Set `DATABASE_URL` in `.env.local` to the Neon connection string. Run `schema.sql` in the Neon SQL Editor.

### Environment variables
- `DATABASE_URL` — Neon PostgreSQL connection string. Keep secret; never commit it.

### Endpoints
- `GET /health` — rewritten to `/api/health`, returns JSON with roll number, problem and commit.
- `GET /api/health` — direct health endpoint.
- `POST /api/estimate` — accepts workload JSON and returns complete estimate.
- `GET /api/scenarios` — list saved scenarios.
- `POST /api/scenarios` — save a scenario; returns a share URL.
- `GET /api/scenarios/{id}` — retrieve a saved scenario.
- `GET /scenario/{id}` — share page with JSON link.
- `/compare` — compares the first two saved scenarios side by side.

Example request:
```json
{
  "users": 250,
  "template": "College ERP",
  "traffic": [12,10,8,7,7,10,25,55,80,95,110,120,115,105,100,110,125,115,90,65,45,30,20,15],
  "storageGB": 50,
  "dataOutGB": 100,
  "osControl": false,
  "onCampusData": false
}
```

### Calculation formula
`instances = max(1, ceil(requestsPerSecond / (instanceCapacity * 0.70)))`.

The extracted text's alternative formula appeared dimensionally inconsistent. Confirm the exact formula with faculty if the original PDF provides a different intended expression. One-hour scale-up delay is represented by carrying prior-hour capacity forward and recording demand shortfall hours.

## 7. Important links
- Live demo: **ADD AFTER DEPLOYMENT**
- Health: `https://YOUR-VERCEL-DOMAIN/health`
- GitHub: **ADD YOUR PUBLIC REPOSITORY URL**
- Demo video: **ADD YOUR UNLISTED VIDEO URL**

## 8. Declaration
Individual student project. AI assistance must be declared accurately. Suggested wording (edit to match actual use): “AI tools were used for coding assistance, debugging suggestions, documentation drafting and explanation. I reviewed, tested and take responsibility for the submitted implementation.” The student must understand and be able to explain all code.
