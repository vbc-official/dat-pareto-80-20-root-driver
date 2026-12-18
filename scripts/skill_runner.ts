import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
