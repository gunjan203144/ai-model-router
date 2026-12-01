# 01_build_votes.R
# Flatten the raw Arena files into one row per vote.
# Keeps: vote outcome, models, date, prompt-only features (for the router),
# and response style counts (ONLY for the length-bias check, never as router inputs).
# Drops: full response text (too large, and the router must not see answers).
# Output: data/processed/votes.parquet and data/processed/prompts.parquet

suppressMessages({library(arrow); library(dplyr)})
raw_dir <- "data/raw/arena"
files <- list.files(raw_dir, pattern = "\\.parquet$", full.names = TRUE)

first_prompt <- function(conv) {
  # conv = one conversation: a table of turns (role, content); content = table of parts (type, text)
  if (is.null(conv) || nrow(conv) == 0) return(NA_character_)
  u <- which(conv$role == "user")[1]
  if (is.na(u)) return(NA_character_)
  parts <- conv$content[[u]]
  txt <- parts$text[parts$type == "text"]
  if (length(txt) == 0) NA_character_ else paste(txt, collapse = "\n")
}
nz <- function(x) ifelse(is.na(x), 0L, x)

out <- list(); prompts <- list()
for (f in files) {
  cat("Reading", basename(f), "\n")
  t <- read_parquet(f)
  t$conversation_b <- NULL; t$full_conversation <- NULL
  if (f == files[1]) print(names(t))
  m  <- t$conv_metadata
  ct <- t$category_tag
  cr <- ct$`criteria_v0.1`
  d <- tibble(
    id = t$id, model_a = t$model_a, model_b = t$model_b, winner = t$winner,
    session_id = t$evaluation_session_id, eval_order = t$evaluation_order,
    timestamp = t$timestamp, language = t$language, is_code = t$is_code,
    turns = m$turns, prompt_tokens = m$sum_user_tokens,
    # prompt-type tags (computed from the prompt by the dataset authors)
    crit_complexity = cr$complexity, crit_creativity = cr$creativity,
    crit_domain = cr$domain_knowledge, crit_problem = cr$problem_solving,
    crit_realworld = cr$real_world, crit_specificity = cr$specificity,
    crit_technical = cr$technical_accuracy,
    is_creative_writing = ct$`creative_writing_v0.1`$creative_writing,
    is_instruction_following = ct$`if_v0.1`$`if`, if_score = ct$`if_v0.1`$score,
    is_math = ct$`math_v0.1`$math,
    # response style (length-bias check only)
    tokens_a = m$sum_assistant_a_tokens, tokens_b = m$sum_assistant_b_tokens,
    headers_a = nz(m$header_count_a$h1)+nz(m$header_count_a$h2)+nz(m$header_count_a$h3)+nz(m$header_count_a$h4)+nz(m$header_count_a$h5)+nz(m$header_count_a$h6),
    headers_b = nz(m$header_count_b$h1)+nz(m$header_count_b$h2)+nz(m$header_count_b$h3)+nz(m$header_count_b$h4)+nz(m$header_count_b$h5)+nz(m$header_count_b$h6),
    lists_a = nz(m$list_count_a$ordered)+nz(m$list_count_a$unordered),
    lists_b = nz(m$list_count_b$ordered)+nz(m$list_count_b$unordered),
    bold_a = nz(m$bold_count_a$`**`)+nz(m$bold_count_a$`__`),
    bold_b = nz(m$bold_count_b$`**`)+nz(m$bold_count_b$`__`)
  )
  prompts[[f]] <- tibble(id = t$id, prompt = vapply(t$conversation_a, first_prompt, character(1)))
  out[[f]] <- d
  rm(t); gc(verbose = FALSE)
}
votes <- bind_rows(out); pr <- bind_rows(prompts)
votes$prompt_chars <- nchar(pr$prompt[match(votes$id, pr$id)])
votes$month <- format(votes$timestamp, "%Y-%m")

write_parquet(votes, "data/processed/votes.parquet")
write_parquet(pr, "data/processed/prompts.parquet")
cat("Saved", nrow(votes), "votes and", nrow(pr), "prompts\n")
