# 03_market_map.R
# Market map: quality vs. cost per request for each model, sorted into tiers.
# Quality = opponent-adjusted, style-controlled score from a logistic regression (Bradley-Terry,
#   the same idea Chatbot Arena uses). Scaled like Arena: 1000 = average model,
#   +100 points = about a 64% chance of beating the other model.
# Cost per request = list price x typical tokens for that model in our sample.
# Tiers = k-means (k = 3) on scaled quality and log cost; checked with hierarchical clustering.
# Value = residual from a regression of quality on log cost (above the line = good value).
# Uses the English, single-turn, decisive sample from all four months (descriptive, not the router test).

suppressMessages({library(arrow); library(dplyr); library(ggplot2)})
set.seed(565)
v <- read_parquet("data/processed/votes.parquet")
s <- filter(v, language == "en", turns == 1, winner %in% c("model_a","model_b"))
models <- sort(unique(c(s$model_a, s$model_b)))

# ---- 1. Quality: Bradley-Terry via logistic regression ----
# Row = one vote. Column per model: +1 if it was model A, -1 if model B.
# y = 1 if model A won. Intercept = advantage of being shown first (left side).
X <- matrix(0, nrow(s), length(models), dimnames = list(NULL, models))
X[cbind(seq_len(nrow(s)), match(s$model_a, models))] <- 1
X[cbind(seq_len(nrow(s)), match(s$model_b, models))] <- -1
ref <- "gpt-4.1-2025-04-14"                      # reference model (score fixed, then re-centred)
fit <- glm(s$winner == "model_a" ~ X[, colnames(X) != ref], family = binomial)
b <- c(setNames(0, ref), setNames(coef(fit)[-1], models[models != ref]))
se <- c(setNames(0, ref), setNames(sqrt(diag(vcov(fit)))[-1], models[models != ref]))
k <- 400 / log(10)
q <- tibble(model = names(b), score_raw = 1000 + k * (b - mean(b)), se = k * se)
cat("Position (shown-first) effect, log-odds:", round(coef(fit)[1], 3), "\n")

# Style-controlled score (length-bias check): same model plus answer-style differences
# (log length ratio, headers, lists, bold). If a model's score jumps, raters were
# rewarding its style (mostly length), not only its content.
sd <- with(s, data.frame(len = log((tokens_a + 1) / (tokens_b + 1)),
                         hdr = log1p(headers_a) - log1p(headers_b),
                         lst = log1p(lists_a) - log1p(lists_b),
                         bld = log1p(bold_a) - log1p(bold_b)))
