# AI Model Router: Is the Premium Model Worth It?

## Team review

Should a company pay for Premium on every request? The project evaluates two purchasing decisions: choosing a cheaper default model and buying Premium selectively. One Arena vote compares two answers to the same prompt. Serving the preferred answer earns one point, a tie or both-bad verdict earns half, and a loss earns zero. Retained quality is the average policy score divided by the always-Premium score on the same requests.

| Study | How the policy was chosen | July comparisons | Quality retained | Gross model savings |
|---|---|---:|---:|---:|
| Original prompt forest | April-June training; cutoff chosen on the July curve | 2,850 | 95.22% | 18.31% |
| Revised prompt forest benchmark | Training, calibration and cutoff selection all precede July | 1,036 | 99.23% | 4.39% |
| Revised June-selected policy | Rank estimated preference gain per extra dollar; freeze the cutoff in June | 1,036 | 91.72% | 56.97% |

**Decision:** pilot a named cheaper default on company tasks before funding routing. The revised winner retained 97.76% in late June and missed the 95% floor in July. Its historical spend reduction cleared the 40% target. Under the illustrative year-one assumptions of $60,000 fixed cost and $0.20 overhead per thousand requests, break-even is about 526,000 requests per month, before counting the cost of poorer answers. Earlier tier construction changes the eligible July cohort, so the first and third rows cannot measure algorithmic improvement directly.

**Review materials:** [executive deck](slides/AI-Model-Router-Executive-Validation.pptx), [methodology and business scenarios](validation/README.md), [July policy results](validation/results/july_policies.csv), [change log](CHANGELOG.md), and [original baseline deck](slides/AI-Model-Router-Group3.pptx).

### Reproduce the revised study

Run commands from the repository root. To inspect the saved results or launch the planner, the committed CSVs are sufficient. To refit the analysis:

1. Download all seven files from the dataset's [Parquet directory](https://huggingface.co/datasets/lmarena-ai/arena-human-preference-140k/tree/main/data) into `data/raw/arena/`, keeping their original names. Compare the SHA-256 digests with [the input manifest](docs/arena-shards.csv). Historical prices are supplied in `data/processed/model_prices.csv`.
2. Use R with the packages listed under **Baseline execution** below. The revised fit uses Arrow, dplyr, ggplot2, rpart, randomForest and pROC. The planner uses shiny. [Tested R and analysis package versions](validation/results/session.txt).
3. Build the vote and prompt tables, then fit the revised study. The evaluator rebuilds the training-period market map internally. On Windows PowerShell, the following settings reproduce the tested baseline environment as well.

```powershell
$env:LC_ALL = 'English_United States.utf8'
$env:TZ = 'America/Los_Angeles'
Rscript --vanilla R/01_build_votes.R
Rscript --vanilla validation/evaluate.R
```

Use the installed Rscript executable's full path if it is outside PATH. On other operating systems use an available UTF-8 locale. Stage 01 writes the processed Parquet files; the evaluator writes nine CSVs and session information in `validation/results/`. For a comparison with the committed reference results, rerun in a separate checkout or scratch directory.

4. Start the **revised planning tool** from an R console with `shiny::runApp("validation")`. To rebuild the executive PowerPoint, install Python 3 with `python-pptx` and run `python validation/build_deck.py` from the root. That builder uses both revised CSVs and the committed baseline summary tables.

The revised study fits on April-May, calibrates probabilities on June 1-15, chooses policies on June 16-30, then replays July. It compares prompt-only methods, gradient boosting, pair-aware regression, and estimates of preference gain per incremental dollar. July had already been inspected during the baseline project. Human preference, 2025 list prices and Arena traffic limit transfer to customer satisfaction, current invoices and production traffic. The session bootstrap holds the chosen policy fixed. No actual company savings or latency improvement was measured.

## Original baseline study

The remaining sections describe the team's historical pipeline and results.

## The idea in plain words

Many companies send every AI request to one expensive model. That is like shipping every package overnight, even the ones that could go by regular mail. This project uses real votes, where people compared two AI answers side by side, to measure how often the expensive answer is actually better. It then tests two ways to spend less:

1. **Route each request:** a model reads the question and sends easy ones to a cheap AI.
2. **Switch the default:** replace an overpriced model with a cheaper one of similar quality.

Switching saves far more than routing.

![Market map: model quality vs. cost per 1,000 requests](output/figures/01_market_map.png)

*Each dot is a model. Higher means people preferred its answers; further right means it costs more. The step line shows the best quality available at each price.*

## Results at a glance

| Question | Result |
| --- | --- |
| Does paying more buy better answers? | Yes, but slowly. Each 10x increase in cost buys about 49 quality points, which is a 57% chance of winning a head-to-head vote (R² = 0.40). |
| How often is the premium answer strictly better? | 47% of Premium vs. Budget battles. The cheap answer tied or won in the other 53%. |
| Can a prompt-only router tell which requests need premium? | Only weakly. Its best AUC on a later, unseen month is 0.54, where 0.5 is a coin flip. At 95% of premium quality it saves 18%, against 13.5% for random routing. It beats random in 99.8% of 5,000 bootstrap resamples. |
| What about switching the default model? | For 6 of 7 popular premium models, a cheaper model keeps at least 95% of the quality score and saves 48% to 96%. This rests on Arena scores, so it should be confirmed with an A/B test. |
| What is it worth in dollars? | At 1M requests a month: the router saves about **$50K a year** (90% range $30K to $81K). Switching from Claude Opus 4 to MiniMax M1 saves about **$357K a year** ($256K to $485K). |

