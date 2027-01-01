# LinkedIn plan: what should an AI coding agent remember?

Two standalone engineering posts, about a week apart. Lead with the evidence in the first post, not a series announcement. Use English, first person, one chart or a short carousel, roughly 1,200–1,800 characters per post. No publication or scheduling is implied.

## 1. Three memory architectures, 417 scored evaluations

**Opening:** “I built a memory system for my coding agent. On five long-context coding tasks, the default solved exactly the same four issues for less than half the cost.”

Show the whole comparison, not just the favorable result. Use [the measured report](../benchmarks/eva/results.md) for the charts and [the methodology](../benchmarks/eva/README.md) for attribution and limits. Credit [Pi](https://pi.dev/) and [Original OM](https://github.com/amosblomqvist/pi-observational-memory/tree/78a1efcfdd46332253fb289724f05b26dfc7769e). A = default Pi, B = Original OM, C = EVA. All roles used Luna Medium, not the current production routing ladder.

| Matched sample or metric | A | B | C |
|---|---:|---:|---:|
| LongMemEval-S, 125 histories: word F1 ↑ | 10.31% | **50.67%** | 46.75% |
| SWE-bench Verified, 5 issues: source-only solves ↑ | **3/5** | **3/5** | **3/5** |
| LongSWE-Bench adaptation, 5 issues: solves ↑ | **4/5** | **4/5** | **4/5** |
| Compact-Bench E2 adaptation, 4 histories: mean visible retention ↑ | 10.19% | 45.90% | **47.27%** |
| Scored tokens ↓ | **19.85M** | 68.56M | 33.03M |
| API requests ↓ | **499** | 5,028 | 912 |
| Estimated USD ↓ | **$2.06** | $7.64 | $4.13 |

**Carousel:** (1) the coding tie and $0.49 vs $1.13, (2) how the three strategies compact, (3) the four workloads, (4) quality by task, (5) tokens, requests and estimated cost, (6) limitations and the recoverability hypothesis. Use direct labels and accessible contrast. Do not combine incompatible scores on a single accuracy axis.

**Key trade-off:** Across these matched cases, C used 51.8% fewer tokens and 81.9% fewer requests than B, at 45.9% lower estimated cost. B had higher conversational F1 and better summary-only retention. C kept more raw context. A was cheapest on long coding. A possible explanation is that rereading a file is easier than reconstructing a user decision. Present this as a hypothesis, not a causal finding.

**Required caveats:** 139 scored cases × 3 strategies, not 417 unique tasks. Sphinx 8595 appears in both coding samples. Short coding did not trigger compaction. LongMemEval-S is simulated and human-edited, with a forced cut; its F1 is not official semantic accuracy. E2 measures literal details, not task success; use the four-history comparison excluding the longest history for all arms (Pi retry and experimental D overflow). Cost excludes interrupted and unmatched calls and is not an invoice. No universal winner or statistically established advantage.

## 2. Inside EVA: bounded working memory without a vector database

**Opening:** “A file can be read again. The reason someone rejected a design may exist in only one turn. How should an agent preserve that difference?”

Trace one decision through a branch. Show an Observer batch → source-linked notes → optional pressure-triggered reflection → deterministic checkpoint with a protected raw tail. Draw an independent path back to eligible original evidence via `eva_recall`. If the checkpoint is unsafe, show the traditional fallback. Explain that active memory is budgeted; the on-disk history is not bounded by that budget.

| 272K-window defaults, estimated tokens | Coding | Research |
|---|---:|---:|
| Observation start / batch | 60K / 20K | 60K / 20K |
| Checkpoint target / protected tail | 200K / 40K | 210K / 50K |
| Note allowance | 20K | 25K |
| Reflection trigger → target | 16K → 10K | 20K → 12.5K |

Show [the actual routing rules](eva-pi-memory.md#model-routing): context helpers normally run one tier lower, task roles have a ceiling. Explain why provenance, tool boundaries, stale results and fallback checks matter. Include the 19 traditional fallbacks in 125 C histories and **zero live Reflector calls**. Offline correctness checks are not a live efficacy claim. End with the unresolved question of what is safe to forget.

## Hold post 3: adaptive memory

Do not present filtering (D) or adaptive mode routing (E) as deployed. Wait for a context-fit fix, observation-coverage diagnostics, a live reflection exercise and a matched evaluation with real tool-heavy coding and research histories. Distinguish Observer savings from total spend and retrospective combinations from independent trials.

## Before publishing

Verify the public report and source links are reachable, refresh figures from the same matched cohorts and disclose the implementation revision. Keep screenshots synthetic or redacted. Do not include private prompts, session excerpts, provider credentials or billing exports. Publish only after explicit approval.
