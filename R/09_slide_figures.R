# 09_slide_figures.R
# Presentation versions of the main charts: drawn at the size they appear on a slide, with large,
# dark text so they stay readable on a projector in a bright room. Reads only saved results.
# Run after 08. Output: output/figures/slides/*.png

suppressMessages({library(dplyr); library(ggplot2)})
dir.create("output/figures/slides", showWarnings = FALSE)
ink <- "#111b1f"
th <- function(base = 15) theme_minimal(base_size = base) +
  theme(text = element_text(colour = ink), axis.text = element_text(colour = ink, size = base - 1),
        panel.grid.minor = element_blank(), panel.grid.major = element_line(colour = "#d5d9da", linewidth = 0.4),
        legend.text = element_text(size = base - 1), plot.margin = margin(6, 12, 6, 6))
tier_cols <- c(Premium = "#1f4fa3", Mid = "#c4500f", Budget = "#0b7a52")

# ---- Market map ----
mp <- read.csv("output/tables/market_map.csv")
mp$tier <- factor(mp$tier, levels = c("Premium", "Mid", "Budget"))
short <- c("o3-2025-04-16" = "o3", "o4-mini-2025-04-16" = "o4-mini", "kimi-k2-0711-preview" = "Kimi K2",
           "minimax-m1" = "MiniMax M1", "qwen3-235b-a22b-no-thinking" = "Qwen3-235B",
           "gemini-2.5-flash-lite-preview-06-17-thinking" = "Flash-Lite", "gemma-3-27b-it" = "Gemma 3",
           "claude-opus-4-20250514" = "Claude Opus 4", "gpt-4.1-2025-04-14" = "GPT-4.1",
           "claude-sonnet-4-20250514" = "Claude Sonnet 4", "gemini-2.5-pro" = "Gemini 2.5 Pro")
# label placement chosen by hand so nothing overlaps at slide size: direct labels near the
# frontier, call-out labels (with a line) for the popular premium defaults on the right
pos <- data.frame(short = c("o3", "o4-mini", "Kimi K2", "MiniMax M1", "Qwen3-235B", "Flash-Lite", "Gemma 3", "Gemini 2.5 Pro",
                            "Claude Opus 4", "Claude Sonnet 4", "GPT-4.1"),
                  lx = c(0.8, 0.9, 0.85, 0.85, 0.85, 0.85, 0.82, 0.88, NA, NA, NA),
                  dy = c(0, 12, 8, 10, 0, 13, 10, 4, NA, NA, NA),
                  hj = c(1, 1, 1, 1, 1, 1, 1, 1, 0.5, 0.5, 0.5),
                  cx = c(NA, NA, NA, NA, NA, NA, NA, NA, 20, 14, 3.0),
                  cy = c(NA, NA, NA, NA, NA, NA, NA, NA, 1003, 968, 982))
lab <- filter(mp, model %in% names(short)) |> mutate(short = short[model]) |> left_join(pos, by = "short") |>
  mutate(tx = ifelse(is.na(cx), cost_1k * lx, cx), ty = ifelse(is.na(cy), score + dy, cy))
call <- filter(lab, !is.na(cx))
g <- ggplot(mp, aes(cost_1k, score)) +
  geom_smooth(method = "lm", formula = y ~ x, se = FALSE, colour = "#6b7476", linewidth = 0.9, linetype = "dashed") +
  geom_step(data = filter(mp, frontier), direction = "hv", colour = ink, linewidth = 0.9) +
  geom_segment(data = call, aes(x = tx, y = ty + 5, xend = cost_1k, yend = score), colour = ink, linewidth = 0.4) +
  geom_point(aes(colour = tier), size = 3.6) +
  geom_label(data = lab, aes(x = tx, y = ty, label = short, hjust = hj), size = 4.4, colour = ink, fontface = "bold",
             fill = "white", linewidth = 0, label.padding = unit(0.08, "lines")) +
  scale_x_log10(labels = scales::dollar_format(accuracy = 0.01), breaks = c(0.1, 1, 10)) +
  scale_colour_manual(values = tier_cols, name = NULL) +
  labs(x = "Cost per 1,000 requests (log scale)", y = "Quality score") +
  th() + theme(legend.position = "top", legend.margin = margin(0, 0, 0, 0))
ggsave("output/figures/slides/market_map.png", g, width = 6.3, height = 4.1, dpi = 250, bg = "white")

# ---- Cost-quality curve ----
cv <- read.csv("output/tables/cost_quality_curves_budget.csv")
keep <- c("Random", "Random forest", "Rule: longest prompts to Premium")
d <- filter(cv, method %in% keep) |> mutate(method = factor(recode(method, "Random forest" = "Our router",
  "Rule: longest prompts to Premium" = "Rule: longest prompts"), levels = c("Our router", "Random", "Rule: longest prompts")))
