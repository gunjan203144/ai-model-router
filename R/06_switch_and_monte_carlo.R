# 06_switch_and_monte_carlo.R
# Part A: "Switch" strategy. For each popular default premium model, find the cheapest model
#   whose expected quality is at least 95% of the default's (same quality measure as the router:
#   share of head-to-head votes won, tie = half), using the Bradley-Terry scores from 03.
#   With scores sP and sA, P(default beats alternative) = 1 / (1 + 10^((sA - sP)/400)) = p.
#   Quality of serving the alternative relative to the default = (1 - p) / p.
# Part B: Monte Carlo of annual savings for a company sending 1M requests a month, for
#   (1) the per-prompt router (Premium vs Budget) and (2) the switch strategy.
#   Uncertain inputs: which requests arrive (bootstrap of real July battles / real answers),
#   monthly volume, future price changes, and hidden reasoning tokens that Arena does not count.

suppressMessages({library(arrow); library(dplyr); library(ggplot2); library(tidyr)})
set.seed(565)
mm <- read.csv("output/tables/market_map.csv")
pr <- read.csv("data/processed/model_prices.csv")
eligible <- filter(mm, battles >= 300, confidence %in% c("high", "medium"))

retained <- function(sP, sA) { p <- 1 / (1 + 10^((sA - sP) / 400)); (1 - p) / p }
defaults <- c("claude-opus-4-20250514", "claude-sonnet-4-20250514", "gpt-4.1-2025-04-14",
              "chatgpt-4o-latest-20250326", "gemini-2.5-pro", "o3-2025-04-16", "grok-4-0709")
sw <- bind_rows(lapply(defaults, function(dm) {
  d <- filter(mm, model == dm)
  cand <- eligible |> filter(model != dm, cost_1k < d$cost_1k) |>
    mutate(ret_sc = retained(d$score, score), ret_raw = retained(d$score_raw, score_raw)) |>
    filter(ret_sc >= 0.95) |> arrange(cost_1k)
  if (!nrow(cand)) return(tibble(default = dm, default_cost_1k = d$cost_1k, switch_to = "none cheaper"))
  b <- cand[1, ]
  tibble(default = dm, default_score = d$score, default_cost_1k = d$cost_1k,
         switch_to = b$model, switch_score = b$score, switch_cost_1k = b$cost_1k,
         quality_retained_pct = 100 * pmin(b$ret_sc, 9.99), quality_retained_raw_pct = 100 * b$ret_raw,
         savings_pct = 100 * (1 - b$cost_1k / d$cost_1k),
         n_cheaper_options_95 = nrow(cand))
}))
cat("== Switch strategy: cheapest model keeping >= 95% of the default's quality (style-controlled) ==\n")
print(as.data.frame(mutate(sw, across(where(is.double), ~ round(.x, 1)))))
write.csv(sw, "output/tables/switch_strategy.csv", row.names = FALSE)

# ---------------- Monte Carlo ----------------
N <- 10000
reasoning <- function(m) grepl("^o[34]|gemini-2.5|deepseek-r1|grok-4|grok-3-mini|thinking|qwq|magistral|minimax-m1", m)
pin <- setNames(pr$in_per_m, pr$arena_model); pout <- setNames(pr$out_per_m, pr$arena_model)
tp <- readRDS("data/processed/router_test_predictions.rds"); te <- tp$te
rr <- readRDS("data/processed/router_results.rds")$main
# fixed policy chosen on the curve: random forest, send the riskiest 76% to Premium (24% to Budget)
share_prem <- 0.76
send_p <- rank(-tp$p_rf, ties.method = "first") <= round(share_prem * nrow(te))
te$send_p <- send_p

draws <- replicate(N, {
  i <- sample.int(nrow(te), replace = TRUE); b <- te[i, ]
  vol <- runif(1, 0.8, 1.2) * 1e6 * 12                  # requests per year
  price <- runif(1, 0.6, 1.0)                           # list prices fall 0 to 40% over the year
  hid <- runif(1, 1, 3)                                 # hidden reasoning tokens: 1x to 3x visible output
  outp <- b$prem_tokens  * ifelse(reasoning(b$prem_model), hid, 1)
  outc <- b$cheap_tokens * ifelse(reasoning(b$cheap_model), hid, 1)
  cp <- price * (b$prompt_tokens * pin[b$prem_model]  + outp * pout[b$prem_model])  / 1e6
  cc <- price * (b$prompt_tokens * pin[b$cheap_model] + outc * pout[b$cheap_model]) / 1e6
  prem_only <- sum(cp) / nrow(b) * vol
  router <- sum(ifelse(b$send_p, cp, cc)) / nrow(b) * vol
  q_ret <- mean(ifelse(b$send_p, b$s_p, 1 - b$s_p)) / mean(b$s_p)
  c(prem_only = prem_only, router = router, savings = prem_only - router,
    savings_pct = 100 * (1 - router / prem_only), quality_pct = 100 * q_ret)
})
mc <- as.data.frame(t(draws))
qs <- function(x) quantile(x, c(0.05, 0.5, 0.95))
cat("\n== Monte Carlo: per-prompt router, Premium vs Budget, 1M requests/month (", N, "draws) ==\n")
print(round(sapply(mc, qs), 1))

