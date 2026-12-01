# 05_router.R
# The router: for a prompt, predict whether the Premium answer will be strictly better
# than the Budget answer. If yes, pay for Premium; if not, the cheap answer is good enough.
#
# Data: English single-turn battles between a Premium-tier model and a Budget-tier model
#   (tiers from 03_market_map.R). Ties and "both bad" are KEPT: they mean the cheap answer
#   was as good as the premium one.
# Target y = 1 if the Premium answer won, 0 if tie / both bad / Budget won.
# Quality score of an answer we serve: 1 = it won, 0.5 = tie or both bad, 0 = it lost.
# Train: April to June 2025. Test: July 2025 (never used for fitting or tuning).
# Inputs: prompt-only features (features.R) + prompt cluster. Never the answers.
# Models: logistic regression, CART, random forest (course order).
# Run for the main pair (Premium vs Budget) and a robustness pair (Premium vs Mid).

suppressMessages({library(arrow); library(dplyr); library(ggplot2); library(rpart); library(rpart.plot)
                  library(randomForest); library(pROC); library(tidyr)})
source("R/features.R")
set.seed(565)
base <- read_parquet("data/processed/router_base.parquet")
mm <- read.csv("output/tables/market_map.csv")
pr <- read.csv("data/processed/model_prices.csv")
tier <- setNames(as.character(mm$tier), mm$model)
pin <- setNames(pr$in_per_m, pr$arena_model); pout <- setNames(pr$out_per_m, pr$arena_model)
feat <- c(tag_cols, names(text_features("x")), "cluster_f")
fml <- as.formula(paste("y ~", paste(feat, collapse = " + ")))

make_pair <- function(cheap_tier) {
  d <- base |> mutate(ta = tier[model_a], tb = tier[model_b]) |>
    filter((ta == "Premium" & tb == cheap_tier) | (tb == "Premium" & ta == cheap_tier))
  pa <- d$ta == "Premium"
  d |> mutate(
    prem_model  = ifelse(pa, model_a, model_b), cheap_model = ifelse(pa, model_b, model_a),
    prem_tokens = ifelse(pa, tokens_a, tokens_b), cheap_tokens = ifelse(pa, tokens_b, tokens_a),
    s_p = case_when(winner %in% c("tie", "both_bad") ~ 0.5,
                    (winner == "model_a") == pa ~ 1, TRUE ~ 0),
    y = as.integer(s_p == 1),
    cost_p = (prompt_tokens * pin[prem_model]  + prem_tokens  * pout[prem_model])  / 1e6,
    cost_c = (prompt_tokens * pin[cheap_model] + cheap_tokens * pout[cheap_model]) / 1e6,
    cluster_f = factor(cluster_name),
    train = month != "2025-07") |>
    filter(!is.na(cost_p), !is.na(cost_c))
}

# Cost-quality curve: send the top share f of prompts (by score) to Premium
curve_for <- function(score, te, label) {
  o <- order(-score); n <- nrow(te)
  bind_rows(lapply(seq(0, 1, by = 0.01), function(f) {
    send <- rep(FALSE, n); send[o[seq_len(round(f * n))]] <- TRUE
    tibble(method = label, share_premium = f,
           quality = mean(ifelse(send, te$s_p, 1 - te$s_p)),
           cost = mean(ifelse(send, te$cost_p, te$cost_c)))
  }))
}