op <- filter(cv, method == "Random forest", abs(share_premium - 0.76) < 1e-9)
g <- ggplot(d, aes(cost_pct, quality_pct, colour = method)) +
  annotate("rect", xmin = 0, xmax = 60, ymin = 95, ymax = 101.5, fill = "#0b7a52", alpha = 0.12) +
  annotate("text", x = 2, y = 99.6, label = "Target: 95%+ quality, 40%+ savings", hjust = 0, size = 4.6, colour = "#0b5c3e", fontface = "bold") +
  geom_hline(yintercept = 95, linetype = "dotted", colour = ink) +
  geom_line(linewidth = 1.5) +
  geom_point(data = op, colour = "#1f4fa3", size = 5) +
  annotate("segment", x = 78, xend = op$cost_pct - 0.3, y = 76, yend = 94.4, colour = ink, linewidth = 0.5) +
  annotate("label", x = 78, y = 74, label = "Router: 18% savings\nat 95.2% quality", hjust = 0.5, size = 4.6, colour = ink) +
  annotate("text", x = 3.5, y = 64.6, label = "Budget only", hjust = 0, size = 4.4, colour = ink) +
  annotate("text", x = 100, y = 102.2, label = "Premium only", hjust = 1, vjust = 0, size = 4.4, colour = ink) +
  scale_colour_manual(values = c("Our router" = "#1f4fa3", "Random" = "#7c8587", "Rule: longest prompts" = "#c4500f"), name = NULL) +
  scale_x_continuous(limits = c(0, 101), breaks = seq(0, 100, 20), labels = function(x) paste0(x, "%")) +
  scale_y_continuous(limits = c(63, 105), breaks = seq(65, 100, 5), labels = function(x) paste0(x, "%")) +
  labs(x = "Cost (share of always-Premium spend)", y = "Quality kept") +
  th() + theme(legend.position = "top", legend.margin = margin(0, 0, 0, 0))
ggsave("output/figures/slides/cost_quality.png", g, width = 6.3, height = 4.1, dpi = 250, bg = "white")

# ---- Monte Carlo ----
mcd <- readRDS("data/processed/monte_carlo_draws.rds")
nice <- function(n) {
  n <- gsub("-20[0-9]{6}|-2025-0[0-9]-[0-9]{2}|-0711-preview|-preview-06-17-thinking|-a22b-no-thinking", "", n)
  n <- sub(" -> ", " to ", n)
  for (p in list(c("claude-opus-4", "Claude Opus 4"), c("claude-sonnet-4", "Claude Sonnet 4"), c("minimax-m1", "MiniMax M1"),
                 c("gemini-2.5-flash-lite", "Gemini Flash-Lite"), c("gpt-4.1", "GPT-4.1"), c("qwen3-235b", "Qwen3-235B")))
    n <- sub(p[1], p[2], n, fixed = TRUE)
  paste("Switch", n)
}
dd <- bind_rows(tibble(strategy = "Router (per prompt)", savings = mcd$router$savings),
                bind_rows(lapply(names(mcd$switch), function(n) tibble(strategy = nice(n), savings = mcd$switch[[n]]$savings))))
st <- dd |> group_by(strategy) |> summarise(lo = quantile(savings, .05), mid = median(savings), hi = quantile(savings, .95)) |> arrange(mid)
dd$strategy <- factor(dd$strategy, levels = st$strategy); st$strategy <- factor(st$strategy, levels = st$strategy)
st$col <- ifelse(st$strategy == "Router (per prompt)", "#c4500f", "#1f4fa3")
g <- ggplot(st, aes(y = strategy)) +
  geom_errorbar(aes(xmin = lo / 1000, xmax = hi / 1000, colour = col), width = 0.25, linewidth = 1.3, orientation = "y") +
  geom_point(aes(x = mid / 1000, colour = col), size = 5.5) +
  geom_text(data = filter(st, hi < 3e5), aes(x = hi / 1000 + 8, label = sprintf("$%sK  ($%sK to $%sK)", round(mid / 1000), round(lo / 1000), round(hi / 1000))),
            hjust = 0, size = 5, colour = ink, fontface = "bold") +
  geom_text(data = filter(st, hi >= 3e5), aes(x = mid / 1000, label = sprintf("$%sK  ($%sK to $%sK)", round(mid / 1000), round(lo / 1000), round(hi / 1000))),
            hjust = 0.5, vjust = -1.1, size = 5, colour = ink, fontface = "bold") +
  scale_colour_identity() +
  scale_x_continuous(labels = function(x) paste0("$", x, "K"), limits = c(0, 520), breaks = seq(0, 500, 100), expand = expansion(mult = c(0.01, 0.02))) +
  labs(x = "Yearly savings at 1M requests a month", y = NULL) +
  th(16) + theme(panel.grid.major.y = element_blank(), axis.text.y = element_text(size = 15, face = "bold"))
ggsave("output/figures/slides/monte_carlo.png", g, width = 9.0, height = 4.0, dpi = 250, bg = "white")
cat("Saved slide figures in output/figures/slides/\n")
