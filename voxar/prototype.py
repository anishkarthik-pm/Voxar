"""
Voxar PM Take-Home — Part 1: PD Transcript → Structured CAM Data
Prototype extraction pipeline using Anthropic Claude API

Usage:
    pip install anthropic
    export ANTHROPIC_API_KEY=your_key
    python prototype.py

Author: Anish | Date: 2026-03-06
"""

import json, re, os
import anthropic

client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from env

# ── Prompt ────────────────────────────────────────────────────────────────────
SYSTEM_PROMPT = """You are a credit analyst extracting structured data from
Personal Discussion (PD) transcripts used in lending underwriting.

RULES:
- Extract ONLY what is explicitly stated in the transcript.
- NEVER infer, estimate, or hallucinate values.
- Return null for any field absent from the transcript.
- For ranges (e.g. "8 to 10 Lakhs"), record the midpoint as a number.
- All INR fields must be integers (convert lakhs: 1 Lakh = 100000).
- operational_involvement_rating must be scored 1-5 based on how well the
  applicant demonstrates knowledge of: operations, finance, suppliers,
  and decision-making. 1 = minimal knowledge, 5 = expert operator.

RETURN: A single JSON object. No markdown fences. No explanatory text."""

EXTRACTION_PROMPT = """Extract the following 10 fields from this PD transcript.

FIELD SCHEMA:
{
  "monthly_revenue_inr": <integer or null>,
  "net_profit_margin_pct": <float or null>,
  "formal_vs_informal_income": "<string: describe split, include any % stated, or null>",
  "business_description": "<2-3 sentence description of business nature or null>",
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
{transcript}
"""

# ── Transcript loader ─────────────────────────────────────────────────────────
def load_transcripts(filepath: str) -> list[dict]:
    with open(filepath, "r") as f:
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

# ── Extraction ────────────────────────────────────────────────────────────────
def extract_cam_fields(transcript_content: str) -> dict:
    prompt = EXTRACTION_PROMPT.format(transcript=transcript_content)

    resp = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1500,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}]
    )

    raw = resp.content[0].text
    # Defensive JSON parse — strip accidental fences
    clean = re.sub(r'```(?:json)?\s*|\s*```', '', raw).strip()
    return json.loads(clean)

# ── Main ──────────────────────────────────────────────────────────────────────
def main():
    TRANSCRIPT_FILE = "pd-interview-transcripts-merged.txt"
    # Run on transcripts 1, 2, 3, 7, 11 (diverse industries + geographies)
    TARGET_IDS = {1, 2, 3, 7, 11}

    transcripts = load_transcripts(TRANSCRIPT_FILE)
    selected = [t for t in transcripts if t["id"] in TARGET_IDS]

    results = []
    for t in selected:
        print(f"Processing: {t['title'][:65]}...")
        try:
            extraction = extract_cam_fields(t["content"])
        except json.JSONDecodeError as e:
            extraction = {"error": f"JSON parse failed: {e}"}
        except Exception as e:
            extraction = {"error": str(e)}

        results.append({
            "transcript_id": t["id"],
            "title": t["title"].replace("**", "").strip(),
            "extraction": extraction
        })
        print(f"  Done. monthly_revenue={extraction.get('monthly_revenue_inr')}")

    out_path = "cam_extractions.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    print(f"\nSaved {len(results)} extractions → {out_path}")

if __name__ == "__main__":
    main()
