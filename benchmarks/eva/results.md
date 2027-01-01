# EVA memory: four-strategy benchmark comparison

**Recommendation: keep C (EVA) as the production default.** A was the cheapest way to solve the long coding tasks. B preserved the most detail in summaries alone. D dramatically reduced Observer input, but its longest retained history exceeded the context window. No live Reflector call occurred, so the results do not validate the full memory lifecycle.

All models and memory workers: GPT-6 Luna Medium, 272K context window. This is a comparison of the measured implementations, not a leaderboard or an estimate of Astra/Sol performance.

| ID | Strategy | What changed |
|---|---|---|
| A | Default Pi | Traditional Pi 1.12.0 compaction |
| B | Original OM | Pinned upstream Observational Memory, including its own worker tool loops |
| C | EVA | Observer, Reflector when eligible, deterministic checkpoints, traditional fallback |
| D | EVA Filtered | C with selective filtering of Observer tool-result payloads only |

**↑ Higher is better. ↓ Lower is better. Bold numbers mark the best result per metric, including ties.** Times are medians per case, including queueing; not controlled latency tests. Costs are estimated USD for scored calls, not settled charges. Totals exclude interrupted work and use identical cohorts across strategies.

## Recommendations at a glance

| Benchmark | Primary efficacy | Pareto frontier | Pick | Why |
|---|---|---|---|---|
| LongMemEval-S | Answer F1 | A, B, C, D | **C** | Close to B at less than half the cost |
| SWE-bench Verified | Source-only acceptance | C, D | **D on observed scores** | One more solve; filtering never activated, so this is not evidence for D's mechanism |
| LongSWE-Bench | Hidden-test acceptance | A | **A** | Identical solves with the lowest resource use |
| Compact-Bench E2 | Mean retention of visible details, summary plus raw tail | A, C, D | **D provisionally** | Near C's retention at lower cost; B leads on summary-only and pooled retention |
| Memory-sensitive workloads | Equal-weight normalized score, excluding short SWE | A, B, C, D | **C** | Small extra cost over D, near B's measured efficacy, no observed oversized retained result |

A strategy is dominated if another is at least as good on primary efficacy, cost, total tokens and request count, and strictly better on at least one. The frontier is calculated from unrounded measurements. Secondary metrics, timing and reliability inform the recommendation but are not additional Pareto axes.

## 1. LongMemEval-S — conversational continuity

125 matched, simulated and human-edited histories per arm. One forced cut before the held-out question. F1 measures textual answer overlap, not official semantic accuracy.

| Metric | A — Pi | B — OM | C — EVA | D — Filtered |
|---|---:|---:|---:|---:|
| Answer F1 ↑ | 10.31% | **50.67%** | 46.75% | 44.18% |
| Exact answers ↑ | 4 | **16** | 13 | 9 |
| Exact ignoring final period ↑ | 8 | 31 | **34** | 26 |
| UNKNOWN responses (count, not always an error) | 93 | 25 | 25 | 27 |
| Input tokens ↓ | **13.14M** | 50.34M | 18.45M | 18.24M |
| Output tokens ↓ | **134K** | 1.75M | 1.88M | 1.84M |
| Total tokens ↓ | **13,270,773** | 52,096,345 | 20,338,263 | 20,080,211 |
| Requests ↓ | **356** | 4,247 | 667 | 654 |
| Median seconds ↓ | **9.15** | 55.96 | 55.42 | 83.53 |
| Median projected context ↓ | **20,886** | 27,407 | 67,496 | 67,936 |
| Cost ↓ | **$1.3807** | $5.9110 | $2.7875 | $2.7448 |
| Cost per history ↓ | **$0.0110** | $0.0473 | $0.0223 | $0.0220 |
| F1 points per dollar ↑ | 7.47 | 8.57 | **16.77** | 16.09 |

**Pick C.** Against B, C used 61.0% fewer tokens and 84.3% fewer requests and cost 52.8% less. Its F1 was 3.92 percentage points lower; the paired descriptive 95% bootstrap interval for C minus B was −10.58 to +2.60 points. C used 106 checkpoints and 19 traditional fallbacks. D changed no entries because this cohort had no tool results. The C/D difference cannot be credited to filtering.

## 2. SWE-bench Verified — autonomous coding without forced pressure

Five issues per arm in isolated Docker environments. A second evaluation removed candidate test files from all submissions after all four agents created the same fixture path as a hidden test on Sphinx 8595. Neither scoring method involved a second coding attempt.

| Metric | A — Pi | B — OM | C — EVA | D — Filtered |
|---|---:|---:|---:|---:|
| Full-patch acceptance ↑ | 2/5 | 2/5 | 2/5 | **3/5** |
| Source-only acceptance ↑ | 60% | 60% | 60% | **80%** |
| Input tokens ↓ | 981,291 | 1,314,386 | 831,235 | **829,060** |
| Output tokens ↓ | 17,746 | 22,468 | **14,442** | 16,376 |
| Total tokens ↓ | 999,037 | 1,336,854 | 845,677 | **845,436** |
| Requests ↓ | 75 | 94 | **66** | 71 |
| Median seconds ↓ | 35.5 | 35.8 | 32.7 | **30.3** |
| Cost ↓ | $0.1070 | $0.1427 | **$0.0903** | $0.0911 |
| Cost per source-only solve ↓ | $0.0357 | $0.0476 | $0.0301 | **$0.0228** |

