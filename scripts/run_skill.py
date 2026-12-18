#!/usr/bin/env python3
"""Python runner and input validator for dat-pareto-80-20-root-driver."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "222",
  "slug": "dat-pareto-80-20-root-driver",
  "title": "Pareto (80/20) Concentration Analysis to Isolate Core Revenue Drivers",
  "description": "Performs Pareto (80/20) concentration analysis across SKUs, customers, regions, or support ticket categories to isolate the vital few drivers generating the majority of revenue, cost, or defects.",
  "category": "Data Analytics & Spreadsheets",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Entity & Metric Table",
      "detail": "Dimension ID (SKU, customer, defect_type) and numeric impact metric (revenue, margin, tickets)."
    },
    {
      "field": "Time Period",
      "detail": "Consistent evaluation window (e.g., trailing 12 months)."
    },
    {
      "field": "ABC Tiers (Optional)",
      "detail": "Cumulative thresholds (e.g., Class A = top 80%, Class B = next 15%, Class C = bottom 5%)."
    },
    {
      "field": "Secondary Metric",
      "detail": "Cost, margin %, or effort to avoid optimizing pure volume at the expense of profit."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Aggregate and Clean Entity Totals",
      "actions": [
        "Aggregate the primary metric and secondary metric (e.g., Gross Margin) per entity over the exact evaluation window.",
        "Separate negative-value entities (e.g., loss-making SKUs or net-refunded accounts) before computing positive cumulative shares."
      ]
    },
    {
      "stepTitle": "Sort and Compute Cumulative Shares",
      "actions": [
        "Sort entities strictly descending by the primary metric and assign rank 1..N.",
        "Compute entity_share = value / total_positive_value and cumulative_share = SUM(value up to rank k) / total_positive_value."
      ]
    },
    {
      "stepTitle": "Classify into A/B/C Concentration Tiers",
      "actions": [
        "Tag Class A (cumulative_share <= 80%), Class B (80% < cumulative_share <= 95%), and Class C (> 95%).",
        "Calculate what % of entities fall into Class A (e.g., '14% of SKUs drive 80% of margin')."
      ]
    },
    {
      "stepTitle": "Assess Concentration Risk and Long-Tail Drag",
      "actions": [
        "Report Top-1, Top-3, and Top-10 entity share to flag single-customer or single-SKU dependency risk.",
        "Quantify the operational overhead or negative margin of the bottom Class C tail."
      ]
    },
    {
      "stepTitle": "Formulate Action Recommendations",
      "actions": [
        "Recommend protection/investment for Class A, automation/pricing review for Class B, and pruning/consolidation for Class C.",
        "Summarize findings in a clean Pareto table."
      ]
    }
  ],
  "rules": [
    "Cumulative Share(k) = SUM_{i=1..k}(metric_i) / SUM_{i=1..N}(metric_i).",
    "Pareto Ratio Summary: X% of entities account for Y% of impact.",
    "Margin Check: flag any Class-A Revenue SKU whose Gross Margin % is below company median."
  ],
  "pitfalls": [
    "Including negative-margin SKUs inside cumulative % sums, causing cumulative share to exceed 100% and then drop back down.",
    "Ranking by gross revenue only and investing in high-volume SKUs that actually lose money after shipping/returns.",
    "Ignoring single-entity concentration risk when Top-1 customer alone is >25% of revenue."
  ],
  "checklist": [
    "Ranked Pareto table with Entity, Value, Secondary Metric, Share %, Cumulative %, and ABC Class.",
    "Concentration summary (Class A/B/C counts, % of entities, % of impact, Top-1/Top-5 risk).",
    "List of negative-margin or high-overhead tail items.",
    "Prioritized operational recommendations by ABC tier."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
