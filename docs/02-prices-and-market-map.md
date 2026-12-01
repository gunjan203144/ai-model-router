# Step 2: Price table and market map (2026-11-30)

## Part A: price table
**File:** `data/processed/model_prices.csv`. It has one row for each of the 52 Arena models.

**Rule:** we use the list price in effect in July 2025, the last month of the votes. A company deciding then would pay that price.

**Sources, in order of preference:**
1. The provider's own pricing page (OpenAI, Anthropic, Google, xAI, DeepSeek, Mistral, Cohere, AWS).
2. For open-weight models with no first-party price (Llama, Gemma, Qwen3, QwQ), a typical host price from OpenRouter.

| Confidence | Models | Meaning |
| --- | --- | --- |
| High | 35 | Provider list price; most also match the OpenRouter 2026 snapshot |
| Medium | 11 | Host price for an open model, or a preview price |
| Low | 3 | Gemma 3n, QwQ, Hunyuan (host estimate or converted from yuan) |
| None | 3 | Experimental models that were never sold (Llama 4 experimental, Nova experimental, Gemini 2.0 Flash Thinking) |

**Price decisions to know for Q&A:**
- **o3:** we use $2 and $8 per 1M input and output tokens. That is the price after OpenAI's June 10, 2025 cut. Before the cut it was $10 and $40.
- **Thinking variants:** these have the same per-token price as the base model.
- **Gemini 2.5 Flash preview:** we use the price with thinking turned on.

## Part B: market map
**Script:** `R/03_market_map.R`. Outputs:
- `output/tables/market_map.csv`
- `output/tables/quality_scores_all.csv`
- `output/figures/01_market_map.png`
- the run log `output/tables/03_market_map_log.txt`

### How quality is measured
- **Model:** logistic regression on all 44,354 votes, the Bradley-Terry model that Chatbot Arena itself uses.
  - Each vote is one row. The model shown as "A" gets +1 in its column and model "B" gets −1.
  - The outcome is "A won".
  - Each model's coefficient is its strength after adjusting for who it faced.
- **Scale:** the same as the Arena leaderboard. 1000 is the average model. A 100-point gap means the stronger model wins about 64% of the time.
- **Position effect:** being shown first (on the left) has no real effect (log-odds −0.02).

### The length-bias check changed the ranking
We fit the same model again, adding the style differences between the two answers (length, headers, lists, bold). The results:
- **Length matters most:** the coefficient is 0.39 (SE 0.017). Doubling the answer length multiplies the odds of winning by about 1.31, even after holding model quality fixed.
  - Bold, headers and lists also help, but less.
- **Rankings move:**
  - Claude models gain 50 to 100 points once style is held equal (Claude Opus 4 moves from 997 to 1050).
  - Long-answer models lose points (Gemini 2.5 Pro moves from 1151 to 1096; Grok 3 from 1091 to 1032).
- **Correlation:** the raw and style-controlled scores correlate at 0.81.

**Decision:** the market map uses the **style-controlled score**. We want to measure what the content is worth, not how much padding it has. LMArena's own default leaderboard made the same choice in 2025. The raw score is kept in the table for comparison.

### How cost per request is measured
cost = (typical prompt tokens × input price + that model's average answer tokens × output price) ÷ 1,000,000

- **Prompt size:** every model gets the same typical prompt, 26 tokens (the median). Because prompts are short, output dominates cost.
- **Answer length:** each model's own average answer length is used, because a wordy model really does cost more.

### Tiers (clustering)
- **Method:** k-means with k = 3, run on the scaled quality score and log cost. It covers the 46 models that have a price and at least 300 battles.
- **Check:** Ward hierarchical clustering puts 80% of models in the same groups.

| Tier | Models | Average quality | Median cost per 1,000 requests |
| --- | --- | --- | --- |
| Premium | 11 | 1071 | $12.90 |
| Mid | 18 | 1012 | $3.54 |
| Budget | 17 | 956 | $0.43 |

**Reading the tiers:**
- Premium costs about **30 times** more than Budget per request.
- Premium scores 115 points higher, which is about a 66% win chance in a head-to-head vote. Premium is better, but it does not win every time.

### Value regression
- **Model:** quality = 1138 + 48.9 × log10(cost per request).
- **Fit:** R² = 0.40, and the slope p-value is below 0.001.
- **Meaning:** each 10× increase in spending buys about 49 points, which is a 57% chance of beating the cheaper model. **Quality rises with price, but slowly.**
- **Best value:** models far above the line give the most quality for the money. The top five are o3, Gemini 2.5 Pro (March preview), Kimi K2, o4-mini and Qwen3-235B.
- **Efficient frontier:** these are the models that no other model beats on both price and quality.
  - In order of cost: Gemma 3n, QwQ-32B, Gemma 3 27B, Hunyuan TurboS, Gemini 2.5 Flash-Lite, Qwen3-235B, MiniMax M1, Kimi K2, o4-mini, o3.
  - Everything to the right of this line is paying for quality that a cheaper model already delivers.

### What this means for the router
- The gap between tiers is real but modest. That is the opening for routing: on many prompts, a Budget or Mid model gives an answer people like just as much.
- The router (`R/05_router.R`) asks **which** prompts those are.

## Caveats to state openly
1. **Hidden reasoning tokens are not counted.**
   - Arena's token counts cover only the visible answer. o3, o4-mini, DeepSeek R1 and Gemini 2.5 also bill for hidden "thinking" tokens.
   - Their real cost is higher than shown, so o3's spot on the frontier is flattering.
   - The Monte Carlo step (`R/06_switch_and_monte_carlo.R`) tests this with a 1x to 3x cost multiplier.
2. **The data covers one moment in time.** These are mid-2025 votes and mid-2025 prices. Prices have fallen since. The method carries over, but the exact model names do not.
3. **Arena users are not a random sample of company traffic.** Enthusiasts write the prompts, and code and creative prompts are over-represented.
4. **The reference model has no standard error.** The model is anchored on GPT-4.1, so GPT-4.1 shows an SE of 0. The other SEs (10 to 18 points) are measured relative to it.