run_pair <- function(cheap_tier, save_models = FALSE) {
  tag <- tolower(cheap_tier)
  d <- make_pair(cheap_tier); tr <- d[d$train, ]; te <- d[!d$train, ]
  cat("\n\n================ Premium vs", cheap_tier, "================\n")
  cat("Train battles:", nrow(tr), " Test battles (July):", nrow(te), "\n")
  cat("Outcome shares (all months): premium wins", round(mean(d$s_p == 1), 3),
      " tie/both bad", round(mean(d$s_p == 0.5), 3), " cheap wins", round(mean(d$s_p == 0), 3), "\n")
  cat("Mean answer tokens: premium", round(mean(d$prem_tokens, na.rm = TRUE)), " cheap", round(mean(d$cheap_tokens, na.rm = TRUE)), "\n")

  # ---- 1. Logistic regression ----
  lg <- glm(fml, data = tr, family = binomial)
  co <- summary(lg)$coefficients
  cat("\nLogistic regression: significant terms (p < 0.05)\n")
  print(round(co[co[, 4] < 0.05, , drop = FALSE], 3))
  p_lg <- predict(lg, te, type = "response")

  # ---- 2. CART (10-fold cross-validation picks the size) ----
  ct <- rpart(fml, data = tr, method = "class", cp = 0.0005, minbucket = 50, xval = 10)
  best_cp <- ct$cptable[which.min(ct$cptable[, "xerror"]), "CP"]
  ct_p <- prune(ct, cp = best_cp)
  # for explanation we also keep a readable small tree (at most 4 splits)
  small_cp <- ct$cptable[max(which(ct$cptable[, "nsplit"] <= 4)), "CP"]
  ct_s <- prune(ct, cp = small_cp)
  cat("\nCART: CV-best tree has", max(ct_p$cptable[, "nsplit"]), "splits\n")
  p_ct <- if (nrow(ct_p$frame) > 1) predict(ct_p, te)[, "1"] else predict(ct_s, te)[, "1"]

  # ---- 3. Random forest ----
  rf <- randomForest(fml, data = mutate(tr, y = factor(y)), ntree = 500, nodesize = 25, importance = TRUE)
  p_rf <- predict(rf, mutate(te, y = factor(y)), type = "prob")[, "1"]

  # ---- Rule of thumb: "hard prompts go to Premium" (code, math, or complex + technical) ----
  rule <- with(te, as.integer(is_code == 1 | is_math == 1 | (crit_complexity == 1 & crit_technical == 1)))

  # ---- Test-set accuracy and AUC ----
  base_rate <- mean(tr$y)
  acc <- function(p, t = 0.5) mean((p > t) == (te$y == 1))
  res <- tibble(
    model = c("Baseline (always predict majority)", "Rule of thumb", "Logistic regression", "CART", "Random forest"),
    test_auc = c(0.5, as.numeric(auc(te$y, rule, quiet = TRUE)), as.numeric(auc(te$y, p_lg, quiet = TRUE)),
                 as.numeric(auc(te$y, p_ct, quiet = TRUE)), as.numeric(auc(te$y, p_rf, quiet = TRUE))),
    test_accuracy = c(mean(te$y == (base_rate > 0.5)), mean(rule == te$y), acc(p_lg), acc(p_ct), acc(p_rf)))
  cat("\nTest month (July) performance:\n"); print(as.data.frame(mutate(res, across(where(is.double), ~ round(.x, 3)))))
  write.csv(res, sprintf("output/tables/router_performance_%s.csv", tag), row.names = FALSE)

  # ---- Cost-quality curves ----
  Qp <- mean(te$s_p); Qc <- mean(1 - te$s_p); Cp <- mean(te$cost_p); Cc <- mean(te$cost_c)
  cat(sprintf("\nTest: premium-only quality %.3f, cheap-only %.3f (= %.1f%% of premium); cost per 1k: premium $%.2f, cheap $%.2f (%.0fx)\n",
              Qp, Qc, 100 * Qc / Qp, 1000 * Cp, 1000 * Cc, Cp / Cc))
  rand <- tibble(method = "Random", share_premium = seq(0, 1, 0.01)) |>
    mutate(quality = share_premium * Qp + (1 - share_premium) * Qc, cost = share_premium * Cp + (1 - share_premium) * Cc)
  oracle_score <- te$s_p + runif(nrow(te), 0, 0.01)
  curves <- bind_rows(
    rand,
    curve_for(oracle_score, te, "Perfect hindsight (upper bound)"),
    curve_for(p_lg, te, "Logistic regression"),
    curve_for(p_ct + runif(nrow(te), 0, 1e-6), te, "CART"),
    curve_for(p_rf, te, "Random forest"),
    curve_for(te$log_words + runif(nrow(te), 0, 1e-6), te, "Rule: longest prompts to Premium")) |>
    mutate(quality_pct = 100 * quality / Qp, cost_pct = 100 * cost / Cp, savings_pct = 100 - cost_pct)
  rule_pt <- tibble(method = "Rule: code/math/complex to Premium", share_premium = mean(rule),
                    quality = mean(ifelse(rule == 1, te$s_p, 1 - te$s_p)), cost = mean(ifelse(rule == 1, te$cost_p, te$cost_c))) |>
    mutate(quality_pct = 100 * quality / Qp, cost_pct = 100 * cost / Cp, savings_pct = 100 - cost_pct)
  curves <- bind_rows(curves, rule_pt)
  write.csv(curves, sprintf("output/tables/cost_quality_curves_%s.csv", tag), row.names = FALSE)

  hyp <- curves |> filter(quality_pct >= 95) |> group_by(method) |>
    slice_max(savings_pct, n = 1, with_ties = FALSE) |>
    select(method, share_premium, quality_pct, savings_pct) |> arrange(desc(savings_pct))
  cat("\nMost savings while keeping at least 95% of premium quality (July test):\n")
  print(as.data.frame(mutate(hyp, across(where(is.double), ~ round(.x, 2)))))
  write.csv(hyp, sprintf("output/tables/hypothesis_test_%s.csv", tag), row.names = FALSE)

  # ---- Where quality peaks: the router can BEAT premium-only (cheap wins some prompts) ----
  peak <- curves |> filter(method %in% c("Logistic regression", "Random forest", "CART")) |>
    group_by(method) |> slice_max(quality_pct, n = 1, with_ties = FALSE)
  cat("\nPeak quality on each router curve:\n"); print(as.data.frame(mutate(peak, across(where(is.double), ~ round(.x, 2)))))

  # ---- Professor's mirror question: a cheap-only company upgrades its riskiest prompts ----
  best_lab <- res$model[which.max(res$test_auc[3:5]) + 2]
  bc <- filter(curves, method == best_lab)
  mirror <- bc |> filter(share_premium %in% c(0, 0.1, 0.2, 0.3, 0.5, 1)) |>
    mutate(gap_closed_pct = 100 * (quality - Qc) / (Qp - Qc), cost_vs_cheap_x = cost / Cc) |>
    select(share_premium, quality_pct, gap_closed_pct, cost_vs_cheap_x, savings_pct)
  rnd <- rand |> filter(share_premium %in% c(0.1, 0.2, 0.3)) |> mutate(gap_closed_pct = 100 * (quality - Qc) / (Qp - Qc))
  cat("\nMirror question (start cheap-only, upgrade the top share chosen by", best_lab, "):\n")
  print(as.data.frame(mutate(mirror, across(where(is.double), ~ round(.x, 2)))))
  cat("Random upgrading closes the same share of the gap as the share upgraded:", paste(round(rnd$gap_closed_pct), collapse = ", "), "%\n")
  write.csv(mirror, sprintf("output/tables/mirror_cheap_only_%s.csv", tag), row.names = FALSE)

  # ---- Cluster view: where does premium matter? (training months) ----
  cv <- tr |> group_by(cluster_name) |> summarise(battles = n(), premium_strict_win = mean(y),
        cheap_good_enough = 1 - mean(y), .groups = "drop") |> arrange(desc(premium_strict_win))
  cat("\nPremium strict-win rate by prompt type (train):\n"); print(as.data.frame(mutate(cv, across(where(is.double), ~ round(.x, 3)))))
  write.csv(cv, sprintf("output/tables/cluster_premium_need_%s.csv", tag), row.names = FALSE)

  imp <- importance(rf, type = 1) |> as.data.frame() |> tibble::rownames_to_column("feature") |>
    arrange(desc(MeanDecreaseAccuracy))
  cat("\nRandom forest variable importance (top 10):\n"); print(head(imp, 10))
  write.csv(imp, sprintf("output/tables/rf_importance_%s.csv", tag), row.names = FALSE)

  if (save_models) {
    png("output/figures/05_cart_tree.png", width = 2000, height = 1200, res = 220)
    rpart.plot(ct_s, type = 4, extra = 106, box.palette = "BuBn", branch.lty = 1, shadow.col = 0,
               main = "CART router (readable version, at most 4 splits): share where Premium wins")
    dev.off()
    saveRDS(list(logit = lg, cart = ct_s, rf = rf, feat = feat, levels = levels(tr$cluster_f), base_rate = base_rate,
                 prem_cost = Cp, cheap_cost = Cc, Qp = Qp, Qc = Qc,
                 prem_models = sort(unique(d$prem_model)), cheap_models = sort(unique(d$cheap_model))),
            "shiny/router_models.rds")
    saveRDS(list(te = te, p_lg = p_lg, p_ct = p_ct, p_rf = p_rf, rule = rule, best = best_lab),
            "data/processed/router_test_predictions.rds")
    # ROC chart
    rocs <- bind_rows(lapply(list(`Logistic regression` = p_lg, CART = p_ct, `Random forest` = p_rf), function(p) {
      r <- roc(te$y, p, quiet = TRUE); tibble(fpr = 1 - r$specificities, tpr = r$sensitivities) }), .id = "model")
    lab <- res |> filter(model %in% unique(rocs$model)) |> mutate(lbl = sprintf("%s (AUC %.3f)", model, test_auc))
    rocs$model <- factor(rocs$model, levels = lab$model, labels = lab$lbl)
    g <- ggplot(rocs, aes(fpr, tpr, colour = model)) + geom_abline(linetype = "dashed", colour = "#9a9893") +
      geom_line(linewidth = 0.8) + coord_equal() +
      scale_colour_manual(values = c("#2a78d6", "#eb6834", "#1baf7a"), name = NULL) +
      labs(title = "Router ROC on the unseen July test month", x = "False positive rate", y = "True positive rate") +
      theme_minimal(base_size = 11) + theme(legend.position = c(0.68, 0.18), panel.grid.minor = element_blank())
    ggsave("output/figures/06_router_roc.png", g, width = 6, height = 5.5, dpi = 200, bg = "white")
    # Importance chart
    g <- ggplot(head(imp, 12), aes(reorder(feature, MeanDecreaseAccuracy), MeanDecreaseAccuracy)) +
      geom_col(fill = "#2a78d6", width = 0.6) + coord_flip() +
      labs(title = "What the random forest uses most", x = NULL, y = "Mean decrease in accuracy") +
      theme_minimal(base_size = 11) + theme(panel.grid.minor = element_blank(), panel.grid.major.y = element_blank())
    ggsave("output/figures/07_rf_importance.png", g, width = 6.5, height = 4.5, dpi = 200, bg = "white")
    # Cluster chart
    g <- ggplot(cv, aes(reorder(cluster_name, premium_strict_win), premium_strict_win)) +
      geom_col(fill = "#2a78d6", width = 0.6) +
      geom_text(aes(label = sprintf("%.0f%%", 100 * premium_strict_win)), hjust = -0.2, size = 3.5) +
      coord_flip() + scale_y_continuous(labels = scales::percent, limits = c(0, max(cv$premium_strict_win) * 1.2)) +
      labs(title = "How often Premium is strictly better, by prompt type",
           subtitle = "Premium vs Budget battles, April to June. The rest of the time the cheap answer was as good or better.",
           x = NULL, y = "Premium strict-win rate") +
      theme_minimal(base_size = 11) + theme(panel.grid.minor = element_blank(), panel.grid.major.y = element_blank())
    ggsave("output/figures/04_cluster_premium_need.png", g, width = 8, height = 4.2, dpi = 200, bg = "white")
  }
  list(curves = curves, res = res, hyp = hyp, Qp = Qp, Qc = Qc, Cp = Cp, Cc = Cc, best = best_lab)
}

