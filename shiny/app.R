# AI Model Router: live demo (OPMGT 565, Project Group 3)
# Type a prompt. The app builds prompt-only features, places the prompt in one of six prompt types,
# and the random forest router estimates the chance that a Premium model's answer would beat a
# Budget model's answer. If that chance is low, the prompt goes to Budget.
# Run from the project folder:  shiny::runApp("shiny")

suppressMessages({library(shiny); library(randomForest)})
source("features.R", local = TRUE)
rt  <- readRDS("router_models.rds")
cl  <- readRDS("clusters.rds")
pol <- readRDS("policy.rds")
mm  <- read.csv("market_map.csv")
cl_names <- c("Math", "Advice and comparison", "Detailed technical questions",
              "Simple chat and quick asks", "Pasted code", "Creative writing")

tag_labels <- c(crit_complexity = "Complex", crit_creativity = "Needs creativity", crit_domain = "Domain knowledge",
                crit_problem = "Problem solving", crit_realworld = "Real-world task", crit_specificity = "Specific request",
                crit_technical = "Technical accuracy", is_creative_writing = "Creative writing",
                is_instruction_following = "Strict instructions", is_math = "Math", is_code = "Code")

# In the dataset these tags come from a classifier. In the demo we guess them from simple
# keyword rules, and the user can correct them with the checkboxes.
guess_tags <- function(p) {
  tf <- text_features(p); w <- expm1(tf$log_words)
  c(crit_complexity = w > 40 || tf$kw_reasoning == 1, crit_creativity = tf$kw_creative == 1,
    crit_domain = w > 12, crit_problem = tf$kw_math == 1 || tf$has_codeblock == 1 || tf$kw_reasoning == 1,
    crit_realworld = tf$kw_task == 1 || tf$kw_advice == 1, crit_specificity = w > 20,
    crit_technical = tf$has_codeblock == 1 || tf$kw_math == 1, is_creative_writing = tf$kw_creative == 1,
    is_instruction_following = grepl("\\b(must|exactly|only|format|words|bullet)\\b", tolower(p)),
    is_math = tf$kw_math == 1, is_code = tf$has_codeblock == 1 || grepl("\\b(code|python|javascript|sql|function|bug)\\b", tolower(p)))
}

examples <- c(
  "Pick an example" = "",
  "Quick translation (goes to Budget)" = "Translate 'good morning' into Spanish.",
  "Greeting (goes to Budget)" = "hi",
  "Creative" = "Write a short poem about a lighthouse keeper who talks to the sea.",
  "Code" = "```python\ndef median(xs):\n    xs.sort()\n    return xs[len(xs)//2]\n```\nThis gives the wrong answer for even-length lists. Fix it and explain why.",
  "Advice" = "Should I choose a fixed or variable rate mortgage in 2025? Compare the pros and cons.",
  "Math" = "Prove that the sum of the first n odd numbers equals n squared.")

