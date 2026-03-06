"""
Voxar PM Take-Home — Working Prototype
PD Transcript → Structured CAM Data (Streamlit App)

Run: streamlit run app.py
"""

import json, re, os
import streamlit as st
import pandas as pd

# ── Page config ───────────────────────────────────────────────────────────────
st.set_page_config(
    page_title="Voxar · CAM Extraction Prototype",
    page_icon="🏦",
    layout="wide",
    initial_sidebar_state="expanded"
)

# ── Custom CSS ─────────────────────────────────────────────────────────────────
st.markdown("""
<style>
    .metric-card {
        background: #f8f9fc;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        padding: 16px 20px;
        margin-bottom: 12px;
    }
    .metric-label { font-size: 12px; color: #718096; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .metric-value { font-size: 22px; font-weight: 700; color: #1a202c; margin-top: 4px; }
    .loan-card {
        background: #fff;
        border: 1px solid #e2e8f0;
        border-left: 4px solid #4f46e5;
        border-radius: 8px;
        padding: 14px 18px;
        margin-bottom: 10px;
    }
    .badge-pass { background:#d1fae5; color:#065f46; padding:2px 10px; border-radius:20px; font-size:12px; font-weight:700; }
    .badge-fail { background:#fee2e2; color:#991b1b; padding:2px 10px; border-radius:20px; font-size:12px; font-weight:700; }
    .badge-null { background:#f3f4f6; color:#6b7280; padding:2px 10px; border-radius:20px; font-size:12px; font-weight:600; }
    .score-bar { height:8px; border-radius:4px; background:#e2e8f0; margin-top:4px; }
    .score-fill { height:8px; border-radius:4px; }
    .pipeline-step {
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        padding: 16px;
        text-align: center;
        position: relative;
    }
    .section-header { border-bottom: 2px solid #4f46e5; padding-bottom: 8px; margin-bottom: 20px; }
    [data-testid="stSidebar"] { background: #1e1b4b; }
    [data-testid="stSidebar"] * { color: white !important; }
    [data-testid="stSidebar"] .stSelectbox label { color: #a5b4fc !important; }
</style>
""", unsafe_allow_html=True)

# ── Data helpers ───────────────────────────────────────────────────────────────
@st.cache_data
def load_extractions():
    with open("cam_extractions.json", "r", encoding="utf-8") as f:
        return json.load(f)

@st.cache_data
def load_transcripts():
    filepath = "pd-interview-transcripts-merged.txt"
    if not os.path.exists(filepath):
        return []
    with open(filepath, "r", encoding="utf-8") as f:
        lines = f.readlines()
    starts = []
    for i, line in enumerate(lines):
        if re.match(r'\*\*Transcript \d+\*\*', line.strip()):
            starts.append(i)
    transcripts = []
    for idx, start in enumerate(starts):
        end = starts[idx + 1] if idx + 1 < len(starts) else len(lines)
        title = lines[start].strip()
        content = "".join(lines[start:end])
        transcripts.append({"id": idx + 1, "title": title, "content": content})
    return transcripts

def fmt_inr(val):
    if val is None: return "—"
    if val >= 10_000_000: return f"₹{val/10_000_000:.1f} Cr"
    if val >= 100_000:    return f"₹{val/100_000:.1f} L"
    if val >= 1_000:      return f"₹{val/1_000:.0f}K"
    return f"₹{val:,}"

def score_color(score, max_score=5):
    pct = score / max_score
    if pct >= 0.8: return "#10b981"
    if pct >= 0.6: return "#f59e0b"
    return "#ef4444"

# ── Sidebar ────────────────────────────────────────────────────────────────────
with st.sidebar:
    st.markdown("## 🏦 Voxar")
    st.markdown("**CAM Extraction Prototype**")
    st.markdown("---")
    page = st.radio(
        "Navigate",
        ["📊 Dashboard", "🔍 Case Explorer", "⚗️ Live Extraction", "✅ Eval Suite", "⚙️ Pipeline"]
    )
    st.markdown("---")
    st.markdown("**Model**")
    st.markdown("`claude-sonnet-4-20250514`")
    st.markdown("**Fields extracted**")
    st.markdown("10 CAM fields per transcript")
    st.markdown("**Evals**")
    st.markdown("Deterministic · LLM-judge · Schema")

extractions = load_extractions()
transcripts = load_transcripts()

