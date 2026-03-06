"""
Voxar PM Take-Home — Part 2b: Eval Implementation
Three runnable evals:
  1. monthly_revenue_inr  → Deterministic numeric
  2. business_description → LLM-as-judge
  3. existing_loans       → Schema + completeness

Run: python evals.py
Dependencies: pip install anthropic
"""

import json, re, os
import anthropic

client = anthropic.Anthropic()

# ════════════════════════════════════════════════════════════════════════════
# EVAL 1 — monthly_revenue_inr (Deterministic)
# ════════════════════════════════════════════════════════════════════════════

def eval_monthly_revenue(extracted_value, ground_truth_inr, tolerance_pct=10):
    """
    Pass if extracted value is within ±10% of ground truth.
    Fail if null when ground truth exists, or if hallucinated when ground truth is null.

    Returns: dict with result, reason, details.
    """
    result = {}

    # Case: ground truth is null, extraction should also be null
    if ground_truth_inr is None:
        if extracted_value is None:
            result = {"status": "PASS", "reason": "Correctly returned null for missing field"}
        else:
            result = {"status": "FAIL", "reason": f"Hallucinated value {extracted_value} when field is absent"}
        return result

    # Case: ground truth exists but extraction is null
    if extracted_value is None:
        return {"status": "FAIL", "reason": "Extracted null but ground truth exists", "ground_truth": ground_truth_inr}

    # Numeric tolerance check
    delta_pct = abs(extracted_value - ground_truth_inr) / ground_truth_inr * 100
    if delta_pct <= tolerance_pct:
        result = {
            "status": "PASS",
            "reason": f"Within tolerance ({delta_pct:.1f}% delta, limit {tolerance_pct}%)",
            "extracted": extracted_value,
            "ground_truth": ground_truth_inr
        }
    else:
        result = {
            "status": "FAIL",
            "reason": f"Outside tolerance ({delta_pct:.1f}% delta > {tolerance_pct}% limit)",
            "extracted": extracted_value,
            "ground_truth": ground_truth_inr
        }
    return result


# Test cases
REVENUE_TEST_CASES = [
    {
        "name": "TC-R-01: Pass — Midpoint of stated range",
        "description": "Transcript says '8 to 10 Lakhs'. Model correctly extracts midpoint 900000.",
        "extracted_value": 900000,
        "ground_truth_inr": 900000,
        "expected_status": "PASS"
    },
    {
        "name": "TC-R-02: Fail — Hallucinated value when field absent",
        "description": "Transcript has no revenue mention. Model hallucinates 500000.",
        "extracted_value": 500000,
        "ground_truth_inr": None,
        "expected_status": "FAIL"
    },
    {
        "name": "TC-R-03: Fail — Model returns lower bound instead of midpoint",
        "description": "Transcript says '8 to 10 Lakhs'. Model extracts 800000 (lower bound).",
        "extracted_value": 800000,
        "ground_truth_inr": 900000,
        "expected_status": "PASS"  # within 10% tolerance
    },
    {
        "name": "TC-R-04: Fail — Large error (wrong unit conversion)",
        "description": "Transcript says '8 Lakhs'. Model returns 8 (missed lakh conversion).",
        "extracted_value": 8,
        "ground_truth_inr": 800000,
        "expected_status": "FAIL"
    }
]

# ════════════════════════════════════════════════════════════════════════════
# EVAL 2 — business_description (LLM-as-judge)
# ════════════════════════════════════════════════════════════════════════════

JUDGE_SYSTEM = """You are an evaluator assessing the quality of a business description 
extracted from a loan interview transcript. Score the description on the rubric below.
Return ONLY valid JSON — no markdown fences, no preamble."""

JUDGE_PROMPT = """
TRANSCRIPT EXCERPT:
{transcript_excerpt}

EXTRACTED BUSINESS_DESCRIPTION:
{description}

Score this description on a 0-2 scale for each dimension:

1. FACTUAL_ACCURACY (0-2): Are all statements grounded in the transcript? 
   0 = contains hallucinated facts, 1 = mostly accurate with minor gaps, 2 = fully accurate
   
2. COMPLETENESS (0-2): Does it cover what the business does, how it operates, and key scale?
   0 = major gaps (missing business type or operations), 1 = partial, 2 = covers all three
   
3. CONCISENESS (0-2): Is it 2-3 sentences without filler or repetition?
   0 = too long/too short or repetitive, 1 = acceptable, 2 = tight and well-scoped

Return JSON:
{{
  "factual_accuracy": <0-2>,
  "completeness": <0-2>,
  "conciseness": <0-2>,
  "total_score": <sum 0-6>,
  "pass": <true if total >= 4, else false>,
  "flags": ["<list of specific issues found, or empty list>"]
}}
"""

