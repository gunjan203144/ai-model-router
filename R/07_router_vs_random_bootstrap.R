# 07_router_vs_random_bootstrap.R
# Is the router really better than random routing? Same share sent to Premium (76%),
# compare quality on 5,000 bootstrap resamples of the July test battles.
suppressMessages({library(dplyr)})
set.seed(565)
tp <- readRDS("data/processed/router_test_predictions.rds"); te <- tp$te
n <- nrow(te); k <- round(0.76 * n)
res <- t(replicate(5000, {
  i <- sample.int(n, replace = TRUE); b <- te[i, ]
  out <- sapply(list(rf = tp$p_rf[i], logit = tp$p_lg[i]), function(p) {
    send <- rank(-p, ties.method = "random") <= k
    mean(ifelse(send, b$s_p, 1 - b$s_p)) / mean(b$s_p)
  })
  rand <- (0.76 * mean(b$s_p) + 0.24 * mean(1 - b$s_p)) / mean(b$s_p)
  c(out, random = rand, rf_minus_random = out[["rf"]] - rand, logit_minus_random = out[["logit"]] - rand)
}))
print(round(100 * apply(res, 2, quantile, c(0.025, 0.5, 0.975)), 2))
cat("Share of resamples where RF beats random:", mean(res[, "rf_minus_random"] > 0), "\n")
cat("Share of resamples where logit beats random:", mean(res[, "logit_minus_random"] > 0), "\n")
write.csv(as.data.frame(round(100 * apply(res, 2, quantile, c(0.025, 0.5, 0.975)), 2)), "output/tables/router_vs_random_bootstrap.csv")
writeLines(c("metric,value",
  sprintf("rf_beats_random_share,%.4f", mean(res[, "rf_minus_random"] > 0)),
  sprintf("logit_beats_random_share,%.4f", mean(res[, "logit_minus_random"] > 0))),
  "output/tables/router_vs_random_win_share.csv")
