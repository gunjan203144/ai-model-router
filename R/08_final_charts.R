# 08_final_charts.R
# Final, slide-ready versions of the cost-quality curve and the Monte Carlo chart
# (overwrites the draft versions saved by 05 and 06). Run after 05, 06 and 07.

suppressMessages({library(dplyr); library(ggplot2)})
cv <- read.csv("output/tables/cost_quality_curves_budget.csv")
rr <- readRDS("data/processed/router_results.rds")$main
keep <- c("Random", "Random forest", "Logistic regression", "Rule: longest prompts to Premium")
d <- filter(cv, method %in% keep)
d$method <- factor(d$method, levels = keep)
op <- filter(cv, method == "Random forest", abs(share_premium - 0.76) < 1e-9)
rule <- filter(cv, method == "Rule: code/math/complex to Premium")
cols <- c("Random" = "#9a9893", "Random forest" = "#2a78d6", "Logistic regression" = "#6250d6",
          "Rule: longest prompts to Premium" = "#eb6834")
g <- ggplot(d, aes(cost_pct, quality_pct, colour = method)) +
  annotate("rect", xmin = 0, xmax = 60, ymin = 95, ymax = 102, fill = "#1baf7a", alpha = 0.08) +
  annotate("text", x = 1, y = 101.2, label = "Target zone: at least 95% quality and at least 40% savings",
           hjust = 0, size = 3.2, colour = "#0b0b0b") +
  geom_hline(yintercept = 95, linetype = "dotted", colour = "#52514e") +
  geom_line(linewidth = 0.9) +
  geom_point(data = rule, colour = "#0b0b0b", size = 3, shape = 17) +
  annotate("text", x = rule$cost_pct + 1.5, y = rule$quality_pct - 6, label = "Rule: code, math or complex\nprompts to Premium",
           hjust = 0, size = 3) +
  annotate("segment", x = rule$cost_pct + 1.5, xend = rule$cost_pct + 0.3, y = rule$quality_pct - 4.4,
           yend = rule$quality_pct - 0.7, linewidth = 0.3) +
  geom_point(data = op, colour = "#2a78d6", size = 4) +
  annotate("label", x = op$cost_pct - 2, y = op$quality_pct + 2.4,
           label = sprintf("Router: 24%% of prompts to Budget\n%.0f%% savings, %.1f%% quality", op$savings_pct, op$quality_pct),
           hjust = 1, size = 3) +
  annotate("text", x = 100, y = 100, label = "Premium only", hjust = 1, vjust = -0.8, size = 3) +
  annotate("text", x = 3.5, y = 100 * rr$Qc / rr$Qp, label = "Budget only", hjust = 0, vjust = 1.8, size = 3) +
  scale_colour_manual(values = cols, name = NULL) +
  scale_x_continuous(limits = c(0, 101), breaks = seq(0, 100, 20)) +
  scale_y_continuous(limits = c(62, 102), breaks = seq(65, 100, 5)) +
  labs(title = "The router beats random routing, but stays far from the 40% savings target",
       subtitle = "Unseen July test month, Premium vs Budget battles. Quality = share of votes the served answer wins (tie = half).\nPerfect hindsight (not shown) would reach 95% quality at 79% savings.",
       x = "Cost (% of premium-only spend)", y = "Quality (% of premium-only)") +
  theme_minimal(base_size = 11) + theme(legend.position = "top", panel.grid.minor = element_blank(),
                                        plot.title = element_text(face = "bold"))
ggsave("output/figures/03_cost_quality_curve.png", g, width = 9.5, height = 6, dpi = 200, bg = "white")

# ---- Monte Carlo chart ----
mcd <- readRDS("data/processed/monte_carlo_draws.rds")
short <- function(x) {
  x <- gsub("-20[0-9]{6}|-2025-0[0-9]-[0-9]{2}|-0711-preview|-preview-06-17-thinking|-a22b-no-thinking", "", x)
  sub(" -> ", " to ", x)
}
dd <- bind_rows(tibble(strategy = "Per-prompt router (Premium vs Budget)", savings = mcd$router$savings),
                bind_rows(lapply(names(mcd$switch), function(n) tibble(strategy = paste("Switch", short(n)), savings = mcd$switch[[n]]$savings))))
