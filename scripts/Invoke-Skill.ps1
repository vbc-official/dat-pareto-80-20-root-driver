<#
.SYNOPSIS
PowerShell runner for standalone skill repository dat-pareto-80-20-root-driver.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/dat-pareto-80-20-root-driver'
)

$ErrorActionPreference = 'Stop'
$SkillId = '222'
$SkillSlug = 'dat-pareto-80-20-root-driver'
$RepoUrl = 'https://github.com/vbc-official/dat-pareto-80-20-root-driver.git'

$RequiredInputs = @(
    @{ Field = 'Entity & Metric Table'; Detail = 'Dimension ID (SKU, customer, defect_type) and numeric impact metric (revenue, margin, tickets).' },
    @{ Field = 'Time Period'; Detail = 'Consistent evaluation window (e.g., trailing 12 months).' },
    @{ Field = 'ABC Tiers (Optional)'; Detail = 'Cumulative thresholds (e.g., Class A = top 80%, Class B = next 15%, Class C = bottom 5%).' },
    @{ Field = 'Secondary Metric'; Detail = 'Cost, margin %, or effort to avoid optimizing pure volume at the expense of profit.' }
)
$Checklist = @(
    'Ranked Pareto table with Entity, Value, Secondary Metric, Share %, Cumulative %, and ABC Class.',
    'Concentration summary (Class A/B/C counts, % of entities, % of impact, Top-1/Top-5 risk).',
    'List of negative-margin or high-overhead tail items.',
    'Prioritized operational recommendations by ABC tier.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Pareto (80/20) Concentration Analysis to Isolate Core Revenue Drivers'
            Category = 'Data Analytics & Spreadsheets'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