Xr <- X[, colnames(X) != ref]
fit_sc <- glm(s$winner == "model_a" ~ Xr + sd$len + sd$hdr + sd$lst + sd$bld, family = binomial)
cs <- coef(summary(fit_sc)); cat("Style coefficients (log-odds, SE):\n"); print(round(tail(cs, 4)[, 1:2], 3))
b2 <- c(setNames(0, ref), setNames(coef(fit_sc)[2:length(models)], models[models != ref]))
q$score_style_ctrl <- 1000 + k * (b2 - mean(b2))
q$style_gap <- q$score_raw - q$score_style_ctrl
# MAIN quality measure = style-controlled score (content, not padding). Raw kept for comparison.
q$score <- q$score_style_ctrl
cat("Correlation raw vs style-controlled scores:", round(cor(q$score_raw, q$score), 3), "
")

# ---- 2. Cost per request ----
long <- bind_rows(
  transmute(s, model = model_a, p_tok = prompt_tokens, r_tok = tokens_a, win = winner == "model_a"),
  transmute(s, model = model_b, p_tok = prompt_tokens, r_tok = tokens_b, win = winner == "model_b"))
use <- long |> group_by(model) |>
  summarise(battles = n(), raw_win = mean(win), med_prompt = median(p_tok, na.rm = TRUE),
            mean_resp = mean(r_tok, na.rm = TRUE), .groups = "drop")
typical_prompt <- median(long$p_tok, na.rm = TRUE)   # same prompt size for every model (fair)
pr <- read.csv("data/processed/model_prices.csv")
mm <- q |> inner_join(use, by = "model") |>
  left_join(select(pr, model = arena_model, provider, family, in_per_m, out_per_m, confidence), by = "model") |>
  mutate(cost_req = (typical_prompt * in_per_m + mean_resp * out_per_m) / 1e6,
         cost_1k  = 1000 * cost_req)

# ---- 3. Tiers (only priced models, at least 300 battles) ----
mp <- filter(mm, !is.na(cost_req), battles >= 300)
Z <- scale(cbind(score = mp$score, logcost = log10(mp$cost_req)))
km <- kmeans(Z, centers = 3, nstart = 50)
hc <- cutree(hclust(dist(Z), method = "ward.D2"), k = 3)
cat("k-means vs hierarchical agreement table:\n"); print(table(kmeans = km$cluster, hclust = hc))
# Name each cluster by its average cost (with style control, quality rises with cost across clusters).
ordc <- order(tapply(log10(mp$cost_req), km$cluster, mean))
mp$tier <- factor(c("Budget", "Mid", "Premium")[match(km$cluster, ordc)], levels = c("Premium", "Mid", "Budget"))
tab <- table(km$cluster, hc); agree <- sum(apply(tab, 1, max)) / nrow(mp)
cat("k-means vs hierarchical agreement (best match):", round(100 * agree), "%
")

# ---- 4. Value regression ----
reg <- lm(score ~ log10(cost_req), data = mp)
cat("\nValue regression: score ~ log10(cost per request)\n"); print(summary(reg)$coefficients)
cat("R-squared:", round(summary(reg)$r.squared, 3), "\n")
mp$value_resid <- resid(reg)
# Efficient frontier: no other model is both cheaper and better
mp <- arrange(mp, cost_req)
mp$frontier <- mp$score >= cummax(mp$score)

out <- mp |> arrange(desc(score)) |>
  select(model, provider, tier, score, se, score_raw, style_gap, battles, raw_win, in_per_m, out_per_m,
         mean_resp, cost_1k, value_resid, frontier, confidence)
write.csv(out, "output/tables/market_map.csv", row.names = FALSE)
write.csv(arrange(q, desc(score)), "output/tables/quality_scores_all.csv", row.names = FALSE)
cat("\nTypical prompt tokens:", typical_prompt, "\n")
cat("\n== Tier summary ==\n")
print(out |> group_by(tier) |> summarise(n = n(), score = round(mean(score)), cost_per_1k = round(median(cost_1k), 2)))
cat("\n== Market map ==\n")
print(as.data.frame(mutate(out, across(c(score, score_raw, se, value_resid), round), cost_1k = round(cost_1k, 3),
                    raw_win = round(raw_win, 3))[, c("model","tier","score","score_raw","cost_1k","value_resid","frontier")]))

# ---- 5. Chart ----
cols <- c(Premium = "#2a78d6", Mid = "#eb6834", Budget = "#1baf7a")
lab <- mp |> filter(frontier | model %in% c("o3-2025-04-16","gpt-4.1-2025-04-14","claude-opus-4-20250514",
                    "claude-sonnet-4-20250514","gpt-4.1-mini-2025-04-14","gemini-2.5-pro","grok-4-0709","claude-3-5-haiku-20241022")) |>
  mutate(short = sub("-20[0-9]{2}.*|-preview.*|-instruct.*|-0[0-9]{3}$", "", model))
g <- ggplot(mp, aes(cost_1k, score)) +
  geom_smooth(method = "lm", formula = y ~ x, se = FALSE, colour = "#9a9893", linewidth = 0.6, linetype = "dashed") +
  geom_step(data = filter(mp, frontier), direction = "hv", colour = "#52514e", linewidth = 0.5) +
  geom_point(aes(colour = tier), size = 3, stroke = 0.8, shape = 21, fill = NA) +
  geom_point(aes(colour = tier), size = 2.2) +
  geom_text(data = lab, aes(label = short), size = 2.8, vjust = -0.9, hjust = ifelse(lab$model == "hunyuan-turbos-20250416", 1, 0.5), colour = "#0b0b0b", check_overlap = FALSE) +
  scale_x_log10(labels = scales::dollar_format(accuracy = 0.01)) +
  scale_colour_manual(values = cols, name = "Tier (k-means)") +
  labs(title = "Paying 10x more buys only about 49 quality points (a 57% win chance)",
       subtitle = "Each dot is a model. Solid step = best quality available at each price. Dashed = regression line.",
       x = "Cost per 1,000 requests (log scale, typical prompt, model's own answer length)",
       y = "Quality score, style-controlled (1000 = average; +100 = 64% win chance)",
       caption = "Source: Chatbot Arena 140k votes (Apr to Jul 2025, English single-turn); 2025 list prices.") +
  theme_minimal(base_size = 11) +
  theme(panel.grid.minor = element_blank(), legend.position = "top", plot.title = element_text(face = "bold"))
ggsave("output/figures/01_market_map.png", g, width = 10, height = 6.5, dpi = 200, bg = "white")
cat("\nSaved output/figures/01_market_map.png\n")