**D won on observed scores, not on demonstrated memory benefits.** No arm compacted. B observed on four issues; C and D never observed. Peak coding input was only 38,405 tokens. Do not select D for production on the strength of one extra solve.

## 3. LongSWE-Bench — coding after long repository context

Five published 512K-bracket issues, 418K–483K tokens each. The adapter streamed ordered repository reads before autonomous solving. The benchmark includes oracle-selected relevant files and distractors; the solution and hidden tests stayed outside the model input. The agent could reread files. All arms used source-only submissions.

| Metric | A — Pi | B — OM | C — EVA | D — Filtered |
|---|---:|---:|---:|---:|
| Strict acceptance ↑ | **4/5** | **4/5** | **4/5** | **4/5** |
| Target tests fixed ↑ | **5/5** | **5/5** | **5/5** | **5/5** |
| Total tokens ↓ | **4,811,323** | 11,049,489 | 10,775,825 | 10,079,887 |
| Requests ↓ | **60** | 459 | 154 | 157 |
| Median seconds ↓ | **66.1** | 243.0 | 361.8 | 326.6 |
| Median first coding input ↓ | **22,584** | 105,830 | 166,948 | 179,190 |
| Cuts (including safety cuts) | 8 (3) | 14 (0) | 12 (1) | 11 (1) |
| Cost ↓ | **$0.4875** | $1.1459 | $1.1297 | $1.0560 |
| Cost per solve ↓ | **$0.1219** | $0.2865 | $0.2824 | $0.2640 |

**Pick A.** A dominated on this workload: 56.8% cheaper than C with the same four solves. All four fixed Django 11532's target but failed the same 18 regression checks already failing on the base. Gold passed, so none received credit for Django.

| Filtering diagnostic | C — EVA | D — Filtered |
|---|---:|---:|
| Observer input ↓ | 2,601,609 | **724,613** |
| Observer output ↓ | 119,088 | **107,573** |
| Observer requests ↓ | 105 | **103** |
| Observer cost ↓ | $0.3197 | **$0.1262** |
| Main coding cost ↓ | **$0.8100** | $0.9298 |

D changed 619 tool results, removing 6,464,674 characters from Observer inputs. Observer input fell 72.1%, but increased coding spend reduced the net saving to 6.5%.

## 4. Compact-Bench E2 — literal retention of coding details

Five real histories were evaluated. The primary comparison uses **the same four histories for both quality and resource costs**. E2-1 is excluded from all arms because A required a retry and D retained more than the window allowed. The four histories contain 10, 23, 89 and 4 visible details. The adapted protocol omits thinking and system text, masks sensitive details, and scores exact substrings without a reader or judge. Some cuts were forced. This is not semantic question-answering accuracy.

| Metric | A — Pi | B — OM | C — EVA | D — Filtered |
|---|---:|---:|---:|---:|
| Mean visible retention, summary + raw ↑ | 10.19% | 45.90% | **47.27%** | 46.11% |
| Summary-only visible retention ↑ | 1.37% | **15.59%** | 8.78% | 12.01% |
| Pooled visible retention ↑ | 7.14% | **23.02%** | 20.63% | 19.05% |
| Summary-only retention of all published labels ↑ | 0.84% | **8.75%** | 4.77% | 6.46% |
| Total tokens ↓ | 763,883 | 4,078,852 | 1,068,644 | **707,335** |
| Requests ↓ | **8** | 228 | 25 | 23 |
| Median seconds ↓ | **13.6** | 145.9 | 90.5 | 68.1 |
| Median retained text tokens ↓ | **24,816** | 115,519 | 157,676 | 146,812 |
| Cost ↓ | **$0.0803** | $0.4438 | $0.1271 | $0.0880 |
| Mean retention points per dollar ↑ | 126.97 | 103.42 | 372.08 | **524.16** |

**Pick D provisionally for mean retention per dollar.** Mean retention gives each history the same weight. Pooled retention gives each detail the same weight. B leads when every detail counts equally or when considering only the summary. C and D kept longer raw tails, which explain much of their mean retention. Different coverage and fallback behavior also affect costs.

**Excluded E2-1:** A's second summary used 275,778 input tokens and stopped after 16 output tokens. An earlier-cut diagnostic retry retained 172,117 tokens. B and C retained 81,409 and 94,129 respectively. D estimated 248,097 but retained 291,242 measured text tokens, exceeding the 272K window. No reader call was attempted. The five-history diagnostics remain in the underlying report.

## 5. Global efficacy, efficiency and cost

Each efficacy index divides a strategy's primary result by the best observed result for that benchmark, multiplies by 100, then averages equally across included benchmarks. This is a descriptive index, not an official score. Resource totals are summed, so the 125-history cohort weighs more heavily in spend than in the index. The two coding cohorts share Sphinx 8595 and are not wholly independent.

