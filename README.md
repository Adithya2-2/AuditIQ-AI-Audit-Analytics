## AuditIQ — AI-Powered Financial Audit Analytics Platform

AuditIQ is an end‑to‑end analytics platform for forensic review of large financial transaction datasets (e.g. the PaySim synthetic dataset with ~6.3M rows). It provides auditors with a Deloitte GenW.AI–style UI and a FastAPI backend implementing advanced statistical tests, anomaly detection, risk scoring, duplication/structuring detection, and AI‑assisted narrative reporting.

This repository contains:
- **`auditiq/backend`**: FastAPI service exposing all analytics and AI endpoints.
- **`auditiq/frontend`**: React 18 + Vite + Tailwind CSS single‑page application.

---

## Dataset Information

AuditIQ is designed to work with the **PaySim synthetic dataset**, which simulates mobile money transactions based on real logs from an African financial service.

### Key Columns:
- **`step`**: Unit of time (1 step = 1 hour). Total 744 steps (30 days).
- **`type`**: Transaction type (CASH-IN, CASH-OUT, DEBIT, PAYMENT, TRANSFER).
- **`amount`**: Transaction amount in local currency.
- **`nameOrig`**: Source account ID.
- **`oldbalanceOrg`**: Initial balance before transaction.
- **`newbalanceOrig`**: Balance after transaction.
- **`nameDest`**: Destination account ID.
- **`oldbalanceDest`**: Initial balance of recipient.
- **`newbalanceDest`**: New balance of recipient.
- **`isFraud`**: Ground truth for fraudulent transactions.
- **`isFlaggedFraud`**: Transactions flagged by the system's threshold-based controls.

---

## High‑Level Architecture

- **Frontend (React + Vite + Tailwind)**
  - Dark, analytics‑grade UI inspired by Deloitte GenW.AI.
  - Global layout built from:
    - `Sidebar` (fixed left navigation, dataset status).
    - `Topbar` (page titles, user/status indicators).
    - `PageWrapper` (composes sidebar, topbar, and page content).
  - Client‑side routing via `react-router-dom`:
    - `/` — **Dashboard**
    - `/upload` — **Data Upload**
    - `/benford` — **Benford Analysis**
    - `/temporal` — **Temporal Analysis**
    - `/risk` — **Risk Scoring**
    - `/duplicates` — **Duplicate Detection**
    - `/behavioral` — **Behavioral Profiling** (scaffolded route, currently a placeholder compared to other fully‑implemented modules)
    - `/nlquery` — **NL Query (AI assistant)**
    - `/report` — **Audit Report (AI‑generated)**
  - Shared dataset state via `DataContext` (`src/context/DataContext.jsx`), which keeps:
    - Whether a dataset is loaded.
    - Current dataset statistics.
    - Preview rows for UI components.
  - API access centralized in `src/api/client.js` using Axios with `baseURL` pointing to the FastAPI backend.

- **Backend (FastAPI)**
  - Entry point: `backend/main.py`.
  - CORS enabled for `http://localhost:5173`.
  - Root endpoint `/` returns a simple API health status.
  - Routers under `backend/routers`:
    - `upload.py` — dataset ingestion and sampling.
    - `benford.py` — Benford’s Law first/second‑digit analysis.
    - `temporal.py` — time‑based anomaly detection.
    - `risk.py` — multi‑factor transaction risk scoring.
    - `duplicates.py` — duplicate/structuring/mirror pattern detection.
    - `nlquery.py` — natural language query interface over cached analytics + live DataFrame filters.
    - `report.py` — AI‑generated audit exception report.
  - Shared in‑memory dataset state in `backend/utils/state.py` (or similarly named module), so all routers reuse the same loaded PaySim DataFrame.
  - Lightweight JSON cache in `backend/utils/cache_manager.py` and `backend/utils/context_builder.py` (or equivalent) to:
    - Persist summary outputs from each analytical module.
    - Build a compact, structured “audit context” for AI calls.
  - AI integration:
    - Grok (xAI) chat completions API (`grok-3` model) called **only from the backend** using `httpx`.
    - API key provided via `XAI_API_KEY` in `backend/.env` and loaded with `python-dotenv`.

---

## Core Features

- **Dashboard**
  - KPI cards for total transactions, confirmed fraud, high‑risk flagged items, and total volume (uses real stats when data is loaded; otherwise high‑fidelity sample values).
  - Time‑series view of transactions vs. fraud over hourly/daily/weekly buckets.
  - Transaction‑type donut chart (PAYMENT, CASH‑OUT, CASH‑IN, TRANSFER, DEBIT).
  - Heatmap of activity by day‑of‑week × hour‑of‑day with fraud highlighting.
  - “Top Flagged Accounts” panel summarizing accounts with frequent fraud.
  - “Getting Started” stepper that guides users from upload through analysis to reporting.