st <- dd |> group_by(strategy) |> summarise(lo = quantile(savings, .05), mid = median(savings), hi = quantile(savings, .95)) |> arrange(mid)
dd$strategy <- factor(dd$strategy, levels = st$strategy); st$strategy <- factor(st$strategy, levels = st$strategy)
g <- ggplot(dd, aes(savings / 1000, strategy)) +
  geom_violin(fill = "#2a78d6", colour = NA, alpha = 0.22, scale = "width", width = 0.7) +
  geom_errorbar(data = st, aes(xmin = lo / 1000, xmax = hi / 1000, y = strategy), inherit.aes = FALSE,
                width = 0.15, colour = "#2a78d6", orientation = "y") +
  geom_point(data = st, aes(mid / 1000, strategy), inherit.aes = FALSE, colour = "#2a78d6", size = 3) +
  geom_text(data = st, aes(hi / 1000, strategy, label = sprintf("$%sK  (90%% range $%sK to $%sK)", round(mid / 1000), round(lo / 1000), round(hi / 1000))),
            inherit.aes = FALSE, hjust = -0.08, size = 3.2) +
  scale_x_continuous(labels = function(x) paste0("$", x, "K"), limits = c(0, 750), breaks = seq(0, 500, 100)) +
  labs(title = "Annual savings for a company with 1M AI requests a month",
       subtitle = "10,000 Monte Carlo draws varying the request mix, volume (0.8M to 1.2M a month),
price cuts (0 to 40%) and hidden reasoning tokens (1x to 3x).",
       x = "Annual savings vs. staying on the default setup", y = NULL) +
  theme_minimal(base_size = 11) + theme(panel.grid.minor = element_blank(), panel.grid.major.y = element_blank(),
                                        plot.title = element_text(face = "bold"), plot.title.position = "plot")
ggsave("output/figures/08_monte_carlo_savings.png", g, width = 10, height = 4.6, dpi = 200, bg = "white")
cat("Saved final charts\n")

# ---- Cluster chart (final) ----
cvn <- read.csv("output/tables/cluster_premium_need_budget.csv")
g <- ggplot(cvn, aes(reorder(cluster_name, premium_strict_win), premium_strict_win)) +
  geom_col(fill = "#2a78d6", width = 0.6) +
  geom_text(aes(label = sprintf("%.0f%%  (n = %s)", 100 * premium_strict_win, format(battles, big.mark = ","))), hjust = -0.1, size = 3.4) +
  coord_flip() + scale_y_continuous(labels = scales::percent, limits = c(0, 0.7)) +
  labs(title = "Premium is strictly better only about half the time, in every prompt type",
       subtitle = "Premium vs Budget battles, April to June. Otherwise the cheap answer tied or won.",
       x = NULL, y = "Share of battles where the Premium answer won") +
  theme_minimal(base_size = 11) + theme(panel.grid.minor = element_blank(), panel.grid.major.y = element_blank(),
                                        plot.title = element_text(face = "bold"), plot.title.position = "plot")
ggsave("output/figures/04_cluster_premium_need.png", g, width = 9, height = 4.2, dpi = 200, bg = "white")

# ---- CART for intuition: forced depth 3 (cross-validation itself chose 0 splits) ----
suppressMessages({library(rpart); library(rpart.plot); library(pROC)})
tp <- readRDS("data/processed/router_test_predictions.rds"); te <- tp$te
source("R/features.R")
base <- arrow::read_parquet("data/processed/router_base.parquet")
mmk <- read.csv("output/tables/market_map.csv"); tier <- setNames(as.character(mmk$tier), mmk$model)
d <- base |> mutate(ta = tier[model_a], tb = tier[model_b]) |>
  filter((ta == "Premium" & tb == "Budget") | (tb == "Premium" & ta == "Budget")) |>
  mutate(pa = ta == "Premium", y = as.integer(winner %in% c("model_a","model_b") & ((winner == "model_a") == pa)),
         cluster_f = factor(cluster_name), train = month != "2025-07")
fml <- as.formula(paste("y ~", paste(c(tag_cols, names(text_features("x")), "cluster_f"), collapse = " + ")))
t3 <- rpart(fml, data = d[d$train, ], method = "class", control = rpart.control(cp = 0, maxdepth = 3, minbucket = 150, xval = 0))
a3 <- as.numeric(auc(d$y[!d$train], predict(t3, d[!d$train, ])[, "1"], quiet = TRUE))
cat("Depth-3 illustration tree, July test AUC:", round(a3, 3), "\n")
png("output/figures/05_cart_tree.png", width = 2400, height = 1300, res = 230)
rpart.plot(t3, type = 2, extra = 107, box.palette = "BuBn", branch.lty = 1, shadow.col = 0, under = TRUE, faclen = 0, varlen = 0, tweak = 1.2,
           main = "")
dev.off()
writeLines(sprintf("depth3_tree_test_auc,%.4f", a3), "output/tables/cart_depth3_auc.csv")

# ---- Files the Shiny demo needs ----
# Router policy: send to Budget when the random forest's chance that Premium wins is below the
# value that sends 24% of July prompts to Budget (the operating point on the cost-quality curve).
# The July scores and the random forest's cost-quality curve let the demo show the share sent to
# Budget, the quality kept and the savings for any cut-off on the slider.
rf_curve <- filter(cv, method == "Random forest") |> select(share_premium, quality_pct, cost, savings_pct)
saveRDS(list(rf_threshold = unname(quantile(tp$p_rf, 0.24)), share_budget = 0.24,
             july_p_rf = sort(unname(tp$p_rf)), rf_curve = rf_curve), "shiny/policy.rds")
file.copy("output/tables/market_map.csv", "shiny/market_map.csv", overwrite = TRUE)
file.copy("R/features.R", "shiny/features.R", overwrite = TRUE)
cat("Saved Shiny demo files\n")
