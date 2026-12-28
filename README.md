# CloudWise — ABES Cloud Hackathon 2026

Cloud service, deployment and cost advisor for Fundamental Cloud Computing (25VA302), ABES Engineering College.

## Live links

- **Live application:** https://cloudwise-abes-theta.vercel.app/
- **Health endpoint:** https://cloudwise-abes-theta.vercel.app/health
- **API health:** https://cloudwise-abes-theta.vercel.app/api/health
- **Public GitHub repository:** https://github.com/ashishanandofficial01-design/cloudwise-abes
- **Example saved scenario:** https://cloudwise-abes-theta.vercel.app/scenario/fb1b680cfd1f
- **Scenario comparison:** https://cloudwise-abes-theta.vercel.app/compare
- **Demo video:** Add the actual unlisted YouTube or Google Drive URL after recording and uploading. No video URL has been created yet.

## 1. Project details

- **Project:** CloudWise — ABES Cloud Service & Cost Advisor
- **Problem:** 2 — CloudWise
- **Roll number:** 2500320100322
- **Variant suffix:** 22
- **Student:** Ashish Anand
- **Project type:** Individual student project

CloudWise accepts a workload profile, recommends cloud service and deployment models, compares monthly costs using a fictional ABES Cloud rate card, and simulates 24-hour elasticity with a one-hour scale-up delay.

## 2. Features

- Workload inputs: monthly active users, 24 hourly traffic values, storage, data transfer, OS-level control and on-campus data constraints.
- Traffic templates and editable hourly requests-per-second values.
- Rule-based service model recommendation: IaaS or PaaS.
- Deployment recommendation: Private Cloud or Public Cloud; Hybrid and Community are described in the decision guide.
- 30-day cost comparison: on-demand IaaS, reserved IaaS, elastic PaaS, SaaS and on-premise equivalent.
- Elasticity simulation: instance requirements, fixed-peak provisioning, over-provisioning, instance-hours saved and scale-up SLA breach hours.
- Saved scenarios persisted in Neon PostgreSQL.
- Shareable scenario report URLs: `/scenario/{id}`.
- Selectable side-by-side comparison of any two saved scenarios.
- REST estimate API and public health endpoint.

## 3. System parameters and fictional rate card

Configured in `lib/config.ts` and the calculation engine:

| Parameter | Value |
|---|---:|
| Target utilization | 70% |
| Minimum instances | 1 |
| Scale-up delay | 1 hour |
| Simulation window | 24 hours |
| Billing month | 720 hours |
| Storage | ₹2/GB-month |
| Data transfer out | ₹5/GB |
| SaaS subscription | ₹150/user/month |
| Reserved IaaS discount | 40% |
| On-premise capital | ₹2,40,000 |
| On-premise amortization | 36 months |
| On-premise power/upkeep | ₹3,000/month |

| Compute option | Capacity | Rate |
|---|---:|---:|
| IaaS Small (2 vCPU, 4 GB) | 100 req/s | ₹4/hour |
| IaaS Medium (4 vCPU, 8 GB) | 200 req/s | ₹8/hour |
| IaaS Large (8 vCPU, 16 GB) | 400 req/s | ₹16/hour |
| PaaS instance | 150 req/s | ₹6/hour |

All prices are **fictional educational assumptions**, not live cloud-provider prices. The application does not provision real cloud resources.

### Capacity-sizing formula

`instances = max(1, ceil(requestsPerSecond / (instanceCapacity × 0.70)))`

The simulator represents the one-hour scale-up delay by carrying prior-hour capacity forward and records hours where available capacity is below required capacity.

### Variant note

The roll number identifies suffix **22**. The faculty-provided roll-number-to-workload lookup table/formula was not present in the extracted problem text available during implementation. The default College ERP workload is a sample input, not a claim that it is the faculty-assigned variant-22 workload. Replace sample inputs with exact faculty-assigned values if a separate variant sheet or formula was provided.

## 4. Technical architecture

- **Frontend:** Next.js App Router, React, Tailwind CSS, Recharts.
- **Backend/API:** Next.js Route Handlers.
- **Database:** Neon PostgreSQL using `@neondatabase/serverless`.
- **Hosting:** Vercel Hobby.
- **Source control:** GitHub.
- **Architecture diagrams:** `docs/architecture.png` and `docs/architecture.svg`.

The Next.js application serves both frontend and API routes. Saved scenario workload and estimate data are persisted in PostgreSQL as JSONB.

### Request flow

