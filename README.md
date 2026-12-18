# Pareto (80/20) Concentration Analysis to Isolate Core Revenue Drivers (Phân tích tập trung Pareto (80/20) tìm động lực doanh thu cốt lõi)

> **Category / Danh mục:** Data Analytics & Spreadsheets | **Repository:** `vbc-official/dat-pareto-80-20-root-driver` | **License:** MIT

- **EN:** Performs Pareto (80/20) concentration analysis across SKUs, customers, regions, or support ticket categories to isolate the vital few drivers generating the majority of revenue, cost, or defects.
- **VI:** **Phân tích tập trung Pareto (80/20) tìm động lực doanh thu cốt lõi** - Thực hiện phân tích Pareto 80/20 trên SKU, khách hàng, khu vực hoặc nhóm ticket hỗ trợ để cô lập nhóm yếu tố trọng yếu tạo ra phần lớn doanh thu, chi phí hoặc lỗi vận hành.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Pareto (80/20) Concentration Analysis to Isolate Core Revenue Drivers** (**Phân tích tập trung Pareto (80/20) tìm động lực doanh thu cốt lõi**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Identifying which 20% of SKUs or customers generate 80% of revenue or gross margin.
- Prioritizing bug fixes or customer support root causes by ticket volume and resolution hours.
- Evaluating concentration risk (e.g., whether 50% of revenue depends on just 3 enterprise accounts).

**Sample Prompts (EN / VI):**
- *"Use `dat-pareto-80-20-root-driver` to execute Pareto (80/20) Concentration Analysis to Isolate Core Revenue Drivers for my current project."*
- *"Áp dụng skill `dat-pareto-80-20-root-driver` (Phân tích tập trung Pareto (80/20) tìm động lực doanh thu cốt lõi) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Pareto (80/20) Concentration Analysis to Isolate Core Revenue Drivers."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Rank items by net contribution (Gross Margin or Net Volume) in addition to Gross Revenue so high-revenue/negative-margin items are exposed.
- Compute cumulative share % cleanly after sorting strictly descending, handling negative-margin tails explicitly.
- Combine Pareto share with concentration risk checks (Top-1, Top-5, Top-10% share).

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Entity & Metric Table** | Dimension ID (SKU, customer, defect_type) and numeric impact metric (revenue, margin, tickets). |
| **Time Period** | Consistent evaluation window (e.g., trailing 12 months). |
| **ABC Tiers (Optional)** | Cumulative thresholds (e.g., Class A = top 80%, Class B = next 15%, Class C = bottom 5%). |
| **Secondary Metric** | Cost, margin %, or effort to avoid optimizing pure volume at the expense of profit. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Entity & Metric Table": "<Dimension ID (SKU, customer, defect_type) and nu>",
  "Time Period": "<Consistent evaluation window (e.g., trailing 12 >",
  "ABC Tiers (Optional)": "<Cumulative thresholds (e.g., Class A = top 80%, >",
  "Secondary Metric": "<Cost, margin %, or effort to avoid optimizing pu>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Aggregate and Clean Entity Totals
  - Aggregate the primary metric and secondary metric (e.g., Gross Margin) per entity over the exact evaluation window.
  - Separate negative-value entities (e.g., loss-making SKUs or net-refunded accounts) before computing positive cumulative shares.

### Step 2: Sort and Compute Cumulative Shares
  - Sort entities strictly descending by the primary metric and assign rank 1..N.
  - Compute entity_share = value / total_positive_value and cumulative_share = SUM(value up to rank k) / total_positive_value.

### Step 3: Classify into A/B/C Concentration Tiers
  - Tag Class A (cumulative_share <= 80%), Class B (80% < cumulative_share <= 95%), and Class C (> 95%).
  - Calculate what % of entities fall into Class A (e.g., '14% of SKUs drive 80% of margin').

### Step 4: Assess Concentration Risk and Long-Tail Drag
  - Report Top-1, Top-3, and Top-10 entity share to flag single-customer or single-SKU dependency risk.
  - Quantify the operational overhead or negative margin of the bottom Class C tail.

### Step 5: Formulate Action Recommendations
  - Recommend protection/investment for Class A, automation/pricing review for Class B, and pruning/consolidation for Class C.
  - Summarize findings in a clean Pareto table.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Cumulative Share(k) = SUM_{i=1..k}(metric_i) / SUM_{i=1..N}(metric_i).
- Pareto Ratio Summary: X% of entities account for Y% of impact.
- Margin Check: flag any Class-A Revenue SKU whose Gross Margin % is below company median.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Including negative-margin SKUs inside cumulative % sums, causing cumulative share to exceed 100% and then drop back down.
- [!] Ranking by gross revenue only and investing in high-volume SKUs that actually lose money after shipping/returns.
- [!] Ignoring single-entity concentration risk when Top-1 customer alone is >25% of revenue.

### Verification Checklist
- [ ] Ranked Pareto table with Entity, Value, Secondary Metric, Share %, Cumulative %, and ABC Class.
- [ ] Concentration summary (Class A/B/C counts, % of entities, % of impact, Top-1/Top-5 risk).
- [ ] List of negative-margin or high-overhead tail items.
- [ ] Prioritized operational recommendations by ABC tier.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/dat-pareto-80-20-root-driver.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\dat-pareto-80-20-root-driver` (Windows) or `~/.gemini/config/plugins/dat-pareto-80-20-root-driver` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/dat-pareto-80-20-root-driver/` into `.agents/skills/dat-pareto-80-20-root-driver` or `.claude/skills/dat-pareto-80-20-root-driver`.

### Repository Layout / Cấu trúc tệp
```text
dat-pareto-80-20-root-driver/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/dat-pareto-80-20-root-driver/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