# Switch strategy Monte Carlo for the most common enterprise default in the table with a valid switch.
# Uses each model's real answer lengths from the English single-turn sample.
base <- read_parquet("data/processed/router_base.parquet")
ans <- bind_rows(transmute(base, model = model_a, p_tok = prompt_tokens, r_tok = tokens_a),
                 transmute(base, model = model_b, p_tok = prompt_tokens, r_tok = tokens_b))
mc_switch <- function(from, to) {
  a <- filter(ans, model == from); b <- filter(ans, model == to)
  sc <- filter(mm, model %in% c(from, to)); sP <- sc$score[sc$model == from]; sA <- sc$score[sc$model == to]
  out <- replicate(N, {
    vol <- runif(1, 0.8, 1.2) * 12e6; price <- runif(1, 0.6, 1.0); hid <- runif(1, 1, 3)
    x <- a[sample.int(nrow(a), 2000, TRUE), ]; y <- b[sample.int(nrow(b), 2000, TRUE), ]
    ca <- price * mean(x$p_tok * pin[from] + x$r_tok * ifelse(reasoning(from), hid, 1) * pout[from]) / 1e6
    cb <- price * mean(x$p_tok * pin[to]   + y$r_tok * ifelse(reasoning(to), hid, 1) * pout[to]) / 1e6
    sd_gap <- rnorm(1, sA - sP, sqrt(sc$se[1]^2 + sc$se[2]^2 + 15^2))   # score uncertainty
    c(default = ca * vol, switched = cb * vol, savings = (ca - cb) * vol, savings_pct = 100 * (1 - cb / ca),
      quality_pct = 100 * retained(0, sd_gap))
  })
  as.data.frame(t(out))
}
sw_ok <- filter(sw, switch_to != "none cheaper")
pick <- sw_ok[sw_ok$default %in% c("claude-sonnet-4-20250514", "gpt-4.1-2025-04-14", "claude-opus-4-20250514"), ]
mcs <- lapply(seq_len(nrow(pick)), function(j) mc_switch(pick$default[j], pick$switch_to[j]))
names(mcs) <- paste(pick$default, "->", pick$switch_to)
for (n in names(mcs)) { cat("\n== Monte Carlo: switch", n, "==\n"); print(round(sapply(mcs[[n]], qs), 1)) }

summ <- bind_rows(
  tibble(strategy = "Router: Premium vs Budget (24% to Budget)", stat = c("p05","p50","p95"),
         annual_savings = qs(mc$savings), savings_pct = qs(mc$savings_pct), quality_pct = qs(mc$quality_pct),
         premium_only_spend = qs(mc$prem_only)),
  bind_rows(lapply(names(mcs), function(n) tibble(strategy = paste("Switch:", n), stat = c("p05","p50","p95"),
         annual_savings = qs(mcs[[n]]$savings), savings_pct = qs(mcs[[n]]$savings_pct),
         quality_pct = qs(mcs[[n]]$quality_pct), premium_only_spend = qs(mcs[[n]]$default)))))
write.csv(summ, "output/tables/monte_carlo_summary.csv", row.names = FALSE)
saveRDS(list(router = mc, switch = mcs), "data/processed/monte_carlo_draws.rds")

# Chart: distribution of annual savings
dd <- bind_rows(tibble(strategy = "Per-prompt router\n(Premium vs Budget)", savings = mc$savings),
                bind_rows(lapply(names(mcs), function(n) tibble(strategy = paste0("Switch default:\n", sub(" -> ", "\nto ", n)), savings = mcs[[n]]$savings))))
dd$strategy <- gsub("-20[0-9]{6}|-2025-0[0-9]-[0-9]{2}|-0711-preview", "", dd$strategy)
lv <- dd |> group_by(strategy) |> summarise(m = median(savings)) |> arrange(m) |> pull(strategy)
dd$strategy <- factor(dd$strategy, levels = lv)
st <- dd |> group_by(strategy) |> summarise(lo = quantile(savings, .05), mid = median(savings), hi = quantile(savings, .95))
g <- ggplot(dd, aes(savings / 1000, strategy)) +
  geom_violin(fill = "#2a78d6", colour = NA, alpha = 0.25, scale = "width") +
  geom_errorbarh(data = st, aes(xmin = lo / 1000, xmax = hi / 1000, y = strategy), inherit.aes = FALSE, height = 0.15, colour = "#2a78d6") +
  geom_point(data = st, aes(mid / 1000, strategy), inherit.aes = FALSE, colour = "#2a78d6", size = 3) +
  geom_text(data = st, aes(hi / 1000, strategy, label = sprintf("$%sK  ($%sK to $%sK)", round(mid / 1000), round(lo / 1000), round(hi / 1000))),
            inherit.aes = FALSE, hjust = -0.1, size = 3.2) +
  scale_x_continuous(labels = function(x) paste0("$", x, "K"), expand = expansion(mult = c(0.02, 0.45))) +
  labs(title = "Annual savings for a company with 1M AI requests a month",
       subtitle = "10,000 Monte Carlo draws. Dot = median, bar = 90% range.",
       x = "Annual savings vs. staying on the default", y = NULL) +
  theme_minimal(base_size = 11) + theme(panel.grid.minor = element_blank(), panel.grid.major.y = element_blank())
ggsave("output/figures/08_monte_carlo_savings.png", g, width = 9, height = 4.8, dpi = 200, bg = "white")
cat("\nSaved Monte Carlo outputs.\n")
