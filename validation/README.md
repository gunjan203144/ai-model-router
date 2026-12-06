# AI purchasing decision and validation record

## Recommendation

Pilot a named lower-cost default before funding a production router. Give the incumbent and replacement the same company prompts. Blind the review, measure unacceptable answers and repeat contacts, and reconcile actual invoices. The primary cost-aware routing rule missed the quality gate in July. A positive projected margin is insufficient for launch.

## What reproduced, and what changed

The historical pipeline reproduced 24 result CSVs within R all.equal tolerance 1e-8 after setting a Windows UTF-8 locale. The original July forest saved 18.31% at 95.22% retained quality on 2,850 battles. The reproduced benchmark and file comparison are in reproduction-20261205. It remains a valid historical curve. Its tiers used all months and its chosen allocation used July outcomes.

| Change | Reason | Impact |
|---|---|---|
| Reuse stage 03 in a temporary directory with only April-May votes | Freeze rating and cost segmentation before evaluation | 31 eligible models across three tiers. July has 1,036 eligible Premium-Budget battles. Historical and new percentages are different cohort estimates. |
| Freeze word-processing locale and use consistent UTC boundaries | Locale changed token features and cluster assignments in reproduction. An initial split check also exposed different month boundaries between stored month and UTC date. | The current evaluation uses one date convention for tier fitting and the four partitions. All rows pass the split check. |
| Refit prompt-only forest, tree and logit; add pair-aware regression, two boosting depths, expected score gain and gain per incremental dollar | Distinguish ranking power from the purchasing objective | Every candidate faces the same pair, date, price and outcome in the new replay. Model identities enter only pair-aware methods. |
| Fit logistic probability calibration in early June; optimize thresholds and model choice in late June | Separate fitting, probability correction, purchasing policy and evaluation | Probability calibration improved forest July squared error from .268 to .252. Pair-aware logistic achieved AUC .550. Calibration is evaluated separately from rank ordering. |
| Rank candidates by validation savings subject to a quality floor | AUC rewards pair ordering without charging for tokens | The selected gain-per-dollar rule passed in late June, then missed in July. The forest is a prespecified comparator, not a promoted post-test winner. |
| Add session bootstrap, price and volume scenarios, and separate local Shiny planner | Quantify sampling and operating risk | Planning outputs distinguish July vote scores, model spend and assumed operating expenses. |
| Replace the presentation narrative in a separate deck | Executives need a buying decision and a rollout gate | Original slides remain available for the baseline. The executive deck cites underlying outputs on each slide. |

The price-only and rating-gap benchmarks were added after an initial replay to diagnose whether model identity and prices alone could explain the performance. They are supplementary, excluded from primary winner selection. Two tree depths were evaluated using an in-house logistic gradient booster. XGBoost was not required for this comparison. Six prompt groups and fixed historical model tiers were retained as the baseline segmentation. The direct-value rules also use continuous rating differences and expected charges for the actual candidate pair. The historical records reveal only two answers per prompt, so they cannot measure the outcome from sending that prompt to any available model.

## Results on common July traffic

Candidates used April-May fitting (2,446 comparisons), early June calibration (885) and late June selection (661). At each quality floor, candidate cutoffs lie on a 2.5 percentage-point allocation grid in validation. The numeric thresholds stay fixed in July; the realized allocation can drift. The forest uses 500 trees. Shallow boosting uses 80 sequential regression trees with depths 1 or 2. For paired regressions, historical ratings and estimates of reply tokens come from fitting data. The chosen model's actual reply length is used only when billing the historical replay.

| Policy at the June 95% floor | July retained quality | July gross savings |
|---|---:|---:|
| Random in expectation | 94.85% | 11.87% |
| Prompt logistic | 93.56% | 12.60% |
| CART | 94.79% | 12.74% |
| Prompt forest | 99.23% | 4.39% |
| Pair-aware logistic | 94.79% | 42.93% |
| Gradient boosting, depth one / two | 92.03% / 92.34% | 56.66% / 51.93% |
| Predicted score gain | 93.10% | 47.67% |
| Selected gain per extra dollar | 91.72% | 56.97% |
| Supplementary cheapest-upgrade rule | 93.72% | 55.20% |
| Supplementary historical rating gap | 93.56% | 35.36% |

The absolute vote score fell from .630 to .578. That equates to about 5.2 fewer preference points per 100 requests when one preferred answer earns one point and ties earn half. It does not establish a failure rate. The selected rule's session-bootstrap intervals were 87.13%-96.54% for retained quality and 52.14%-61.60% for savings. The lower quality bound falls below the gate. The interval conditions on the fitted policy and observed traffic. Retraining uncertainty, price changes and company adoption are separate.

The selected policy's June target also matters. At target floors of 90%, 95% and 98%, July retention was respectively 86.36%, 91.72% and 92.95%; gross savings were 63.31%, 56.97% and 55.45%. The preselected rule missed all three quality targets. Historical July results were already known before this project extension, so a genuinely new company pilot is the appropriate next test.

