# AI model router: is the premium model worth it?

OPMGT 565 Business Analytics (Prof. Michael Wagner), Project Group 3, Autumn 2026.
Presentation: Dec 7 or Dec 9, 2026 (15 to 20 minutes, hard stop at 20). Canvas upload due Dec 7, 1:30 pm. Peer evaluation due Dec 11.

## Thesis
Most companies send every AI request to one premium model, even though many requests could be answered just as well by a model that costs 10 to 50 times less. Using 135,634 real human judgments of model answers, we will show that an interpretable router built in R can send a large share of requests to cheaper models while keeping nearly all the quality.

**Hypothesis to test:** keep at least 95% of premium quality while cutting AI spend by at least 40%.

## Deliverables (minimum)
1. **Market map** of the major models on quality vs. cost per request, sorted into tiers, with the best-value models marked.
2. **Router** that predicts when the premium model's answer would actually win.
3. **Cost-quality curve** comparing the router with premium-only, cheap-only, random and rule-of-thumb routing.
4. **Dollar figure:** a Monte Carlo estimate of annual savings for a company with 1M requests a month, given as a range.
5. **Live Shiny demo:** type a prompt and see which model it goes to, why, and what it costs.

## Course methods used
| Deliverable | Method |
| --- | --- |
| Market map | Clustering and regression |
| Prompt types | Clustering |
| Router | Logistic regression, then CART, then random forest |
| Savings | Simulation (Monte Carlo) |

## Rules so the analysis holds up under questioning
1. **Test on unseen months:** train on April to June 2025 battles, test on July 2025.
2. **No peeking at answers:** the router uses only information in the prompt, never anything from the responses.
3. **Check for length bias:** measure whether raters simply prefer longer answers.

## Professor's feedback (email reply)
> Sounds like a great topic. You might also consider the opposite problem, where a company only uses the cheapest AI models, to save money, at the expense of performance. (Just a suggestion, not a requirement.)

We will cover this as the mirror-image question: for a cheap-only company, which requests should be **upgraded** to the premium model, and what quality does it buy per extra dollar?

## Folder layout
| Folder | Contents |
| --- | --- |
| `data/raw/arena/` | Chatbot Arena human-preference votes, 7 Parquet files, as downloaded (never edited) |
| `data/raw/openrouter/` | OpenRouter public model price list, JSON snapshot dated 2026-11-30 |
| `data/processed/` | Cleaned tables built by the R scripts |
| `R/` | Analysis scripts, run in number order |
| `output/figures`, `output/tables` | Charts and tables used in the slides |
| `shiny/` | The live router demo app |
| `docs/` | Project guide (method, decisions, Q&A prep) |
| `slides/` | Final deck |

## Data sources
- **Votes:** [lmarena-ai/arena-human-preference-140k](https://huggingface.co/datasets/lmarena-ai/arena-human-preference-140k), CC-BY-4.0 for prompts; model outputs follow each provider's terms. Text-only votes, 2025-04-17 to 2025-07-24.
- **Prices:** [OpenRouter models API](https://openrouter.ai/api/v1/models), public, no key. Prices are dollars per token for input (`pricing.prompt`) and output (`pricing.completion`).

## Rebuilding the data
The raw Arena files and large intermediate tables are not in this repository (see `.gitignore`). To rebuild:
1. Download the 7 Parquet files from [lmarena-ai/arena-human-preference-140k](https://huggingface.co/datasets/lmarena-ai/arena-human-preference-140k) into `data/raw/arena/`.
2. From this folder, run the R scripts in number order: `Rscript R/01_build_votes.R`, then `02` to `08`.
3. Run the demo with `shiny::runApp("shiny")`.

## Status
- 2026-11-30: folders created, data downloaded, packages installed, data profiled (see `docs/01-data-profile.md`).
- 2026-11-30: hand-checked 2025 price table (49 of 52 models priced, with sources) and market map built (see `docs/02-prices-and-market-map.md`). Key results: 3 tiers, 10x spend buys about 49 quality points; longer answers win even after controlling for model, so quality uses the style-controlled score.
- 2026-11-30: full analysis done. Prompt clusters (6 types), router (logistic, CART, random forest; best July test AUC 0.54), cost-quality curve (router saves 18% at 95% quality vs 13.5% random), switch strategy (48% to 96% savings at 95% quality for 6 of 7 defaults), cheap-only mirror, Monte Carlo (router about $50K a year; Opus 4 to MiniMax M1 about $357K), Shiny demo (`shiny/app.R`).
- Deliverables: deck `slides/AI-Model-Router-Group3.pptx` (18 slides, speaker notes; rebuild with `slides/build_deck.js`) and the project guide (Claude Doc: https://claude.ai/artifact/FUPFdkHmhR7minkx6X9imB).