main <- run_pair("Budget", save_models = TRUE)
robust <- run_pair("Mid")
saveRDS(list(main = main, robust = robust), "data/processed/router_results.rds")

# ---- Main cost-quality chart ----
cv <- main$curves |> filter(method %in% c("Random", "Perfect hindsight (upper bound)", main$best, "Rule: longest prompts to Premium"))
pt <- main$curves |> filter(method == "Rule: code/math/complex to Premium" |
                            (method == main$best & share_premium %in% c(0, 1)))
cols <- setNames(c("#9a9893", "#1baf7a", "#2a78d6", "#eb6834"),
                 c("Random", "Perfect hindsight (upper bound)", main$best, "Rule: longest prompts to Premium"))
g <- ggplot(cv, aes(cost_pct, quality_pct, colour = method)) +
  geom_hline(yintercept = 95, linetype = "dotted", colour = "#52514e") +
  geom_vline(xintercept = 60, linetype = "dotted", colour = "#52514e") +
  annotate("text", x = 2, y = 95.8, label = "95% of premium quality", hjust = 0, size = 3, colour = "#52514e") +
  annotate("text", x = 61, y = 62, label = "40% savings", hjust = 0, size = 3, colour = "#52514e") +
  geom_line(aes(linetype = method == "Random"), linewidth = 0.9, show.legend = FALSE) +
  geom_line(linewidth = 0.9) +
  geom_point(data = filter(main$curves, method == "Rule: code/math/complex to Premium"), colour = "#0b0b0b", size = 3, shape = 17) +
  annotate("text", x = pt$cost_pct[pt$method == "Rule: code/math/complex to Premium"] + 2,
           y = pt$quality_pct[pt$method == "Rule: code/math/complex to Premium"] - 1.5,
           label = "Rule: code/math/complex\nto Premium", hjust = 0, size = 3) +
  annotate("text", x = 100, y = 100, label = "Premium only", hjust = 1.1, vjust = -0.6, size = 3) +
  annotate("text", x = 0, y = 100 * main$Qc / main$Qp, label = "Budget only", hjust = -0.1, vjust = 1.6, size = 3) +
  scale_colour_manual(values = cols, name = NULL) + guides(linetype = "none") +
  labs(title = "Cost vs quality on the unseen July month (Premium vs Budget)",
       subtitle = "Quality = share of human votes the served answer wins (tie = half). Both axes are % of premium-only.",
       x = "Cost (% of premium-only spend)", y = "Quality (% of premium-only)") +
  theme_minimal(base_size = 11) + theme(legend.position = "top", panel.grid.minor = element_blank())
ggsave("output/figures/03_cost_quality_curve.png", g, width = 9, height = 6, dpi = 200, bg = "white")
cat("\nSaved charts.\n")