- **Data Upload (`/upload`)**
  - Drag‑and‑drop CSV upload for the PaySim dataset.
  - Backend validates exact column schema (11 PaySim fields).
  - Computes and returns dataset stats:
    - Row/column counts.
    - Fraud and flagged counts.
    - Transaction type distribution.
    - Summary amount statistics and preview rows.
  - Frontend shows:
    - Instruction banner and sample CSV download.
    - Upload progress and validation messages.
    - KPI‑style dataset cards.
    - Recharts‑based transaction‑type breakdown.
    - Paginated, filterable, and searchable preview table (first 100 rows).
  - Successful upload populates shared `DataContext` and enables all analysis modules.

- **Benford Analysis (`/benford`)**
  - Backend:
    - Computes first‑digit and second‑digit frequencies on the `amount` column.
    - Compares against theoretical Benford distributions.
    - Chi‑square goodness‑of‑fit, MAD score, digit‑level z‑scores.
    - Per‑transaction‑type Benford conformity.
    - Returns samples of transactions driving significant deviations.
  - Frontend:
    - Summary cards for MAD interpretation, p‑value, conformity status, and overall risk.
    - Composed bar + line chart of actual vs expected digit distributions.
    - Digit‑level table with deviation, z‑score, and flagging.
    - Collapsible second‑digit analysis, type‑by‑type cards, and evidence tables.
    - Interpretation panel translating statistical results into audit language and recommendations.

- **Temporal Analysis (`/temporal`)**
  - Backend:
    - Derives hour‑of‑day, day‑of‑week, and day‑of‑month fields from PaySim’s `step`.
    - Aggregates counts, amounts, and fraud rates per hour, per day, and per weekday.
    - Late‑night, weekend, and end‑of‑month uplift calculations.
    - Burst account detection (rapid repeated transactions by the same origin).
    - 7×24 heatmap data and peak anomaly windows.
    - Endpoint to return transactions that fall into anomalous windows.
  - Frontend:
    - Uplift KPI cards for late night, weekend, end‑of‑month, and burst accounts.
    - Peak‑fraud window banner and summary chips.
    - Recharts time‑series for hourly and daily patterns and weekday fraud distribution.
    - Visual heatmap for fraud concentration by day × hour.
    - Burst accounts table with risk bands.
    - Interpretation panel with key findings and recommended control actions.

- **Risk Scoring (`/risk`)**
  - Backend:
    - Multi‑factor scoring model (weights summing to 100) covering:
      - Amount deviation from type mean.
      - Transaction type risk.
      - Balance consistency.
      - Temporal risk (late night, weekend, end‑of‑month).
      - Round‑number patterns.
      - Destination account type (customer vs merchant and transfer direction).
      - Account‑level transaction velocity.
    - Produces per‑transaction risk scores (0–100) and bands: LOW, MEDIUM, HIGH, CRITICAL.
    - Summary distributions, factor‑contribution stats, histograms, and risk‑by‑type metrics.
    - Top‑N critical transactions and per‑account lookup.
    - CSV export of scored transactions.
  - Frontend:
    - Band cards (LOW/MEDIUM/HIGH/CRITICAL) with counts and percentages.
    - Score quality metrics (mean/median, separation between fraud vs legitimate, high/critical share).
    - Histogram of scores with visual band thresholds.
    - Risk‑by‑type bar chart.
    - Factor contribution grid summarizing which drivers matter most.
    - Top critical transaction table with expandable per‑transaction factor breakdown.
    - Account risk lookup with time‑series of scores per account.

- **Duplicate & Structuring Detection (`/duplicates`)**
  - Backend:
    - Runs on the full dataset or on a stratified sample when data is very large.
    - Detects:
      - **Exact duplicates** (same origin, destination, type, amount within 3‑step window).
      - **Near‑time clones** (similar transactions repeated 4–24 steps later).
      - **Amount cloning** (same origin, same amount sent to multiple destinations within a short window).
      - **Structuring / smurfing** (many sub‑threshold splits that sum near regulatory thresholds).
      - **Mirror transactions** (A→B then B→A around the same amount within a limited time).
    - Returns structured JSON bundles per pattern with risk scores and summary statistics.
    - CSV export per pattern or for all patterns.
  - Frontend:
    - Pattern summary cards plus total flagged transactions and estimated fraudulent value.
    - Pattern distribution and risk charts.
    - Tabbed explorer for each pattern type with tailored tables and expandable detail views.
    - Specialized structuring deep‑dive visualizations and a mirror‑transaction network graph.
    - Interpretation panel with auditors’ recommended actions by overall risk.

- **NL Query (`/nlquery`)**
  - Backend:
    - Uses cached module outputs and the current DataFrame to answer:
      - Direct data queries (e.g. “fraudulent transfers above 500,000 on weekends”), which are executed locally via filters where possible.
      - Higher‑level questions via Grok, informed by a compact “audit context” built from cached results and (optionally) filtered samples.
    - Returns:
      - Natural‑language answers.
      - Flags indicating whether any live DataFrame query was executed.
      - Small sample result tables when direct queries are run.
      - Which modules were available in the context.
  - Frontend:
    - Chat‑style interface with user and assistant bubbles, typing indicator, and Markdown rendering.
    - Inline **Query Result** card when data queries run (mini table of matching transactions).
    - Suggestions panel powered by `/nlquery/suggestions`, updating as modules run.
    - Right‑hand “Audit Context” panel listing what information the assistant currently has (dataset stats + module summaries).