### All four benchmarks — 139 scored cases per strategy

| Metric | A — Pi | B — OM | C — EVA | D — Filtered |
|---|---:|---:|---:|---:|
| Normalized LongMemEval-S ↑ | 20.35 | **100.00** | 92.27 | 87.19 |
| Normalized short SWE ↑ | 75.00 | 75.00 | 75.00 | **100.00** |
| Normalized LongSWE ↑ | **100.00** | **100.00** | **100.00** | **100.00** |
| Normalized Compact-Bench ↑ | 21.56 | 97.09 | **100.00** | 97.53 |
| Equal-weight efficacy ↑ | 54.23 | 93.02 | 91.82 | **96.18** |
| Total tokens ↓ | **19,845,016** | 68,561,540 | 33,028,409 | 31,712,869 |
| Requests ↓ | **499** | 5,028 | 912 | 905 |
| Estimated cost ↓ | **$2.0555** | $7.6434 | $4.1346 | $3.9799 |

On these four aggregate metrics **A and D** form the frontier. D's index lead depends on a short coding cohort where filtering never activated. C cost 45.9% less than B, with 51.8% fewer tokens and 81.9% fewer requests. D saved 3.7% in cost and 4.0% in tokens versus C.

### Memory-sensitive comparison — 134 scored cases per strategy

This view excludes the short SWE cohort from **both efficacy and resource totals**. It is the basis for the production recommendation.

| Metric | A — Pi | B — OM | C — EVA | D — Filtered |
|---|---:|---:|---:|---:|
| Equal-weight efficacy ↑ | 47.30 | **99.03** | 97.42 | 94.90 |
| Total tokens ↓ | **18,845,979** | 67,224,686 | 32,182,732 | 30,867,433 |
| Requests ↓ | **424** | 4,934 | 846 | 834 |
| Estimated cost ↓ | **$1.9485** | $7.5007 | $4.0442 | $3.8888 |

All four are non-dominated in this view. The extra cost of moving along the frontier is specific to this workload mix.

| Move | Extra cost | Index gain ↑ | Extra cost per point ↓ |
|---|---:|---:|---:|
| A → D | $1.9403 | **47.60** | **$0.041** |
| D → C | $0.1554 | 2.52 | $0.062 |
| C → B | $3.4565 | 1.61 | $2.151 |

**Global recommendation: C.** D to C costs little for a modest measured gain. C to B costs much more for a smaller gain. The small samples and single trials do not establish definitive superiority. C is a practical choice given the priority on continuity and D's observed context overflow, not a universal winner.

## 6. What remains unproven

- Fix context estimation and diagnose incomplete observation coverage before deploying D.
- Investigate B's summary-only advantage and test whether EVA can retain exact details with less dependence on raw tails.
- Test the Reflector independently: zero live invocations is not a quality evaluation.
- Validate continuous development on dependent milestones. These runs did not establish interactive latency, long-term project continuity or exact-recall performance.

## Source records

See [replay methods, pricing and the pinned Original OM adapter](README.md). These are aggregate results from separate experiments, not official leaderboard scores. The replay CLI alone does not reproduce the autonomous Docker runs or adapted E2 scoring. Private ledgers, transcripts, patches and report exports are not included.

- [LongMemEval-S](https://huggingface.co/datasets/xiaowu0162/longmemeval-cleaned/tree/98d7416c24c778c2fee6e6f3006e7a073259d48f): 125 of 500 histories, stratified by question type, seed `eva-bc-quarter-v1`. QASPER excluded: only A and C participated.
- [SWE-bench Verified](https://huggingface.co/datasets/princeton-nlp/SWE-bench_Verified/tree/c104f840cc67f8b6eec6f759ebc8b2693d585d4a): see [issue selection](README.md#coding-calibration-and-evaluation-priorities). Evaluated with the 4.1.0 grader.
- [LongSWE-Bench](https://huggingface.co/datasets/Steefano/LCB/tree/989d5eff750d65a72c522e47f8f745ef2e22906b): Xarray 7233, Sphinx 8595, Matplotlib 25332, Django 11532 and SymPy 18189. Same read order per strategy, issue repeated after the evidence. Safety cuts before solving if projected context exceeded 252K or measured serialized content exceeded 248K.
- [Compact-Bench](https://huggingface.co/datasets/caijanfeng/compact-bench/tree/ff20521e6a2293ba74317efb076f0c338ca5fb6b): five longest non-simulated visible histories, source indices 137 (excluded from matched comparison), 50, 142, 138 and 136. Adapted [literal scoring](https://github.com/cai-jianfeng/compact-bench/blob/9dd9a3f5a91b2de5acdf56cee2fc0a4d16dcefc5/harness/e2_score.py) with pseudonymized labels and without the upstream per-block and global prompt caps.

The matched totals are not total historical expenditure. They exclude unmatched cases, failed attempts, interrupted work and E2-1. Read the underlying reports for exact run protocols, exceptions and billing reconciliation.