ui <- fluidPage(
  tags$head(tags$style(HTML("
    body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;background:#fcfcfb;color:#0b0b0b}
    .card{background:#fff;border:1px solid #e6e5e0;border-radius:10px;padding:16px;margin-bottom:14px}
    .big{font-size:28px;font-weight:700} .muted{color:#52514e;font-size:13px}
    .prem{color:#2a78d6} .bud{color:#118a5f}"))),
  titlePanel("AI Model Router: is the premium model worth it for this prompt?"),
  sidebarLayout(
    sidebarPanel(width = 5,
      selectInput("ex", "Example prompts", examples),
      textAreaInput("prompt", "Your prompt", rows = 7, value = examples[["Code"]]),
      sliderInput("thr", "Send to Budget when the chance Premium wins is below:",
                  min = 0.2, max = 0.7, value = round(pol$rf_threshold, 3), step = 0.005),
      div(class = "muted", sprintf("Default %.3f = the policy tested in the project (24%% of July prompts to Budget, 18%% savings, 95%% quality).", pol$rf_threshold)),
      hr(),
      strong("Prompt tags (guessed from keywords; correct them if needed)"),
      uiOutput("tagbox")
    ),
    mainPanel(width = 7,
      div(class = "card", uiOutput("decision")),
      div(class = "card", uiOutput("why")),
      div(class = "card", strong("Cost of this choice at 1M requests a month (typical answer lengths, 2025 list prices)"), tableOutput("costs")),
      div(class = "card", strong("Market map: the 10 best-value models"), tableOutput("value"))
    )
  )
)

server <- function(input, output, session) {
  observeEvent(input$ex, if (nzchar(input$ex)) updateTextAreaInput(session, "prompt", value = input$ex))
  output$tagbox <- renderUI({
    g <- guess_tags(input$prompt)
    checkboxGroupInput("tags", NULL, choices = setNames(names(tag_labels), tag_labels),
                       selected = names(g)[unlist(g)], inline = TRUE)
  })
  feats <- reactive({
    tf <- text_features(input$prompt)
    tg <- setNames(as.list(as.integer(names(tag_labels) %in% input$tags)), names(tag_labels))
    x <- cbind(as.data.frame(tg), tf)
    z <- (unlist(x[cl$vars]) - cl$mu) / cl$sd
    k <- which.min(colSums((t(cl$centers) - z)^2))
    x$cluster_f <- factor(cl_names[k], levels = rt$levels)
    x
  })
  pr <- reactive({
    x <- feats()
    list(rf = predict(rt$rf, x, type = "prob")[, "1"], lg = predict(rt$logit, x, type = "response"),
         cluster = as.character(x$cluster_f))
  })
  output$decision <- renderUI({
    p <- pr(); to_budget <- p$rf < input$thr
    tagList(
      div(class = "muted", "Router decision"),
      div(class = paste("big", if (to_budget) "bud" else "prem"),
          if (to_budget) "Send to a Budget model" else "Send to a Premium model"),
      div(sprintf("Chance the Premium answer would win: %.0f%% (random forest), %.0f%% (logistic regression). Average in training: %.0f%%.",
                  100 * p$rf, 100 * p$lg, 100 * rt$base_rate)),
      div(class = "muted", sprintf("Prompt type (cluster): %s", p$cluster)))
  })
  output$why <- renderUI({
    x <- feats(); tf <- text_features(input$prompt)
    tagList(strong("What the router sees (prompt only, never the answers)"),
      tags$ul(
        tags$li(sprintf("Length: %d words", round(expm1(tf$log_words)))),
        tags$li(sprintf("Tags on: %s", if (length(input$tags)) paste(tag_labels[input$tags], collapse = ", ") else "none")),
        tags$li(sprintf("Code block: %s; question mark: %s; digits: %.0f%% of characters",
                        ifelse(tf$has_codeblock == 1, "yes", "no"), ifelse(tf$has_question == 1, "yes", "no"), 100 * tf$digit_share))),
      div(class = "muted", "Honest caveat: on the July test month the router's AUC was only 0.53. It beats random routing, but a prompt alone says little about which model people will prefer."))
  })
  output$costs <- renderTable({
    yr <- 12e6
    data.frame(Option = c("Always Premium", "Always Budget", "Router policy (24% Budget)"),
               `Cost per 1,000 requests` = sprintf("$%.2f", 1000 * c(rt$prem_cost, rt$cheap_cost, 0.76 * rt$prem_cost + 0.24 * rt$cheap_cost)),
               `Cost per year` = sprintf("$%s", format(round(yr * c(rt$prem_cost, rt$cheap_cost, 0.76 * rt$prem_cost + 0.24 * rt$cheap_cost)), big.mark = ",")),
               check.names = FALSE)
  })
  output$value <- renderTable({
    v <- head(mm[order(-mm$value_resid), c("model", "tier", "score", "cost_1k")], 10)
    v$score <- round(v$score); v$cost_1k <- sprintf("$%.2f", v$cost_1k)
    setNames(v, c("Model", "Tier", "Quality score", "Cost per 1,000 requests"))
  })
}

shinyApp(ui, server)