## Economic decision

In July, always-Premium cost $17.02 per thousand requests. The selected rule cost $7.33. At one million monthly requests this implies roughly $116,375 annual gross savings before implementation. Illustrative year-one fixed spending of $60,000 and variable overhead of $0.20 per thousand give about $53,975 annual net. Break-even is about 526,430 monthly requests. At 100,000 monthly requests the same scenario loses $48,602. At five million it gains $509,876. All exclude the value of quality loss.

One interpretation of $60,000 is $40,000 of setup and $20,000 of year-one maintenance; these are planning inputs, not observed engineering quotes. A lean $12,000 implementation breaks even near 105,286 monthly requests at historical prices. If both model prices fall by 40%, the $60,000 case breaks even around 890,000 monthly requests. A 40% price rise lowers that threshold to roughly 374,000. Differential provider price changes could reorder the policy and require repricing and revalidation.

At one million monthly requests the $53,975 net margin leaves about $0.00450 per request to absorb incremental retries, support, latency and quality losses. For illustration, one extra $5 support interaction per 1,000 requests would consume $60,000 annually. Measure end-to-end p95 response time, retry count, input/output and hidden reasoning tokens, human escalations and abandonment. Allocate each observed cost once. Where latency directly affects conversion, use traffic-specific conversion loss.

For an incumbent Opus 4 deployment, the historical named switch to MiniMax M1 moved from $38.69 to $1.47 per thousand requests at 96.51% rating-implied quality. At one million requests/month, those historical unit costs imply roughly $447,000 annual gross potential before migration. An illustrative $30,000 one-time migration would pay back in about 0.8 months at that volume if the quality and token assumptions held. The original simulation, which varies hidden tokens and price, reported a $357,296 median. The two estimates use different assumptions. Validate price quotes, safety requirements, vendor terms, schema/tool compatibility and downstream rework. Each default has its own replacement and price gap; see output/tables/switch_strategy.csv.

High-volume teams with mixed workloads, stable candidate pairs and inexpensive offline scoring are plausible router buyers. A small team with repetitive, easy-to-review tasks can test one cheaper default with less operational burden. In regulated or costly-error workflows, require a lower bound on task-specific quality, human escalation and segment-level checks before expanding. Preserve rollback to the incumbent. A router on top of a switched default requires a new baseline and trial; the savings cannot be added.

## Code and presentation audit

* The original deck's “same spend” comparison fixes the Premium allocation. Actual cost varies with selected token lengths. See R/07_router_vs_random_bootstrap.R.
* The original 44,354 figure describes decisive English single-turn rating battles. Router evaluation retains ties and both-bad judgments and filters to cross-tier pairs. Both-bad earns half under the historical metric, so retained preference cannot certify answer acceptability.
* Original tiers and switch ratings pool all four months. Market-map quality is association after style adjustment. It does not establish factual correctness or causal value. The slide comparing sevenfold annual savings also juxtaposes two different Premium baselines.
* The original evaluation uses pROC automatic direction and examines cutoff performance on July. The new model comparison fixes direction, checks squared probability error and freezes thresholds. The prototype's original guessed tags differ from the dataset classifier; the new companion app uses observed policy replay and does not simulate inference on a made-up prompt.
* Model-pair availability, time drift, sample sizes, hidden token bills, archived prices and potentially correlated users remain limits. Bootstrapping by recorded session does not test performance on an independent company or protect against repeated prompts across splits.

## Reproduction and use

Use the [root setup instructions](../README.md#reproduce-the-revised-study) to acquire and verify the seven Arena shards. From the repository root run:

    Rscript --vanilla R/01_build_votes.R
    Rscript --vanilla validation/evaluate.R

An optional argument to the second command supplies a directory containing existing votes.parquet and prompts.parquet. The default is data/processed. The original stage 03 code and team price table are read from the repository. Runtime details are in [results/session.txt](results/session.txt).

Open the companion planner with shiny::runApp("validation") from the root. To rebuild the revised deck use python validation/build_deck.py with python-pptx installed, after verifying the results. The builder combines CSV-driven values with editorial text. Recheck the latter when the dataset or study design changes.

## Output index

* results/frozen_market.csv and sample.csv record the eligible models and partition counts.
* validation_models.csv and july_models.csv record AUC and raw/calibrated Brier scores. Brier score is mean squared probability error; lower is better.
* locked_choices.csv records the pre-July winners, cutoffs and selection-period results. july_policies.csv records all frozen thresholds across target floors.
* endpoints.csv, uncertainty.csv and business_scenarios.csv supply the quality baseline, conditional uncertainty and illustrative unit economics.
* slides/AI-Model-Router-Executive-Validation.pptx is the separate executive presentation. validation/app.R is the scenario-planning prototype. Original code, deck, fitted demo and reported results are preserved.
