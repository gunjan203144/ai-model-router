# Step 1: Data pulled and profiled (2026-11-30)

## What was downloaded
| File | Source | Size | Notes |
| --- | --- | --- | --- |
| `data/raw/arena/train-0000X-of-00007.parquet` (7 files) | [lmarena-ai/arena-human-preference-140k](https://huggingface.co/datasets/lmarena-ai/arena-human-preference-140k) | 1.6 GB total | Raw, never edited |
| `data/raw/arena/README_dataset_card.md` | Same | 5 KB | Dataset card (license, field notes) |
| `data/raw/openrouter/openrouter_models_2026-11-30.json` | [OpenRouter models API](https://openrouter.ai/api/v1/models) | about 1 MB | 469 models with prices |

## What was built
| File | Built by | Contents |
| --- | --- | --- |
| `data/processed/votes.parquet` | `R/01_build_votes.R` | One row per vote: models, winner, date, language, turns, prompt tags, prompt length, and answer style counts |
| `data/processed/prompts.parquet` | `R/01_build_votes.R` | Vote id and first prompt text (for prompt features and the Shiny demo) |
| `data/processed/openrouter_prices.csv` | `R/02_profile.R` | Model id, name, input and output price per 1M tokens, context window, date added |
| `output/tables/model_win_rates_raw.csv` | `R/02_profile.R` | Raw win rate per model (not adjusted for opponents) |

**Answer text was not kept.** The router may only use the prompt, so the processed table holds no response text. Answer style counts (tokens, headers, lists, bold) are kept only for the length-bias check.

## What the data looks like
- **135,634 votes, 53 models,** 2025-04-16 to 2025-07-24.
- **Votes by month:** April 8,782 · May 28,265 · June 53,522 · July 45,065.
- **Outcomes:** model A 35.8% · model B 36.7% · tie 15.9% · both bad 11.6%.
- **Language:** English 71,175 (52%); then Polish, undetermined, Russian, Chinese.
- **Turns:** 86% are single-turn conversations.
- **Prompt tags available** (computed from the prompt by the dataset authors, so they are allowed router inputs): complexity, creativity, domain knowledge, problem solving, real-world, specificity, technical accuracy, creative writing, instruction following, math, code. 29% of prompts involve code.

## Analysis sample
English, single-turn and decisive (ties and "both bad" removed, since the course covers binary outcomes): **44,354 votes.**

| Month | Votes | Role |
| --- | --- | --- |
| April | 3,622 | Train |
| May | 9,979 | Train |
| June | 16,835 | Train |
| July | 13,918 | Test (unseen month) |

Train = 30,436 votes; test = 13,918 votes (31%).

## First signals
- **Length bias is real:** the longer answer wins **61.4%** of decisive votes (44,231 pairs with different lengths). The full check in `R/03_market_map.R` controls for model quality: doubling answer length still raises the odds of winning by about 31%.
- **Win rates spread widely:** raw win rates run from 70.7% (gemini-2.5-pro) to 28.1% (gpt-4o-mini). These raw rates are not adjusted for who each model faced; the market map uses opponent-adjusted scores instead.

## Issue found: prices for 2025 models
The votes are from mid-2025, but the price list is a November 2026 snapshot.
- Only 8 of 52 Arena models matched a price automatically, because names differ (for example `o3-2025-04-16` vs. `openai/o3`).
- By hand, about half have a current price (o3, GPT-4.1, GPT-4o-mini, Gemini 2.5 Pro and Flash, Llama 4, Qwen3, Nova Pro, Command A, Mistral Small 3.1).
- Retired models (Claude 3.5 and 3.7, Claude 4 Sonnet and Opus, Grok 3, Gemini 2.0, Gemma 3n, Hunyuan, Magistral, QwQ) have no current price.

**How it was solved:** we built a hand-checked price table (`data/processed/model_prices.csv`) with one row per Arena model. Each row has the July 2025 list price from the provider's own pricing page (or a common OpenRouter host price for open models) and a source link. 49 of 52 models got a price. The 3 without one were experimental models that were never sold, so they are left out of cost results but stay in the router training data. Details are in `docs/02-prices-and-market-map.md`.

## What came next
The full analysis built on this data: the market map, prompt clusters, the router, cost-quality curves, the Monte Carlo simulation and the Shiny demo. The README summarizes the results.