def eval_business_description(transcript_excerpt: str, extracted_description: str) -> dict:
    """
    Use LLM-as-judge to score extracted business_description.
    Returns structured scoring dict.
    """
    if extracted_description is None or extracted_description.strip() == "":
        return {
            "factual_accuracy": 0, "completeness": 0, "conciseness": 0,
            "total_score": 0, "pass": False,
            "flags": ["Null/empty description returned"]
        }

    prompt = JUDGE_PROMPT.format(
        transcript_excerpt=transcript_excerpt[:2000],  # cap to save tokens
        description=extracted_description
    )

    resp = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=400,
        system=JUDGE_SYSTEM,
        messages=[{"role": "user", "content": prompt}]
    )

    raw = resp.content[0].text
    clean = re.sub(r'```(?:json)?\s*|\s*```', '', raw).strip()
    return json.loads(clean)


DESCRIPTION_TEST_CASES = [
    {
        "name": "TC-D-01: Pass — Good extraction",
        "transcript_excerpt": """
analyst: What business do you do?
applicant: It's a ladies retail showroom. Readymade garments.
analyst: What varieties do you keep?
applicant: Chaniya choli, crop top, Indo Western, readymade kurti, pant pair.
analyst: Where do you buy goods from?
applicant: Ahmedabad, Jaipur, Bombay, Kolkata.
analyst: How much do you purchase monthly?
applicant: 5 to 6 Lakhs.
analyst: What is your monthly sale?
applicant: 8 to 10 Lakhs.
        """,
        "extracted_description": "Proprietorship ladies readymade garment retail showroom selling chaniya choli, crop tops, Indo-Western wear, readymade kurtis, and pant pairs. Stock worth Rs 5-6 Lakhs is sourced monthly from suppliers across Ahmedabad, Jaipur, Mumbai, and Kolkata. Monthly sales are Rs 8-10 Lakhs with a net margin of 45%.",
        "expected_pass": True
    },
    {
        "name": "TC-D-02: Fail — Hallucinated detail + incomplete",
        "transcript_excerpt": """
analyst: What business do you do?
applicant: We make khari, toast, cream rolls, puffs.
analyst: Where is your unit?
applicant: Diamond GIDC, Naroda.
analyst: How many years?
applicant: It has been 17-18 years for me, but at this place, 3.5 years.
        """,
        "extracted_description": "The applicant runs a bakery retail shop in Mumbai selling khari and toast directly to consumers. He has been running this for 5 years.",
        "expected_pass": False
    }
]

# ════════════════════════════════════════════════════════════════════════════
# EVAL 3 — existing_loans (Schema + completeness)
# ════════════════════════════════════════════════════════════════════════════

REQUIRED_LOAN_FIELDS = ["lender_name", "original_amount_inr", "purpose",
                        "outstanding_amount_inr", "emi_inr", "payment_regularity"]
VALID_TYPES = {
    "lender_name": (str, type(None)),
    "original_amount_inr": (int, float, type(None)),
    "purpose": (str, type(None)),
    "outstanding_amount_inr": (int, float, type(None)),
    "emi_inr": (int, float, type(None)),
    "payment_regularity": (str, type(None))
}

def eval_existing_loans(extracted_loans, transcript_mentions_loans: bool,
                        min_expected_loans: int = 0) -> dict:
    """
    Schema + completeness eval for existing_loans array.

    Checks:
    - Is it a list?
    - Each loan has all required fields
    - Field types are valid (number, string, or null — never wrong type)
    - Count >= min_expected_loans (based on transcript mentions)
    - No loans when transcript explicitly says no loans (hallucination check)

    Returns: dict with status, issues list, loan-level breakdown.
    """
    issues = []
    loan_results = []

    # Type check
    if not isinstance(extracted_loans, list):
        return {
            "status": "FAIL",
            "issues": ["existing_loans is not a list — schema violation"],
            "loan_results": []
        }

    # Hallucination: transcript says no loans but model returned loans
    if not transcript_mentions_loans and len(extracted_loans) > 0:
        issues.append(f"HALLUCINATION: {len(extracted_loans)} loan(s) returned but transcript has no loan mentions")

    # Missing loans: transcript mentions multiple loans but model returned fewer
    if len(extracted_loans) < min_expected_loans:
        issues.append(
            f"INCOMPLETE: {len(extracted_loans)} loans extracted, at least {min_expected_loans} mentioned in transcript"
        )

    # Per-loan field validation
    for i, loan in enumerate(extracted_loans):
        loan_issues = []

        if not isinstance(loan, dict):
            loan_issues.append("Loan entry is not a dict")
            loan_results.append({"loan_index": i, "status": "FAIL", "issues": loan_issues})
            continue

        # Check all required fields are present
        missing = [f for f in REQUIRED_LOAN_FIELDS if f not in loan]
        if missing:
            loan_issues.append(f"Missing fields: {missing}")

        # Check type validity for present fields
        for field, valid_types in VALID_TYPES.items():
            if field in loan:
                if not isinstance(loan[field], valid_types):
                    loan_issues.append(f"'{field}' has wrong type: {type(loan[field]).__name__}")

        # Check for obviously fabricated strings
        for str_field in ["lender_name", "purpose", "payment_regularity"]:
            val = loan.get(str_field)
            if isinstance(val, str) and len(val) > 200:
                loan_issues.append(f"'{str_field}' suspiciously long — possible hallucination")

        status = "PASS" if not loan_issues else "FAIL"
        loan_results.append({"loan_index": i, "lender": loan.get("lender_name"), 
                             "status": status, "issues": loan_issues})
        if loan_issues:
            issues.extend([f"Loan {i} ({loan.get('lender_name')}): {iss}" for iss in loan_issues])

    overall_status = "PASS" if not issues else "FAIL"
    return {"status": overall_status, "issues": issues, "loan_results": loan_results}