- **Audit Report (`/report`)**
  - Backend:
    - Consumes the cached analysis context and user‑provided metadata (auditor name, organization, period, selected sections).
    - Uses Grok to generate a structured Markdown audit exception report (executive summary, detailed findings, recommendations).
    - Returns the report text, metadata, and which modules were included.
    - Provides an endpoint that converts the report Markdown to styled HTML for export/printing.
  - Frontend:
    - Configuration form (auditor details, period/date, which sections to include).
    - Generation progress indicator with status messages.
    - Light‑themed, print‑style document viewer that renders the Markdown report.
    - Actions to regenerate, copy to clipboard, and export HTML.
    - Metadata sidebar describing report completeness and the modules used.

---

## Tech Stack

- **Frontend**
  - React 18, Vite 5, Tailwind CSS 3 (`tailwind.config.js` with custom `auditiq-*` color palette).
  - `react-router-dom` for routing.
  - `lucide-react` icons.
  - `recharts` for charts and visualizations.
  - `react-markdown` for rendering AI‑generated and report Markdown.

- **Backend**
  - FastAPI + Uvicorn.
  - `pandas`, `numpy`, `scipy`, `scikit-learn` for data processing and statistics.
  - `python-multipart` for file uploads.
  - `httpx` + `python-dotenv` for Grok integration via `XAI_API_KEY`.
  - In‑memory state (no external database) and lightweight JSON cache.

---

## Running the Project Locally

### Prerequisites

- **Python**: 3.10+ recommended.
- **Node.js**: 18+ (to support Vite and modern tooling).
- A PaySim CSV file if you want to run analyses on real‑sized data (the app can also generate a 500‑row sample from the backend).
- Optional but recommended for AI features:
  - Valid **Grok (xAI) API key** for NL Query and Audit Report modules.

### 1. Backend (FastAPI)

From the `auditiq/backend` directory:

```bash
# (Optional) create and activate a virtualenv
python -m venv venv
venv\Scripts\activate  # on Windows

# Install dependencies
pip install -r requirements.txt
```

Configure environment variables in `backend/.env`:

```bash
XAI_API_KEY=your_xai_api_key_here  # required for NL Query + Audit Report
```

Run the API server:

```bash
uvicorn main:app --reload --port 8000
```

The backend will be available at `http://localhost:8000` with CORS open to `http://localhost:5173`.

### 2. Frontend (React + Vite)

From the `auditiq/frontend` directory:

```bash
npm install
npm run dev
```

By default, Vite serves the UI at `http://localhost:5173`.

Ensure both **backend (port 8000)** and **frontend (port 5173)** are running for full functionality. The frontend is already configured to talk to the backend through the Axios client (`src/api/client.js`) using `http://localhost:8000` as the base URL.

---

## Typical Workflow

1. **Start the backend** (`uvicorn main:app --reload`) and **frontend** (`npm run dev`).
2. Navigate to `http://localhost:5173` in your browser.
3. Go to **Data Upload**:
   - Upload the PaySim CSV or download and use the generated 500‑row sample.
   - Confirm dataset stats and preview look correct.
4. Explore the **Dashboard** to see global trends and high‑level indicators.
5. Run analytical modules:
   - **Benford Analysis**, **Temporal Analysis**, **Risk Scoring**, and **Duplicate Detection**.
   - Each module both updates the UI and writes summaries to the backend cache.
6. Use **NL Query** to ask natural‑language questions about the dataset and findings.
7. Generate an **Audit Report** summarizing key exceptions and recommended actions and export it as HTML or copy it for documentation.

---

## Notes on `project_logs/`

The `project_logs` directory contains step‑by‑step prompt specifications that guided the construction of this project. Each file (`step1.txt`, `step2.txt`, …, `step8.txt`, and `enhancement.txt`) describes:

- Architectural decisions for the backend and frontend.
- Detailed UX requirements for each page.
- Calculation logic and statistical thresholds for analytical modules.
- AI prompt design and caching strategy for the Grok‑powered features.

These logs are a useful reference if you need to:

- Understand design intent behind particular charts, score thresholds, or risk labels.
- Extend existing modules while keeping behavior consistent.
- Add new analysis routers or front‑end pages that follow the same design patterns.

---

## Development & Extension Guidelines

- **Do not expose secrets to the frontend**: all Grok/xAI calls must remain strictly in the backend; only derived results are returned to the UI.
- **Reuse shared state and cache utilities** when adding new analysis modules so NL Query and Audit Report can automatically incorporate them.
- **Keep the UI consistent** with the existing dark theme (use the `auditiq-*` color palette and Tailwind utility patterns already in use).
- **Refer to `project_logs`** before making major changes; they act as the canonical functional specification for each module.