1. User enters workload parameters in the frontend.
2. The estimate API normalizes the workload.
3. The deterministic calculation engine evaluates recommendations, costs and elasticity.
4. Results are displayed in the frontend.
5. Saving a scenario persists the workload and estimate in Neon PostgreSQL.
6. A shareable URL loads the saved report. The comparison page fetches saved records and lets the user select two.

## 5. Scaling considerations

Potential bottlenecks at higher traffic include serverless function concurrency/quotas, database connection and query throughput, and free-tier limits. API handlers are stateless and the estimate engine is deterministic and request-scoped. Neon serverless SQL provides saved-scenario persistence.

For production-scale use, additional work should include rate limiting, caching, pagination, observability, load testing and database query optimization. The simulator models capacity and cost; it does not automatically provision or scale real virtual machines.

## 6. Free-tier deployment

Intended services:
- Vercel Hobby for hosting.
- Neon Free for PostgreSQL.
- GitHub Free for source control.

Only free plans are intended. The account owner must verify provider billing settings and quotas. Do not enter a payment card, start paid trials or upgrade solely for this assignment. Provider limits and free-tier availability may change.

## 7. Local setup

Requirements: Node.js, npm, Git and a Neon PostgreSQL database (or compatible PostgreSQL database).

```powershell
git clone https://github.com/ashishanandofficial01-design/cloudwise-abes.git
cd cloudwise-abes
npm install
Copy-Item .env.example .env.local
```

Set `DATABASE_URL` in `.env.local` to your database connection string. Keep it private and never commit it. Run `schema.sql` in the database SQL editor, then:

```powershell
npm run dev
```

Open http://localhost:3000.

### Environment variable

- `DATABASE_URL` — PostgreSQL/Neon connection string. Keep secret. The repository includes an empty placeholder in `.env.example`.

## 8. REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Public health check |
| GET | `/api/health` | Direct API health check |
| POST | `/api/estimate` | Calculate recommendations, costs and elasticity |
| GET | `/api/scenarios` | List saved scenarios |
| POST | `/api/scenarios` | Save a scenario and return its ID/share URL |
| GET | `/api/scenarios/{id}` | Retrieve saved scenario JSON |
| GET | `/scenario/{id}` | Display saved scenario report |
| GET | `/compare` | Select and compare two saved scenarios |

### Example `POST /api/estimate` request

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

The estimate response includes the normalized workload, recommendations, cost breakdown, IaaS options, elasticity simulation, mixed-plan estimate, break-even information and assumptions.

## 9. Production test evidence

The following workflow was tested against the deployed application:

- Health endpoint returned a successful response.
- `POST /api/estimate` returned HTTP 200 for a sample workload.
- `POST /api/scenarios` saved a scenario and returned HTTP 201.
- `GET /api/scenarios/{id}` retrieved the saved record from Neon.
- `GET /api/scenarios` listed saved records.
- The shareable scenario page displayed workload details, recommendations, cost breakdown and elasticity results.
- The comparison page was updated to allow selection of two saved scenarios; create at least two scenarios to demonstrate the comparison.

Example saved scenario: https://cloudwise-abes-theta.vercel.app/scenario/fb1b680cfd1f

## 10. Demonstration video

**Demo video URL: TO BE ADDED AFTER RECORDING.**

Record a 2–3 minute walkthrough showing:
1. Open the live app and introduce CloudWise / Problem 2.
2. Enter a workload and calculate the recommendation.
3. Explain service and deployment model decisions.
4. Compare all five monthly cost options.
5. Explain the 24-hour scaling simulation, one-hour delay and SLA breach hours.
6. Save a scenario and open its shareable report.
7. Compare two saved scenarios.
8. Open `/health` to show the health response.

Upload as an unlisted YouTube video or an accessible Google Drive video, then replace the placeholder in this README with the real share URL. Do not submit a fabricated or inaccessible video link.

## 11. AI assistance and individual-work declaration

Suggested disclosure — edit to reflect the tools actually used:

> This is an individual student project. AI tools were used for coding assistance, debugging suggestions, technical explanations and documentation drafting. I reviewed and tested the implementation and take responsibility for understanding and explaining the submitted code.

The student should be prepared to explain the source code, formulas, assumptions, database flow and deployment, and to make a small live change during evaluation.

## 12. Project links

- Live application: https://cloudwise-abes-theta.vercel.app/
- Health: https://cloudwise-abes-theta.vercel.app/health
- GitHub: https://github.com/ashishanandofficial01-design/cloudwise-abes
- Example saved scenario: https://cloudwise-abes-theta.vercel.app/scenario/fb1b680cfd1f
- Scenario comparison: https://cloudwise-abes-theta.vercel.app/compare
- Demo video: **Add actual unlisted video URL after upload.**
