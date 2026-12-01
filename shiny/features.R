# features.R
# Prompt-only features used by the router (and by the Shiny demo).
# Two kinds:
#   1. Tags from the dataset (computed from the prompt by the dataset authors' classifier).
#   2. Simple text features we compute ourselves from the prompt text.
# Nothing here looks at either model's answer.

tag_cols <- c("crit_complexity","crit_creativity","crit_domain","crit_problem","crit_realworld",
              "crit_specificity","crit_technical","is_creative_writing","is_instruction_following",
              "is_math","is_code")

text_features <- function(prompt) {
  p <- ifelse(is.na(prompt), "", prompt)
  low <- tolower(p)
  has <- function(rx) as.integer(grepl(rx, low, perl = TRUE))
  words <- lengths(regmatches(p, gregexpr("\\S+", p)))
  data.frame(
    log_words    = log1p(words),
    n_lines      = pmin(log1p(lengths(regmatches(p, gregexpr("\n", p)))), 5),
    has_codeblock= as.integer(grepl("```|def |function\\s*\\(|#include|public static|SELECT .* FROM|import \\w+|=>|\\{\\s*\\n", p, perl = TRUE)),
    digit_share  = ifelse(nchar(p) > 0, nchar(gsub("[^0-9]", "", p)) / pmax(nchar(p), 1), 0),
    has_question = as.integer(grepl("?", p, fixed = TRUE)),
    kw_creative  = has("\\b(story|poem|song|lyrics|novel|fiction|character|roleplay|role-play)\\b"),
    kw_explain   = has("^(why|how|what|explain)|\\bexplain\\b|\\bwhy\\b"),
    kw_task      = has("\\b(write|create|generate|draft|make)\\b"),
    kw_edit      = has("\\b(rewrite|rephrase|summari[sz]e|translate|proofread|correct|improve)\\b"),
    kw_math      = has("\\b(prove|proof|equation|integral|derivative|probability|solve|calculate)\\b|[0-9]\\s*[-+*/^=]\\s*[0-9]"),
    kw_reasoning = has("\\b(step by step|puzzle|riddle|logic|trick question)\\b"),
    kw_advice    = has("\\b(should i|recommend|advice|best way|compare|versus|pros and cons)\\b"),
    is_short_chat= as.integer(words <= 4)
  )
}

build_features <- function(df, prompts) {
  tg <- as.data.frame(lapply(df[tag_cols], function(x) as.integer(ifelse(is.na(x), 0, x))))
  cbind(tg, text_features(prompts))
}
