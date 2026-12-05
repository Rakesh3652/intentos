# IntentOS

**Intent-native admin console for NovaMart, an online electronics store.**
Type a goal like *"Why did order 1042 fail?"*. IntentOS plans the steps, checks your permissions, runs real actions on the app, recovers from failures, and logs every step in an audit trail.

Built for **SNH-WD-05: WebIntentOS (Intent-Based Web Navigation)**.

- **Live app:** https://intentos-tawny.vercel.app
- **API:** https://intentos-api-bn5g.onrender.com/api/health

> The free backend may sleep when idle. If the first load shows "Waking up the server", give it up to a minute.

---

## The problem

Users think in goals. Websites make them click through menus, pages, searches and filters to reach them. IntentOS removes that gap: the user states the outcome, and the app builds and runs the shortest valid workflow itself, changing the real application state, not just answering in chat.

## How it works

```
User goal ──► AI planner ──► Permission check ──► Executor ──► UI moves + answer
                (Groq LLM)     (role per action)    (real APIs)        │
                                                                       ▼
                                                              Audit trail (DB)
```

1. **Understand intent:** the planner LLM receives the goal, the list of allowed actions and the product catalog, and returns a JSON plan.
2. **Convert to actions:** each step maps to a registered app action (e.g. `getOrder`, `investigatePayment`, `compareProducts`).
3. **Validate permissions:** every action declares which roles may run it. Disallowed steps are **BLOCKED** before execution.
4. **Construct and execute the workflow:** steps run in order against the real services and database.
5. **Detect failures:** missing data, invalid arguments or unknown actions mark the step **FAILED** and stop the run.
6. **Recover or clarify:** vague goals get a clarification question instead of a guess.
7. **Auditable trail:** every step is stored with trace ID, user, role, action, arguments, status and result.
8. **State change in the UI:** each result carries a UI target, so the app opens the right page with the right filter, highlight or comparison.

## Requirement coverage

| Required capability | Where it lives |
|---|---|
| Understand user intent | `ai/IntentService` planner prompt + Groq |
| Convert intent into executable actions | `ai/ActionRegistry` |
| Validate permissions | role sets per action in `ActionRegistry`, checked in `IntentService.runStep` |
| Construct a workflow | JSON plan with ordered steps |
| Execute permitted actions | action handlers calling real services |
| Detect failures | `FAILED` / `BLOCKED` step statuses |
| Recover or request clarification | `clarification` field + follow-up questions |
| Auditable action trail | `action_logs` table, **Trail** page |

## Actions and permissions

| Action | What it does | Admin | Support | Viewer |
|---|---|:-:|:-:|:-:|
| `navigate` | Open a page | ✅ | ✅ | ✅ |
| `searchProducts` | Find products by name or category | ✅ | ✅ | ✅ |
| `compareProducts` | Side-by-side comparison | ✅ | ✅ | ✅ |
| `listOrders` / `getOrder` | Browse or open orders | ✅ | ✅ | ✅ |
| `generateReport` | Sales report for a date range | ✅ | ✅ | ✅ |
| `listPayments` / `getPayment` | Browse or open payments | ✅ | ✅ | ❌ |
| `investigatePayment` | Root cause + suggested fix | ✅ | ✅ | ❌ |
| `refundPayment` | Refund a successful payment | ✅ | ❌ | ❌ |

## Try these goals

| Role | Goal | What you'll see |
|---|---|---|
| Support | Why did order 1042 fail? | Payments page focused on 1042 with root cause and fix |
| Viewer | Why did order 1042 fail? | Investigation step **BLOCKED** |
| Any | Compare Nova X1, X1 Pro and Zephyr Lite | Products page with comparison table and badges |
| Any | Prepare a sales report using last month's data | Reports page with KPIs and charts |
| Support | Refund order 1037 | Refund **BLOCKED** |
| Admin | Refund order 1037 | Payment refunded, status updates live |
| Any | fix it | Clarification question |

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React (Vite), Tailwind CSS v4, Motion, React Router, Lucide icons |
| Backend | Java 21, Spring Boot, Spring Data JPA |
| Database | PostgreSQL (Neon) |
| AI | Groq: `gpt-oss-120b` planner, `gpt-oss-20b` answer writer and fallback |
| Hosting | Vercel (frontend), Render via Docker (backend) |

## Project structure

```
intentos/
├── backend/
│   └── src/main/java/com/intentos/backend/
│       ├── ai/            GroqClient, ActionRegistry, IntentService
│       ├── config/        DataSeeder, WebConfig (CORS)
│       ├── controller/    REST endpoints
│       ├── dto/           API response shapes
│       ├── exception/     Error handling
│       ├── model/         JPA entities and enums
│       ├── repository/    Data access (fetch joins)
│       └── service/       Business logic
└── frontend/
    └── src/
        ├── api/           API client
        ├── context/       User + intent state
        ├── components/    UI building blocks
        └── pages/         Overview, Products, Orders, Payments, Reports, Trail
```

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/intent` | Run a goal `{ text, userEmail }` |
| GET | `/api/intent/history` | Latest audit trail entries |
| GET | `/api/intent/trace/{traceId}` | All steps of one run |
| GET | `/api/products` | Products (`category`, `search`) |
| GET | `/api/products/compare?ids=1,2,3` | Compare products |
| GET | `/api/orders` | Orders (`status`) |
| GET | `/api/orders/{orderNumber}` | One order |
| GET | `/api/payments` | Payments (`status`) |
| GET | `/api/payments/order/{n}/investigate` | Failure investigation |
| GET | `/api/reports/last-month` | Last month's report |
| GET | `/api/reports?from=&to=` | Report for a date range |

## Run locally

**Requirements:** Java 21+, Node 20+, a free Neon database, a free Groq API key.

**Backend**

Create `backend/.env`:

```properties
DB_URL=jdbc:postgresql://<host>/<db>?sslmode=require
DB_USERNAME=<user>
DB_PASSWORD=<password>
GROQ_API_KEY=<key>
```

```bash
cd backend
./mvnw spring-boot:run
```

Sample store data (users, products, 80 orders with payments) is seeded automatically on first start.

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 (or just use the live app: https://intentos-tawny.vercel.app).

## Design decisions

- **Not a chatbot overlay:** the AI only chooses from a fixed list of typed actions, and every action changes real app state or navigates the real UI.
- **Server-side permissions:** the AI can plan anything, but the executor enforces roles before any action runs.
- **Resilient AI calls:** if the main planner model fails or is rate-limited, the request falls back to a smaller model.
- **Deterministic demo data:** a fixed random seed, with order 1042 always failing, keeps demos repeatable.
- **Fast list queries:** fetch joins avoid N+1 queries; audit logs are written in one batch per run.