![Cost-quality curve on the held-out month](output/figures/03_cost_quality_curve.png)

*Moving left saves money; moving down loses quality. The router (blue) does a little better than random routing (gray) but stays outside the green target zone.*

**How quality is measured:** for each test comparison, the answer we would have served scores 1 if people preferred it, 0.5 for a tie and 0 if it lost. "95% of premium quality" means the average score is at least 95% of what always using the premium model would get.

## Approach

1. **Data engineering.** Flattened 1.6 GB of nested Parquet files into one row per vote. Kept prompt text and prompt-only tags. Dropped answer text so the router cannot see answers.
2. **Pricing.** Built a hand-checked table of 2025 list prices for 52 models (49 priced), with a source for each row.
3. **Quality scores.** Fit a Bradley-Terry model with logistic regression. Measured length bias: doubling answer length raises the odds of winning by about 31%, so the main score controls for answer style.
4. **Market map.** Used k-means (checked with Ward hierarchical clustering) to sort models into Premium, Mid and Budget tiers. Fit a value regression and found the efficient frontier.
5. **Prompt types.** Grouped prompts into six types with k-means on 16 prompt-only features.
6. **Router.** Trained logistic regression, CART (cross-validated) and a random forest on April to June 2025. Tested on July 2025, a month the models never saw.
7. **Evaluation.** Built cost-quality curves against premium-only, budget-only, random and rule-based routing, plus a perfect-hindsight upper bound. Bootstrapped the router against random routing.
8. **Strategy and simulation.** Ran a model-switch analysis, a cheap-only "upgrade" analysis, and a 10,000-draw Monte Carlo simulation of annual savings. The simulation varies request mix, traffic, price cuts and hidden reasoning tokens.
9. **Interactive cost tool.** Built a Shiny app that routes a typed prompt, explains why, and shows the cost. You can change the prompt, its tags, the routing cut-off and the monthly volume. The app then shows the yearly bill for always-Premium, always-Budget and the router, the quality kept on the July test month, and whether the 95% quality bar is met.

## Validation safeguards

- **Out-of-time test:** train on April to June, test on July. Clusters and feature scaling are fit on training months only.
- **No leakage:** router inputs come from the prompt only, never from either model's answer.
- **Length bias:** style differences are measured and controlled, and raw scores are reported alongside.

## Limitations

- Arena prompts come from AI enthusiasts, not a company's own traffic. Results should be confirmed with an A/B test.
- Quality for the switch strategy rests on Arena scores, not a held-out test.
- Arena token counts exclude hidden reasoning tokens, so the simulation applies a 1x to 3x multiplier to reasoning models.
- Prices are a mid-2025 snapshot. The method carries over; the specific model names will age.

## Repository structure

| Path | Contents |
| --- | --- |
| `R/` | Analysis pipeline, run in number order (`00` to `09`), plus shared prompt features in `features.R` |
| `shiny/` | Interactive router demo and its saved models |
| `data/processed/` | Hand-checked 2025 model price table and the OpenRouter price snapshot |
| `data/raw/openrouter/` | Raw OpenRouter model list (JSON) |
| `output/figures/` | Charts |
| `output/tables/` | Result tables and full run logs |
| `docs/` | Data profile and pricing notes |
| `slides/` | Presentation deck and the script that builds it |

## Baseline execution

Requirements: R (tested on 4.6.1) with `arrow`, `dplyr`, `tidyr`, `jsonlite`, `tibble`, `ggplot2`, `scales`, `rpart`, `rpart.plot`, `randomForest`, `pROC` and `shiny`. Node.js with `pptxgenjs` is needed only to rebuild the original deck.

1. Download the 7 Parquet files from [lmarena-ai/arena-human-preference-140k](https://huggingface.co/datasets/lmarena-ai/arena-human-preference-140k) into `data/raw/arena/`. The raw data is not stored in this repository because of its size.
2. From the project root, run the scripts in order:
   ```bash
   Rscript R/01_build_votes.R
   Rscript R/02_profile.R
   Rscript R/03_market_map.R
   Rscript R/04_prompt_clusters.R
   Rscript R/05_router.R
   Rscript R/06_switch_and_monte_carlo.R
   Rscript R/07_router_vs_random_bootstrap.R
   Rscript R/08_final_charts.R
   Rscript R/09_slide_figures.R
   ```
3. Launch the demo:
   ```r
   shiny::runApp("shiny")
   ```

The scripts set random seeds and refresh the baseline demo files. On Windows the explicit UTF-8 locale above was necessary to reproduce the saved prompt clusters and downstream tables.

## Data sources

- **Votes:** [Chatbot Arena human preference 140k](https://huggingface.co/datasets/lmarena-ai/arena-human-preference-140k) by LMArena (prompts under CC-BY-4.0). Text-only votes from April 16 to July 24, 2025.
- **Prices:** provider pricing pages and the public [OpenRouter models API](https://openrouter.ai/api/v1/models). Sources are listed per model in `data/processed/model_prices.csv`.

## Tech stack

R (arrow, dplyr, ggplot2, rpart, randomForest, pROC, shiny) · Node.js (pptxgenjs) · Git

## Context

Team project for OPMGT 565 Business Analytics, University of Washington Foster School of Business, Autumn 2026.
