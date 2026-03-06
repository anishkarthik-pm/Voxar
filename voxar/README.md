# Voxar PM Take-Home — CAM Extraction Prototype

> **PD Transcript → Structured CAM Data** using Claude AI
> Submitted by Anish Karthik · 2026-03-06

---

## What It Does

Lenders conduct **Personal Discussion (PD) interviews** before approving loans. These hour-long video calls are transcribed but not structured — analysts currently read them manually to fill Credit Application Memorandums (CAMs).

This prototype automates that extraction:

```
PD Transcript (raw text)  →  Claude API  →  10 structured CAM fields  →  Eval scores
```

**10 fields extracted per transcript:**

| Field | Type |
|---|---|
| `monthly_revenue_inr` | integer (₹) |
| `net_profit_margin_pct` | float (%) |
| `formal_vs_informal_income` | string |
| `business_description` | 2–3 sentence summary |
| `years_in_business` | float |
| `operational_involvement_rating` | score 1–5 + justification |
| `existing_loans[]` | array of loan objects |
| `loan_purpose` | string |
| `comfortable_emi_inr` | integer (₹) |
| `inventory_value_inr` | integer (₹) |

---

## Streamlit UI — 5 Pages

### 1 · Dashboard
Aggregate view across all 5 processed transcripts — KPIs, case summary table, operator rating cards, revenue and loan exposure charts.

![Dashboard](docs/screenshots/01_dashboard.png)

---

### 2 · Case Explorer
Drill into any transcript. All 10 CAM fields displayed with colour-coded operator score bar, expandable loan cards, and optional raw transcript viewer.

![Case Explorer](docs/screenshots/02_case_explorer.png)

---

### 3 · Live Extraction
Paste any PD transcript excerpt + your Anthropic API key → Claude extracts all fields in real-time and renders the structured output.

![Live Extraction](docs/screenshots/03_live_extraction.png)

---

### 4 · Eval Suite
Three complementary eval strategies running live against hand-crafted test cases:

| Eval | Type | Pass Threshold |
|---|---|---|
| `monthly_revenue_inr` | Deterministic ±10% tolerance | Within range, no hallucination |
| `business_description` | LLM-as-judge (factual / complete / concise) | ≥ 4 / 6 total score |
| `existing_loans[]` | Schema + type + completeness check | Zero violations |

![Eval Suite](docs/screenshots/04_eval_suite.png)

---

### 5 · Pipeline Architecture
Annotated data flow, design decisions, file map, and run instructions.

![Pipeline](docs/screenshots/05_pipeline.png)

---

## Files

```
voxar/
├── prototype.py          # Extraction pipeline — Claude API calls, transcript loader, JSON output
├── evals.py              # 3 eval functions + test cases + CLI runner
├── cam_extractions.json  # Pre-run output for Transcripts 1, 2, 3, 7, 11
├── app.py                # Streamlit UI (5 pages)
├── docs/
│   └── screenshots/      # UI screenshots used in this README
└── .gitignore            # Excludes PII transcript file and submission docx
```

> `pd-interview-transcripts-merged.txt` is excluded from this repo — it contains PII from loan applicant interviews.

---

## Quick Start

```bash
# 1. Install dependencies
pip install anthropic streamlit

# 2. Launch the UI (no API key needed for Dashboard / Case Explorer / Eval Suite)
streamlit run app.py

# 3. Re-run the extraction pipeline (requires ANTHROPIC_API_KEY)
export ANTHROPIC_API_KEY=sk-ant-...
python prototype.py        # → writes cam_extractions.json

# 4. Run the eval suite
python evals.py
```

---

## Design Decisions

**No hallucination policy** — System prompt explicitly forbids inference. Every field absent from the transcript returns `null`. Evaluated by TC-R-02 (hallucinated revenue) and TC-L-02 (hallucinated loan).

**Midpoint for ranges** — "8 to 10 Lakhs" → `900000`. Makes the numeric field deterministically testable. Evaluated by TC-R-01 and TC-R-03.

**INR integer normalisation** — All monetary values stored as integers in rupees. Prevents unit confusion (lakhs vs rupees) caught by TC-R-04.

**Operator score 1–5 with inline justification** — Subjective rating on operations knowledge, finance awareness, supplier relationships, and decision-making. Justification field creates an audit trail.

**LLM-as-judge for text quality** — Deterministic checks can't assess description quality. A second Claude call applies a rubric (factual accuracy / completeness / conciseness) to catch issues like wrong city, wrong years in business.

**Schema + completeness eval for loans** — Loan array requires structural validation: correct list type, all 6 sub-fields present, correct types (`int`/`float`/`None`, not string), and hallucination detection for no-loan cases.

---

## Model

`claude-sonnet-4-20250514` · `max_tokens=1500` · System + User message pair per transcript