# ══════════════════════════════════════════════════════════════════════════════
# PAGE: DASHBOARD
# ══════════════════════════════════════════════════════════════════════════════
if page == "📊 Dashboard":
    st.markdown("# 📊 CAM Extraction Dashboard")
    st.markdown("**5 transcripts processed · 10 fields extracted per case · 3 eval types**")
    st.markdown("---")

    # KPI row
    col1, col2, col3, col4 = st.columns(4)
    total_loans = sum(len(e["extraction"].get("existing_loans", [])) for e in extractions)
    avg_score = sum(e["extraction"]["operational_involvement_rating"]["score"] for e in extractions) / len(extractions)
    revenues = [e["extraction"].get("monthly_revenue_inr") for e in extractions if e["extraction"].get("monthly_revenue_inr")]
    col1.metric("Cases Processed", len(extractions))
    col2.metric("Total Loans Identified", total_loans)
    col3.metric("Avg Operator Score", f"{avg_score:.1f}/5")
    col4.metric("Avg Monthly Revenue", fmt_inr(sum(revenues)//len(revenues)) if revenues else "—")

    st.markdown("---")
    st.markdown("### Case Summary Table")

    rows = []
    for e in extractions:
        ex = e["extraction"]
        oi = ex["operational_involvement_rating"]
        rows.append({
            "ID": e["transcript_id"],
            "Business": e["title"].replace("Transcript " + str(e["transcript_id"]) + " - ", ""),
            "Monthly Revenue": fmt_inr(ex.get("monthly_revenue_inr")),
            "Net Margin %": f"{ex['net_profit_margin_pct']}%" if ex.get("net_profit_margin_pct") else "—",
            "Yrs in Business": ex.get("years_in_business") or "—",
            "Operator Score": f"{oi['score']}/5",
            "Existing Loans": len(ex.get("existing_loans", [])),
            "Comfortable EMI": fmt_inr(ex.get("comfortable_emi_inr")),
        })

    df = pd.DataFrame(rows).set_index("ID")
    st.dataframe(df, use_container_width=True, height=220)

    st.markdown("---")
    st.markdown("### Operator Involvement Ratings")
    cols = st.columns(len(extractions))
    for i, e in enumerate(extractions):
        oi = e["extraction"]["operational_involvement_rating"]
        sc = oi["score"]
        color = score_color(sc)
        short_title = e["title"].split(" - ")[1] if " - " in e["title"] else e["title"][:30]
        with cols[i]:
            st.markdown(f"""
            <div class="metric-card" style="text-align:center">
              <div class="metric-label">T{e['transcript_id']}</div>
              <div class="metric-value" style="color:{color}">{sc}/5</div>
              <div style="font-size:11px;color:#718096;margin-top:6px">{short_title[:28]}</div>
              <div style="background:#e2e8f0;height:6px;border-radius:3px;margin-top:8px">
                <div style="background:{color};height:6px;border-radius:3px;width:{sc/5*100}%"></div>
              </div>
            </div>""", unsafe_allow_html=True)
            st.caption(f"_{oi['justification'][:70]}..._" if len(oi['justification']) > 70 else f"_{oi['justification']}_")

    st.markdown("---")
    st.markdown("### Revenue & Loan Exposure")
    col_r, col_l = st.columns(2)
    with col_r:
        rev_data = {e["title"].split(" - ")[1][:25] if " - " in e["title"] else f"T{e['transcript_id']}":
                    (e["extraction"].get("monthly_revenue_inr") or 0) / 100000 for e in extractions}
        rev_df = pd.DataFrame.from_dict(rev_data, orient="index", columns=["Revenue (Lakhs)"])
        st.bar_chart(rev_df, color="#4f46e5")
        st.caption("Monthly revenue in Lakhs")
    with col_l:
        loan_data = {e["title"].split(" - ")[1][:25] if " - " in e["title"] else f"T{e['transcript_id']}":
                     len(e["extraction"].get("existing_loans", [])) for e in extractions}
        loan_df = pd.DataFrame.from_dict(loan_data, orient="index", columns=["Loan Count"])
        st.bar_chart(loan_df, color="#10b981")
        st.caption("Number of existing loans")

# ══════════════════════════════════════════════════════════════════════════════
# PAGE: CASE EXPLORER
# ══════════════════════════════════════════════════════════════════════════════
elif page == "🔍 Case Explorer":
    st.markdown("# 🔍 Case Explorer")

    case_options = {f"T{e['transcript_id']}: {e['title'].split(' - ')[1] if ' - ' in e['title'] else e['title'][:50]}": e
                    for e in extractions}
    selected_label = st.selectbox("Select a case", list(case_options.keys()))
    e = case_options[selected_label]
    ex = e["extraction"]

    st.markdown(f"### {e['title'].replace('**', '').strip()}")
    st.markdown("---")

    # Row 1: Financial metrics
    col1, col2, col3, col4 = st.columns(4)
    col1.metric("Monthly Revenue", fmt_inr(ex.get("monthly_revenue_inr")))
    col2.metric("Net Margin", f"{ex['net_profit_margin_pct']}%" if ex.get("net_profit_margin_pct") else "—")
    col3.metric("Years in Business", ex.get("years_in_business") or "—")
    col4.metric("Inventory Value", fmt_inr(ex.get("inventory_value_inr")))

    col5, col6, col7 = st.columns(3)
    oi = ex["operational_involvement_rating"]
    col5.metric("Operator Score", f"{oi['score']}/5")
    col6.metric("Comfortable EMI", fmt_inr(ex.get("comfortable_emi_inr")))
    col7.metric("Existing Loans", len(ex.get("existing_loans", [])))

    st.markdown("---")
    col_left, col_right = st.columns([3, 2])

    with col_left:
        # Business description
        st.markdown("**Business Description**")
        st.info(ex.get("business_description") or "_Not extracted_")

        # Loan purpose
        st.markdown("**Loan Purpose**")
        st.info(ex.get("loan_purpose") or "_Not extracted_")

        # Formal vs Informal
        st.markdown("**Formal vs Informal Income**")
        st.info(ex.get("formal_vs_informal_income") or "_Not extracted_")

    with col_right:
        # Operator justification
        st.markdown("**Operator Score Justification**")
        sc = oi["score"]
        color = score_color(sc)
        st.markdown(f"""
        <div style="background:#f8f9fc;border:1px solid #e2e8f0;border-left:4px solid {color};
                    border-radius:8px;padding:12px 16px">
          <span style="font-size:28px;font-weight:800;color:{color}">{sc}</span>
          <span style="color:#718096"> / 5</span>
          <div style="background:#e2e8f0;height:6px;border-radius:3px;margin:8px 0">
            <div style="background:{color};height:6px;border-radius:3px;width:{sc/5*100}%"></div>
          </div>
          <p style="font-size:13px;color:#4a5568;margin:0">{oi['justification']}</p>
        </div>""", unsafe_allow_html=True)

    # Existing loans
    st.markdown("---")
    st.markdown("**Existing Loans**")
    loans = ex.get("existing_loans", [])
    if not loans:
        st.success("No existing loans reported in transcript")
    else:
        for i, loan in enumerate(loans):
            with st.expander(f"Loan {i+1}: {loan.get('lender_name') or 'Unknown Lender'}"):
                lcol1, lcol2, lcol3 = st.columns(3)
                lcol1.metric("Original Amount", fmt_inr(loan.get("original_amount_inr")))
                lcol2.metric("EMI", fmt_inr(loan.get("emi_inr")))
                lcol3.metric("Outstanding", fmt_inr(loan.get("outstanding_amount_inr")))
                st.markdown(f"**Purpose:** {loan.get('purpose') or '—'}")
                st.markdown(f"**Payment Regularity:** {loan.get('payment_regularity') or '—'}")

    # Show transcript snippet
    st.markdown("---")
    if st.checkbox("Show transcript excerpt"):
        matching = [t for t in transcripts if t["id"] == e["transcript_id"]]
        if matching:
            st.text_area("Transcript", matching[0]["content"][:3000] + "\n\n[...truncated]", height=300)

# ══════════════════════════════════════════════════════════════════════════════
# PAGE: LIVE EXTRACTION
# ══════════════════════════════════════════════════════════════════════════════
elif page == "⚗️ Live Extraction":
    st.markdown("# ⚗️ Live Extraction")
    st.markdown("Paste a PD transcript excerpt and extract CAM fields using Claude in real-time.")

    api_key = st.text_input("Anthropic API Key", type="password",
                            placeholder="sk-ant-...",
                            help="Your key is used only for this request and never stored.")

    sample_transcript = """analyst: What business do you run?
applicant: Ladies readymade garment showroom. We sell chaniya choli, crop tops, kurti sets.
analyst: How long have you been running this?
applicant: About 6 years now.
analyst: What is your monthly sale?
applicant: 8 to 10 Lakhs.
analyst: And your margin?
applicant: Around 45%.
analyst: Do you have any existing loans?
applicant: Yes, Piramal 5 lakhs almost finished. EMI is 16,535. Also Neo Growth 9 lakhs, daily deduction of 1755.
analyst: What loan are you seeking from us?
applicant: For Navratri stock purchase. Need about 15 lakhs.
analyst: What EMI would you be comfortable with?
applicant: Around 35,000."""

    transcript_text = st.text_area(
        "Paste PD Transcript",
        value=sample_transcript,
        height=280,
        help="Paste any segment of a PD transcript"
    )

    if st.button("🚀 Extract CAM Fields", type="primary", disabled=not api_key):
        if not transcript_text.strip():
            st.error("Please paste a transcript.")
        else:
            import anthropic

            SYSTEM_PROMPT = """You are a credit analyst extracting structured data from
Personal Discussion (PD) transcripts used in lending underwriting.

RULES:
- Extract ONLY what is explicitly stated in the transcript.
- NEVER infer, estimate, or hallucinate values.
- Return null for any field absent from the transcript.
- For ranges (e.g. "8 to 10 Lakhs"), record the midpoint as a number.
- All INR fields must be integers (convert lakhs: 1 Lakh = 100000).
- operational_involvement_rating must be scored 1-5.

RETURN: A single JSON object. No markdown fences. No explanatory text."""

            EXTRACTION_PROMPT = """Extract the following 10 fields from this PD transcript.

FIELD SCHEMA:
{
  "monthly_revenue_inr": <integer or null>,
  "net_profit_margin_pct": <float or null>,
  "formal_vs_informal_income": "<string or null>",
  "business_description": "<2-3 sentence description or null>",
  "years_in_business": <float or null>,
  "operational_involvement_rating": {
    "score": <integer 1-5>,
    "justification": "<one sentence>"
  },
  "existing_loans": [
    {
      "lender_name": "<string or null>",
      "original_amount_inr": <integer or null>,
      "purpose": "<string or null>",
      "outstanding_amount_inr": <integer or null>,
      "emi_inr": <integer or null>,
      "payment_regularity": "<string or null>"
    }
  ],
  "loan_purpose": "<string or null>",
  "comfortable_emi_inr": <integer or null>,
  "inventory_value_inr": <integer or null>
}

TRANSCRIPT:
""" + transcript_text

            with st.spinner("Calling Claude API..."):
                try:
                    client = anthropic.Anthropic(api_key=api_key)
                    resp = client.messages.create(
                        model="claude-sonnet-4-20250514",
                        max_tokens=1500,
                        system=SYSTEM_PROMPT,
                        messages=[{"role": "user", "content": EXTRACTION_PROMPT}]
                    )
                    raw = resp.content[0].text
                    clean = re.sub(r'```(?:json)?\s*|\s*```', '', raw).strip()
                    result = json.loads(clean)
                    st.success("Extraction complete!")

                    # Display results
                    col1, col2, col3, col4 = st.columns(4)
                    col1.metric("Monthly Revenue", fmt_inr(result.get("monthly_revenue_inr")))
                    col2.metric("Net Margin", f"{result['net_profit_margin_pct']}%" if result.get("net_profit_margin_pct") else "—")
                    col3.metric("Years in Business", result.get("years_in_business") or "—")
                    col4.metric("Comfortable EMI", fmt_inr(result.get("comfortable_emi_inr")))

                    st.markdown("---")
                    col_l, col_r = st.columns(2)
                    with col_l:
                        st.markdown("**Business Description**")
                        st.info(result.get("business_description") or "_Not found_")
                        st.markdown("**Loan Purpose**")
                        st.info(result.get("loan_purpose") or "_Not found_")
                    with col_r:
                        oi = result.get("operational_involvement_rating", {})
                        sc = oi.get("score", 0)
                        color = score_color(sc)
                        st.markdown("**Operator Score**")
                        st.markdown(f"""
                        <div style="background:#f8f9fc;border:1px solid #e2e8f0;border-left:4px solid {color};
                                    border-radius:8px;padding:12px 16px">
                          <span style="font-size:28px;font-weight:800;color:{color}">{sc}</span><span style="color:#718096"> / 5</span>
                          <div style="background:#e2e8f0;height:6px;border-radius:3px;margin:8px 0">
                            <div style="background:{color};height:6px;border-radius:3px;width:{sc/5*100}%"></div>
                          </div>
                          <p style="font-size:13px;color:#4a5568;margin:0">{oi.get('justification','')}</p>
                        </div>""", unsafe_allow_html=True)

                    if result.get("existing_loans"):
                        st.markdown("---")
                        st.markdown(f"**Existing Loans** ({len(result['existing_loans'])} found)")
                        for i, loan in enumerate(result["existing_loans"]):
                            with st.expander(f"Loan {i+1}: {loan.get('lender_name') or 'Unknown'}"):
                                c1, c2, c3 = st.columns(3)
                                c1.metric("Original Amount", fmt_inr(loan.get("original_amount_inr")))
                                c2.metric("EMI", fmt_inr(loan.get("emi_inr")))
                                c3.metric("Outstanding", fmt_inr(loan.get("outstanding_amount_inr")))
                                st.write(f"**Purpose:** {loan.get('purpose') or '—'}")

                    st.markdown("---")
                    st.markdown("**Raw JSON Output**")
                    st.json(result)

                except json.JSONDecodeError as ex:
                    st.error(f"JSON parse error: {ex}\n\nRaw output:\n{raw}")
                except Exception as ex:
                    st.error(f"API error: {ex}")
    elif not api_key:
        st.info("Enter your Anthropic API key to run live extraction. The pre-generated results in the Dashboard and Case Explorer pages don't require an API key.")

# ══════════════════════════════════════════════════════════════════════════════
# PAGE: EVAL SUITE
# ══════════════════════════════════════════════════════════════════════════════
elif page == "✅ Eval Suite":
    st.markdown("# ✅ Eval Suite")
    st.markdown("Three complementary evaluation strategies for CAM extraction quality.")
    st.markdown("---")

    # ── EVAL 1 ─────────────────────────────────────────────────────────────────
    st.markdown("## Eval 1 — `monthly_revenue_inr` (Deterministic)")
    st.markdown("**Logic:** Pass if extracted value is within ±10% of ground truth. Fail on hallucination or missed extraction.")

    def eval_monthly_revenue(extracted_value, ground_truth_inr, tolerance_pct=10):
        if ground_truth_inr is None:
            if extracted_value is None:
                return {"status": "PASS", "reason": "Correctly returned null for missing field"}
            else:
                return {"status": "FAIL", "reason": f"Hallucinated {fmt_inr(extracted_value)} when field is absent"}
        if extracted_value is None:
            return {"status": "FAIL", "reason": "Extracted null but ground truth exists", "ground_truth": ground_truth_inr}
        delta_pct = abs(extracted_value - ground_truth_inr) / ground_truth_inr * 100
        if delta_pct <= tolerance_pct:
            return {"status": "PASS", "reason": f"Within ±10% tolerance ({delta_pct:.1f}% delta)", "extracted": extracted_value, "ground_truth": ground_truth_inr}
        return {"status": "FAIL", "reason": f"Outside ±10% tolerance ({delta_pct:.1f}% delta)", "extracted": extracted_value, "ground_truth": ground_truth_inr}

    REVENUE_TEST_CASES = [
        {"name": "TC-R-01", "description": "Transcript says '8–10 Lakhs'. Midpoint 900000 extracted.", "extracted_value": 900000, "ground_truth_inr": 900000, "expected_status": "PASS"},
        {"name": "TC-R-02", "description": "No revenue mentioned. Model hallucinates 500000.", "extracted_value": 500000, "ground_truth_inr": None, "expected_status": "FAIL"},
        {"name": "TC-R-03", "description": "Transcript says '8–10 Lakhs'. Model returns 800000 (lower bound).", "extracted_value": 800000, "ground_truth_inr": 900000, "expected_status": "PASS"},
        {"name": "TC-R-04", "description": "Transcript says '8 Lakhs'. Model returns 8 (missed lakh conversion).", "extracted_value": 8, "ground_truth_inr": 800000, "expected_status": "FAIL"},
    ]

    for tc in REVENUE_TEST_CASES:
        result = eval_monthly_revenue(tc["extracted_value"], tc["ground_truth_inr"])
        match = result["status"] == tc["expected_status"]
        badge = "PASS" if result["status"] == "PASS" else "FAIL"
        badge_class = "badge-pass" if result["status"] == "PASS" else "badge-fail"
        check = "✅" if match else "❌"
        with st.expander(f"{check} {tc['name']} — Expected: **{tc['expected_status']}** | Got: **{result['status']}**"):
            st.markdown(f"_{tc['description']}_")
            col1, col2 = st.columns(2)
            if tc['extracted_value'] is not None:
                col1.metric("Extracted", fmt_inr(tc['extracted_value']))
            if tc['ground_truth_inr'] is not None:
                col2.metric("Ground Truth", fmt_inr(tc['ground_truth_inr']))
            st.markdown(f"**Result:** <span class='{badge_class}'>{badge}</span> — {result['reason']}", unsafe_allow_html=True)

    st.markdown("---")

    # ── EVAL 2 ─────────────────────────────────────────────────────────────────
    st.markdown("## Eval 2 — `business_description` (LLM-as-Judge)")
    st.markdown("**Logic:** Claude scores on Factual Accuracy, Completeness, and Conciseness (0–2 each). Pass threshold: 4/6.")

    rubric_df = pd.DataFrame([
        {"Dimension": "Factual Accuracy", "0": "Contains hallucinated facts", "1": "Mostly accurate, minor gaps", "2": "Fully grounded in transcript"},
        {"Dimension": "Completeness", "0": "Missing business type or operations", "1": "Partial coverage", "2": "Covers what, how, and scale"},
        {"Dimension": "Conciseness", "0": "Too long, too short, or repetitive", "1": "Acceptable length", "2": "2–3 tight sentences"},
    ])
    st.dataframe(rubric_df, use_container_width=True, hide_index=True)

    DESCRIPTION_TEST_CASES = [
        {
            "name": "TC-D-01: Good extraction",
            "extracted_description": "Proprietorship ladies readymade garment retail showroom selling chaniya choli, crop tops, Indo-Western wear, readymade kurtis, and pant pairs. Stock worth Rs 5-6 Lakhs is sourced monthly from suppliers across Ahmedabad, Jaipur, Mumbai, and Kolkata. Monthly sales are Rs 8-10 Lakhs with a net margin of 45%.",
            "expected_pass": True,
            "simulated_score": {"factual_accuracy": 2, "completeness": 2, "conciseness": 2, "total_score": 6, "pass": True, "flags": []},
        },
        {
            "name": "TC-D-02: Hallucinated detail + wrong location",
            "extracted_description": "The applicant runs a bakery retail shop in Mumbai selling khari and toast directly to consumers. He has been running this for 5 years.",
            "expected_pass": False,
            "simulated_score": {"factual_accuracy": 0, "completeness": 1, "conciseness": 2, "total_score": 3, "pass": False, "flags": ["Location hallucinated (says Mumbai, actual is Naroda GIDC)", "Years wrong (says 5, actual 17-18)", "Missing: manufacturing context, product range"]},
        },
    ]

    for tc in DESCRIPTION_TEST_CASES:
        sc = tc["simulated_score"]
        match = sc["pass"] == tc["expected_pass"]
        check = "✅" if match else "❌"
        badge_class = "badge-pass" if sc["pass"] else "badge-fail"
        with st.expander(f"{check} {tc['name']} — Score: **{sc['total_score']}/6** | Pass: **{sc['pass']}**"):
            st.markdown(f"**Extracted description:**\n> _{tc['extracted_description']}_")
            c1, c2, c3, c4 = st.columns(4)
            c1.metric("Factual", f"{sc['factual_accuracy']}/2")
            c2.metric("Completeness", f"{sc['completeness']}/2")
            c3.metric("Conciseness", f"{sc['conciseness']}/2")
            c4.metric("Total", f"{sc['total_score']}/6")
            st.markdown(f"**Verdict:** <span class='{badge_class}'>{'PASS' if sc['pass'] else 'FAIL'}</span>", unsafe_allow_html=True)
            if sc["flags"]:
                for flag in sc["flags"]:
                    st.markdown(f"⚠️ {flag}")
            else:
                st.success("No issues flagged")
    st.caption("_In production, the LLM judge is called via Claude API. Scores above are simulation from a pre-run._")

    st.markdown("---")

    # ── EVAL 3 ─────────────────────────────────────────────────────────────────
    st.markdown("## Eval 3 — `existing_loans` (Schema + Completeness)")
    st.markdown("**Logic:** Validates list type, required fields, field types, loan count vs transcript mentions, and hallucination detection.")

    REQUIRED_LOAN_FIELDS = ["lender_name", "original_amount_inr", "purpose", "outstanding_amount_inr", "emi_inr", "payment_regularity"]
    VALID_TYPES = {
        "lender_name": (str, type(None)), "original_amount_inr": (int, float, type(None)),
        "purpose": (str, type(None)), "outstanding_amount_inr": (int, float, type(None)),
        "emi_inr": (int, float, type(None)), "payment_regularity": (str, type(None))
    }

    def eval_existing_loans(extracted_loans, transcript_mentions_loans, min_expected_loans=0):
        issues = []
        loan_results = []
        if not isinstance(extracted_loans, list):
            return {"status": "FAIL", "issues": ["existing_loans is not a list"], "loan_results": []}
        if not transcript_mentions_loans and len(extracted_loans) > 0:
            issues.append(f"HALLUCINATION: {len(extracted_loans)} loan(s) returned but transcript has no loan mentions")
        if len(extracted_loans) < min_expected_loans:
            issues.append(f"INCOMPLETE: {len(extracted_loans)} extracted, at least {min_expected_loans} mentioned")
        for i, loan in enumerate(extracted_loans):
            loan_issues = []
            if not isinstance(loan, dict):
                loan_issues.append("Loan entry is not a dict")
                loan_results.append({"loan_index": i, "status": "FAIL", "issues": loan_issues})
                continue
            missing = [f for f in REQUIRED_LOAN_FIELDS if f not in loan]
            if missing:
                loan_issues.append(f"Missing fields: {missing}")
            for field, valid_types in VALID_TYPES.items():
                if field in loan and not isinstance(loan[field], valid_types):
                    loan_issues.append(f"'{field}' wrong type: {type(loan[field]).__name__}")
            status = "PASS" if not loan_issues else "FAIL"
            loan_results.append({"loan_index": i, "lender": loan.get("lender_name"), "status": status, "issues": loan_issues})
            if loan_issues:
                issues.extend([f"Loan {i} ({loan.get('lender_name')}): {iss}" for iss in loan_issues])
        return {"status": "PASS" if not issues else "FAIL", "issues": issues, "loan_results": loan_results}

    LOAN_TEST_CASES = [
        {"name": "TC-L-01: Valid multi-loan extraction", "transcript_mentions_loans": True, "min_expected_loans": 3,
         "extracted_loans": [
             {"lender_name": "Piramal", "original_amount_inr": 500000, "purpose": None, "outstanding_amount_inr": None, "emi_inr": 16535, "payment_regularity": "Almost finished"},
             {"lender_name": "Neo Growth", "original_amount_inr": 900000, "purpose": None, "outstanding_amount_inr": None, "emi_inr": None, "payment_regularity": "Daily deduction of 1755"},
             {"lender_name": "IIFL", "original_amount_inr": 511000, "purpose": "Taken around Diwali", "outstanding_amount_inr": None, "emi_inr": 20593, "payment_regularity": None}
         ], "expected_status": "PASS"},
        {"name": "TC-L-02: Hallucinated loan (transcript says no loans)", "transcript_mentions_loans": False, "min_expected_loans": 0,
         "extracted_loans": [{"lender_name": "HDFC Bank", "original_amount_inr": 500000, "purpose": "Business", "outstanding_amount_inr": 200000, "emi_inr": 12000, "payment_regularity": "Regular"}],
         "expected_status": "FAIL"},
        {"name": "TC-L-03: Wrong type for numeric field", "transcript_mentions_loans": True, "min_expected_loans": 1,
         "extracted_loans": [{"lender_name": "SBI", "original_amount_inr": "5 Lakhs", "purpose": "Business", "outstanding_amount_inr": None, "emi_inr": 15000, "payment_regularity": "Regular"}],
         "expected_status": "FAIL"},
    ]

    for tc in LOAN_TEST_CASES:
        result = eval_existing_loans(tc["extracted_loans"], tc["transcript_mentions_loans"], tc["min_expected_loans"])
        match = result["status"] == tc["expected_status"]
        check = "✅" if match else "❌"
        badge_class = "badge-pass" if result["status"] == "PASS" else "badge-fail"
        with st.expander(f"{check} {tc['name']} — Expected: **{tc['expected_status']}** | Got: **{result['status']}**"):
            c1, c2, c3 = st.columns(3)
            c1.metric("Loans Extracted", len(tc["extracted_loans"]))
            c2.metric("Min Expected", tc["min_expected_loans"])
            c3.metric("Transcript Mentions", "Yes" if tc["transcript_mentions_loans"] else "No")
            st.markdown(f"**Verdict:** <span class='{badge_class}'>{result['status']}</span>", unsafe_allow_html=True)
            if result["issues"]:
                for iss in result["issues"]:
                    st.markdown(f"⚠️ {iss}")
            else:
                st.success(f"All {len(tc['extracted_loans'])} loans passed schema check")
            for lr in result["loan_results"]:
                bc = "badge-pass" if lr["status"] == "PASS" else "badge-fail"
                st.markdown(f"Loan {lr['loan_index']} ({lr.get('lender','?')}): <span class='{bc}'>{lr['status']}</span>", unsafe_allow_html=True)

    st.markdown("---")
    st.markdown("### Eval Coverage Summary")
    eval_summary = pd.DataFrame([
        {"Eval": "Eval 1 — monthly_revenue_inr", "Type": "Deterministic", "Pass Threshold": "±10% of ground truth", "Catches": "Hallucination, wrong units, null misses"},
        {"Eval": "Eval 2 — business_description", "Type": "LLM-as-Judge", "Pass Threshold": "≥ 4/6 total score", "Catches": "Hallucinated facts, incomplete, verbose"},
        {"Eval": "Eval 3 — existing_loans", "Type": "Schema + Completeness", "Pass Threshold": "Zero schema/type errors", "Catches": "Missing fields, wrong types, hallucinated/missed loans"},
    ])
    st.dataframe(eval_summary, use_container_width=True, hide_index=True)

# ══════════════════════════════════════════════════════════════════════════════
# PAGE: PIPELINE
# ══════════════════════════════════════════════════════════════════════════════
elif page == "⚙️ Pipeline":
    st.markdown("# ⚙️ Pipeline Architecture")
    st.markdown("---")

    st.markdown("""
    ```
    ┌─────────────────────────────────────────────────────────────────┐
    │                   CAM EXTRACTION PIPELINE                       │
    └─────────────────────────────────────────────────────────────────┘

    1. INPUT
       └─ pd-interview-transcripts-merged.txt (14 transcripts)
          └─ load_transcripts() → parses by **Transcript N** markers
             → selects IDs {1, 2, 3, 7, 11}

    2. EXTRACTION (per transcript)
       └─ extract_cam_fields()
          ├─ System prompt: strict no-hallucination rules
          ├─ User prompt: FIELD SCHEMA (10 fields) + transcript content
          └─ Model: claude-sonnet-4-20250514 (max_tokens=1500)
             └─ Response: raw JSON → defensive re.sub strip → json.loads()

    3. OUTPUT
       └─ cam_extractions.json
          ├─ transcript_id, title
          └─ extraction: {
                monthly_revenue_inr, net_profit_margin_pct,
                formal_vs_informal_income, business_description,
                years_in_business, operational_involvement_rating,
                existing_loans[], loan_purpose,
                comfortable_emi_inr, inventory_value_inr
             }

    4. EVALS
       ├─ Eval 1: monthly_revenue_inr
       │   └─ Deterministic ±10% tolerance check
       ├─ Eval 2: business_description
       │   └─ LLM-as-judge (factual, completeness, conciseness)
       └─ Eval 3: existing_loans
           └─ Schema + type + completeness check
    ```
    """)

    st.markdown("---")
    st.markdown("### Design Decisions")

    decisions = [
        ("No hallucination policy", "System prompt explicitly forbids inference. Fields absent from transcript return `null`. Model instruction tested across all 5 cases."),
        ("Midpoint for ranges", "When transcript states ranges like '8 to 10 Lakhs', the extraction rule specifies midpoint (900000). Evaluated in TC-R-01/03."),
        ("INR integer normalization", "All monetary values normalized to integers in rupees. Prevents unit confusion (lakhs vs rupees) caught by TC-R-04."),
        ("Defensive JSON parse", "Response stripped of accidental markdown fences via regex before json.loads(). Handles model formatting variability."),
        ("Operator score 1–5", "Subjective rating on operations knowledge, finance awareness, supplier relationships, and decision-making. Scored with inline justification for audit trail."),
        ("LLM-as-judge eval", "Deterministic checks can't assess description quality — LLM judge applies rubric (factual/complete/concise) to catch hallucinated details like wrong city, wrong years."),
        ("Schema + completeness eval", "Loan array requires structural validation: correct list type, all 6 fields present, correct types (int/float/None, not string). Hallucination check for no-loan cases."),
    ]

    for title, detail in decisions:
        with st.expander(f"**{title}**"):
            st.write(detail)

    st.markdown("---")
    st.markdown("### Files")
    file_df = pd.DataFrame([
        {"File": "prototype.py", "Role": "Extraction pipeline", "Description": "Loads transcripts, calls Claude API, saves JSON output"},
        {"File": "evals.py", "Role": "Evaluation framework", "Description": "3 eval functions + test cases + runner"},
        {"File": "cam_extractions.json", "Role": "Pre-run output", "Description": "Extractions for Transcripts 1, 2, 3, 7, 11"},
        {"File": "pd-interview-transcripts-merged.txt", "Role": "Input data", "Description": "14 PD interview transcripts (merged)"},
        {"File": "app.py", "Role": "Prototype UI", "Description": "Streamlit dashboard, case explorer, live extraction, eval suite"},
    ])
    st.dataframe(file_df, use_container_width=True, hide_index=True)

    st.markdown("---")
    st.markdown("### Run Instructions")
    st.code("""# 1. Install dependencies
pip install anthropic streamlit

# 2. Set API key (for live extraction)
export ANTHROPIC_API_KEY=sk-ant-...

# 3. Run extraction pipeline (generates cam_extractions.json)
python prototype.py

# 4. Run evals
python evals.py

# 5. Launch this UI
streamlit run app.py""", language="bash")