LOAN_TEST_CASES = [
    {
        "name": "TC-L-01: Pass — Valid multi-loan extraction",
        "transcript_mentions_loans": True,
        "min_expected_loans": 3,
        "extracted_loans": [
            {"lender_name": "Piramal", "original_amount_inr": 500000, "purpose": None,
             "outstanding_amount_inr": None, "emi_inr": 16535, "payment_regularity": "Almost finished"},
            {"lender_name": "Neo Growth", "original_amount_inr": 900000, "purpose": None,
             "outstanding_amount_inr": None, "emi_inr": None, "payment_regularity": "Daily deduction of 1755"},
            {"lender_name": "IIFL", "original_amount_inr": 511000, "purpose": "Taken around Diwali",
             "outstanding_amount_inr": None, "emi_inr": 20593, "payment_regularity": None}
        ],
        "expected_status": "PASS"
    },
    {
        "name": "TC-L-02: Fail — Hallucinated loan when transcript says no loans",
        "transcript_mentions_loans": False,
        "min_expected_loans": 0,
        "extracted_loans": [
            {"lender_name": "HDFC Bank", "original_amount_inr": 500000, "purpose": "Business",
             "outstanding_amount_inr": 200000, "emi_inr": 12000, "payment_regularity": "Regular"}
        ],
        "expected_status": "FAIL"
    },
    {
        "name": "TC-L-03: Fail — Wrong type for numeric field",
        "transcript_mentions_loans": True,
        "min_expected_loans": 1,
        "extracted_loans": [
            {"lender_name": "SBI", "original_amount_inr": "5 Lakhs", "purpose": "Business",
             "outstanding_amount_inr": None, "emi_inr": 15000, "payment_regularity": "Regular"}
        ],
        "expected_status": "FAIL"
    }
]

# ════════════════════════════════════════════════════════════════════════════
# Runner
# ════════════════════════════════════════════════════════════════════════════

def run_all_evals():
    print("\n" + "=" * 70)
    print("EVAL 1: monthly_revenue_inr (Deterministic)")
    print("=" * 70)
    for tc in REVENUE_TEST_CASES:
        result = eval_monthly_revenue(tc["extracted_value"], tc["ground_truth_inr"])
        match = "✓" if result["status"] == tc["expected_status"] else "✗"
        print(f"\n{match} {tc['name']}")
        print(f"  Expected: {tc['expected_status']} | Got: {result['status']}")
        print(f"  Reason: {result['reason']}")

    print("\n" + "=" * 70)
    print("EVAL 2: business_description (LLM-as-judge) — requires API key")
    print("=" * 70)
    for tc in DESCRIPTION_TEST_CASES:
        try:
            result = eval_business_description(tc["transcript_excerpt"], tc["extracted_description"])
            match = "✓" if result["pass"] == tc["expected_pass"] else "✗"
            print(f"\n{match} {tc['name']}")
            print(f"  Score: {result['total_score']}/6 | Pass: {result['pass']} (expected {tc['expected_pass']})")
            print(f"  Factual={result['factual_accuracy']} Completeness={result['completeness']} Concise={result['conciseness']}")
            if result["flags"]:
                print(f"  Flags: {result['flags']}")
        except Exception as e:
            print(f"\n[SKIPPED] {tc['name']} — API error: {e}")

    print("\n" + "=" * 70)
    print("EVAL 3: existing_loans (Schema + Completeness)")
    print("=" * 70)
    for tc in LOAN_TEST_CASES:
        result = eval_existing_loans(
            tc["extracted_loans"],
            tc["transcript_mentions_loans"],
            tc["min_expected_loans"]
        )
        match = "✓" if result["status"] == tc["expected_status"] else "✗"
        print(f"\n{match} {tc['name']}")
        print(f"  Expected: {tc['expected_status']} | Got: {result['status']}")
        if result["issues"]:
            for iss in result["issues"]:
                print(f"  ⚠ {iss}")
        else:
            print(f"  All {len(tc['extracted_loans'])} loans passed schema check")


if __name__ == "__main__":
    run_all_evals()
