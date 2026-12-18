#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="222"
SKILL_SLUG="dat-pareto-80-20-root-driver"
REPO_URL="https://github.com/vbc-official/dat-pareto-80-20-root-driver.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Entity & Metric Table" "Dimension ID (SKU, customer, defect_type) and numeric impact metric (revenue, margin, tickets)."
  printf '  - %s: %s\n' "Time Period" "Consistent evaluation window (e.g., trailing 12 months)."
  printf '  - %s: %s\n' "ABC Tiers (Optional)" "Cumulative thresholds (e.g., Class A = top 80%, Class B = next 15%, Class C = bottom 5%)."
  printf '  - %s: %s\n' "Secondary Metric" "Cost, margin %, or effort to avoid optimizing pure volume at the expense of profit."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Ranked Pareto table with Entity, Value, Secondary Metric, Share %, Cumulative %, and ABC Class."
  printf '%s\n' "2. [ ] Concentration summary (Class A/B/C counts, % of entities, % of impact, Top-1/Top-5 risk)."
  printf '%s\n' "3. [ ] List of negative-margin or high-overhead tail items."
  printf '%s\n' "4. [ ] Prioritized operational recommendations by ABC tier."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
