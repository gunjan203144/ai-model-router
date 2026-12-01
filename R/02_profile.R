# 02_profile.R
# First look at the cleaned votes and the price list. Prints a profile and saves
# small tables to output/tables. Nothing here is a final result.

suppressMessages({library(arrow); library(dplyr); library(jsonlite)})
v <- read_parquet("data/processed/votes.parquet")
pct <- function(x) sprintf("%.1f%%", 100 * x)

cat("== Size ==\n"); cat(nrow(v), "votes,", n_distinct(c(v$model_a, v$model_b)), "models\n")
cat("Dates:", format(min(v$timestamp)), "to", format(max(v$timestamp)), "\n")
cat("\n== Votes by month ==\n"); print(count(v, month))
cat("\n== Outcome ==\n"); print(mutate(count(v, winner), share = pct(n / sum(n))))
cat("\n== Top languages ==\n"); print(head(arrange(count(v, language), desc(n)), 8))
cat("\n== Turns ==\n"); print(count(v, turns = pmin(turns, 4)))
cat("\nCode prompts:", pct(mean(v$is_code, na.rm = TRUE)), " Missing prompt text:", sum(is.na(v$prompt_chars)), "\n")
cat("\n== Prompt tag rates ==\n")
tags <- c("crit_complexity","crit_creativity","crit_domain","crit_problem","crit_realworld",
          "crit_specificity","crit_technical","is_creative_writing","is_instruction_following","is_math","is_code")
print(sapply(v[tags], function(x) round(mean(x, na.rm = TRUE), 3)))

# Analysis sample: English, single-turn, decisive (no tie / both_bad)
s <- filter(v, language == "en", turns == 1, winner %in% c("model_a","model_b"))
cat("\n== Analysis sample (English, single turn, decisive) ==\n", nrow(s), "votes\n")
print(count(s, month))

# Quick length-bias check (not a final result)
d <- filter(s, tokens_a != tokens_b)
longer_wins <- with(d, ifelse(tokens_a > tokens_b, winner == "model_a", winner == "model_b"))
cat("\nLonger answer wins:", pct(mean(longer_wins)), "of", nrow(d), "decisive votes\n")

# Models
m <- bind_rows(tibble(model = s$model_a, win = s$winner == "model_a"),
               tibble(model = s$model_b, win = s$winner == "model_b")) |>
  group_by(model) |> summarise(battles = n(), win_rate = mean(win), .groups = "drop") |>
  arrange(desc(win_rate))
write.csv(m, "output/tables/model_win_rates_raw.csv", row.names = FALSE)
cat("\n== Raw win rate by model (top 10 / bottom 5; not adjusted for opponents) ==\n")
print(head(m, 10)); print(tail(m, 5))

# Price list snapshot
or <- fromJSON("data/raw/openrouter/openrouter_models_2026-11-30.json")$data
p <- tibble(or_id = or$id, name = or$name,
            in_per_m = as.numeric(or$pricing$prompt) * 1e6,
            out_per_m = as.numeric(or$pricing$completion) * 1e6,
            context = or$context_length,
            created = as.Date(as.POSIXct(or$created, origin = "1970-01-01")))
write.csv(p, "data/processed/openrouter_prices.csv", row.names = FALSE)
cat("\n== OpenRouter snapshot ==\n", nrow(p), "models; output price per 1M tokens:\n")
print(summary(p$out_per_m[p$out_per_m > 0]))

# Which Arena models have an obvious OpenRouter match?
key <- function(x) gsub("[^a-z0-9]", "", tolower(sub(".*/", "", x)))
m$match <- sapply(key(m$model), function(k) {
  hit <- p$or_id[key(p$or_id) == k]; if (length(hit)) hit[1] else NA })
write.csv(m, "output/tables/model_price_match_auto.csv", row.names = FALSE)
cat("\nAuto-matched to a price:", sum(!is.na(m$match)), "of", nrow(m), "models\n")
print(m$model[is.na(m$match)])
