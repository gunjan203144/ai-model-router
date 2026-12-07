# AI Model Router: live demo
# Type a prompt. The app builds prompt-only features, places the prompt in one of six prompt types,
# and the random forest router estimates the chance that a Premium model's answer would beat a
# Budget model's answer. If that chance is below the cut-off, the prompt goes to Budget.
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

examples <- list(
  list(id = "ex_hi",    label = "Greeting",          text = "hi"),
  list(id = "ex_tr",    label = "Translation",       text = "Translate 'good morning' into Spanish."),
  list(id = "ex_adv",   label = "Advice",            text = "Should I choose a fixed or variable rate mortgage in 2025? Compare the pros and cons."),
  list(id = "ex_poem",  label = "Creative",          text = "Write a short poem about a lighthouse keeper who talks to the sea."),
  list(id = "ex_code",  label = "Code",              text = "```python\ndef median(xs):\n    xs.sort()\n    return xs[len(xs)//2]\n```\nThis gives the wrong answer for even-length lists. Fix it and explain why."),
  list(id = "ex_math",  label = "Math",              text = "Prove that the sum of the first n odd numbers equals n squared."))

money <- function(x) paste0("$", formatC(round(x), format = "d", big.mark = ","))
BUD <- "#118a5f"; PREM <- "#2a78d6"; BAD <- "#c2410c"

css <- "
  body{font-family:'Segoe UI',-apple-system,Roboto,sans-serif;background:#f6f6f3;color:#141414;font-size:16px}
  .container-fluid{max-width:1400px}
  .hdr{padding:18px 4px 10px} .hdr h1{font-size:30px;font-weight:700;margin:0 0 4px}
  .hdr p{color:#55544f;font-size:16px;margin:0}
  .well{background:#fff;border:1px solid #e4e3de;border-radius:12px;box-shadow:none;padding:18px}
  .card{background:#fff;border:1px solid #e4e3de;border-radius:12px;padding:18px 20px;margin-bottom:14px}
  .lbl{font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#6b6a65;margin-bottom:6px}
  .exbtns .btn{margin:0 6px 6px 0;border-radius:18px;padding:5px 14px;font-size:14px;background:#f1f0eb;border:1px solid #dcdbd5}
  .exbtns .btn:hover{background:#e6e5df}
  textarea.form-control{font-size:15px;border-radius:8px}
  .dial{display:flex;justify-content:space-between;font-size:13px;color:#6b6a65;margin-top:-8px}
  .irs--shiny .irs-bar{background:#141414;border-color:#141414} .irs--shiny .irs-single{background:#141414}
  details{margin-top:6px} summary{cursor:pointer;font-weight:600;color:#3d3c38}
  .decision{border-radius:12px;padding:20px 22px;margin-bottom:14px;color:#fff}
  .decision .big{font-size:34px;font-weight:700;line-height:1.1}
  .decision .sub{font-size:16px;opacity:.95;margin-top:6px}
  .pbar{position:relative;height:16px;background:rgba(255,255,255,.3);border-radius:8px;margin:16px 0 6px}
  .pfill{position:absolute;left:0;top:0;bottom:0;background:#fff;border-radius:8px}
  .pmark{position:absolute;top:-6px;bottom:-6px;width:3px;background:#141414}
  .pleg{display:flex;justify-content:space-between;font-size:13px;opacity:.95}
  .chips span{display:inline-block;background:#f1f0eb;border-radius:14px;padding:3px 11px;margin:0 6px 6px 0;font-size:14px}
  .facts{display:flex;gap:28px;flex-wrap:wrap;margin-top:6px;font-size:15px} .facts b{font-size:18px}
  .kpis{display:flex;gap:12px;margin:4px 0 14px}
  .kpi{flex:1;background:#f8f8f5;border-radius:10px;padding:12px 14px}
  .kpi .v{font-size:28px;font-weight:700;line-height:1.1} .kpi .t{font-size:13px;color:#6b6a65}
  .badge2{display:inline-block;color:#fff;border-radius:6px;padding:2px 9px;font-size:13px;font-weight:600;margin-top:4px}
  table.ct{width:100%;border-collapse:collapse;font-size:15px}
  table.ct th{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#6b6a65;font-weight:600;padding:6px 8px;border-bottom:1px solid #e4e3de;text-align:right}
  table.ct td{padding:8px;border-bottom:1px solid #f0efea;text-align:right}
  table.ct th:first-child, table.ct td:first-child{text-align:left}
  table.ct tr.hl td{background:#fff8e6;font-weight:700}
  .note{font-size:13px;color:#6b6a65;margin-top:8px}
"

ui <- fluidPage(
  tags$head(tags$style(HTML(css))),
  div(class = "hdr",
      h1("AI Model Router"),
      p("Is the premium model worth it for this question? The router reads only the question, before any model answers.")),
  sidebarLayout(
    sidebarPanel(width = 4,
      div(class = "lbl", "1. Pick an example or type your own"),
      div(class = "exbtns", lapply(examples, function(e) actionButton(e$id, e$label))),
      textAreaInput("prompt", NULL, rows = 8, value = examples[[5]]$text, width = "100%"),
      div(class = "lbl", style = "margin-top:10px", "2. Set the cut-off"),
      sliderInput("thr", "Send to Budget when the chance Premium wins is below:",
                  min = 0.2, max = 0.7, value = round(pol$rf_threshold, 3), step = 0.005, width = "100%"),
      div(class = "dial", span("← Protect quality"), span("Save more →")),
      div(class = "note", sprintf("Default %.3f is the policy tested in the project.", pol$rf_threshold)),
      div(class = "lbl", style = "margin-top:16px", "3. Your volume"),
      numericInput("vol", "Requests per month", value = 1e6, min = 1000, step = 100000, width = "100%"),
      tags$details(
        tags$summary("Prompt tags (auto-detected, click to correct)"),
        uiOutput("tagbox"))
    ),
    mainPanel(width = 8,
      uiOutput("decision"),
      div(class = "card", uiOutput("why")),
      div(class = "card", uiOutput("costhead"), uiOutput("kpis"), uiOutput("costs")),
      div(class = "card", div(class = "lbl", "Market map: the 10 best-value models"), tableOutput("value"))
    )
  )
)

server <- function(input, output, session) {
  for (e in examples) local({
    ex <- e
    observeEvent(input[[ex$id]], updateTextAreaInput(session, "prompt", value = ex$text))
  })
  # Optional link form: http://localhost:3838/?prompt=your+question opens the app with that prompt
  observe({
    q <- parseQueryString(session$clientData$url_search)
    if (!is.null(q$prompt) && nzchar(q$prompt)) updateTextAreaInput(session, "prompt", value = q$prompt)
  })
  output$tagbox <- renderUI({
    g <- guess_tags(input$prompt)
    checkboxGroupInput("tags", NULL, choices = setNames(names(tag_labels), tag_labels),
                       selected = names(g)[unlist(g)], inline = TRUE)
  })
  # The tag box sits in a closed panel; keep it rendering so its guesses feed the router.
  outputOptions(output, "tagbox", suspendWhenHidden = FALSE)
  tags_on <- reactive(input$tags)
  feats <- reactive({
    tf <- text_features(input$prompt)
    tg <- setNames(as.list(as.integer(names(tag_labels) %in% tags_on())), names(tag_labels))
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
    col <- if (to_budget) BUD else PREM
    pct <- round(100 * p$rf); cut <- round(100 * input$thr, 1)
    div(class = "decision", style = sprintf("background:%s", col),
      div(class = "lbl", style = "color:#fff;opacity:.85", "Router decision"),
      div(class = "big", if (to_budget) "Send to a Budget model" else "Send to a Premium model"),
      div(class = "sub", sprintf("Chance the Premium answer would win: %d%%. %s",
                                 pct, if (to_budget) sprintf("Below the %.1f%% cut-off, so Budget answers, %.0fx cheaper.", cut, rt$prem_cost / rt$cheap_cost)
                                      else sprintf("At or above the %.1f%% cut-off, so Premium answers.", cut))),
      div(class = "pbar",
          div(class = "pfill", style = sprintf("width:%d%%", pct)),
          div(class = "pmark", style = sprintf("left:%.1f%%", cut))),
      div(class = "pleg", span("0%"), span("white bar = chance Premium wins, black line = cut-off"), span("100%")))
  })
  policy_now <- reactive({
    sb <- mean(pol$july_p_rf < input$thr)
    row <- pol$rf_curve[which.min(abs(pol$rf_curve$share_premium - (1 - sb))), ]
    list(sb = sb, quality = row$quality_pct, cost = row$cost, savings = row$savings_pct)
  })
  vol <- reactive(if (is.numeric(input$vol) && !is.na(input$vol) && input$vol > 0) input$vol else 1e6)
  output$why <- renderUI({
    p <- pr(); tf <- text_features(input$prompt); on <- tags_on()
    tagList(div(class = "lbl", "What the router sees (the question only, never the answers)"),
      div(class = "facts",
          span(tags$b(p$cluster), br(), "question type"),
          span(tags$b(round(expm1(tf$log_words))), br(), if (round(expm1(tf$log_words)) == 1) "word" else "words"),
          span(tags$b(ifelse(tf$has_codeblock == 1, "Yes", "No")), br(), "code block"),
          span(tags$b(ifelse(tf$has_question == 1, "Yes", "No")), br(), "question mark")),
      div(class = "chips", style = "margin-top:12px",
          if (length(on)) lapply(tag_labels[on], span) else span("No tags detected")),
      div(class = "note", sprintf("Second model for comparison: logistic regression gives %.0f%%. Average Premium win rate in training: %.0f%%.",
                                  100 * p$lg, 100 * rt$base_rate)))
  })
  output$costhead <- renderUI(div(class = "lbl", sprintf("Yearly cost at %s requests a month (July test month, 2025 list prices)",
                                                       format(vol(), big.mark = ",", scientific = FALSE))))
  output$kpis <- renderUI({
    pn <- policy_now(); ok <- pn$quality >= 95; yr <- 12 * vol()
    div(class = "kpis",
      div(class = "kpi", div(class = "v", money(yr * (rt$prem_cost - pn$cost))),
          div(class = "t", sprintf("saved a year (%.0f%% less than always Premium)", 100 * (1 - pn$cost / rt$prem_cost)))),
      div(class = "kpi", div(class = "v", sprintf("%.1f%%", pn$quality)),
          div(class = "t", "quality kept"),
          span(class = "badge2", style = sprintf("background:%s", if (ok) BUD else BAD),
               if (ok) "Meets the 95% bar" else "Misses the 95% bar")),
      div(class = "kpi", div(class = "v", sprintf("%.0f%%", 100 * pn$sb)),
          div(class = "t", "of questions sent to Budget")))
  })
  output$costs <- renderUI({
    yr <- 12 * vol(); pn <- policy_now()
    rows <- list(
      list("Always Premium", "0%", "100.0%", rt$prem_cost, FALSE),
      list("Always Budget", "100%", sprintf("%.1f%%", 100 * rt$Qc / rt$Qp), rt$cheap_cost, FALSE),
      list(sprintf("Router at cut-off %.3f", input$thr), sprintf("%.0f%%", 100 * pn$sb), sprintf("%.1f%%", pn$quality), pn$cost, TRUE))
    tagList(
      tags$table(class = "ct",
        tags$thead(tags$tr(tags$th("Option"), tags$th("Sent to Budget"), tags$th("Quality kept"),
                           tags$th("Cost per year"), tags$th("Savings vs Premium"))),
        tags$tbody(lapply(rows, function(r) tags$tr(class = if (r[[5]]) "hl" else NULL,
          tags$td(r[[1]]), tags$td(r[[2]]), tags$td(r[[3]]), tags$td(money(yr * r[[4]])),
          tags$td(sprintf("%.0f%%", 100 * (1 - r[[4]] / rt$prem_cost))))))),
      div(class = "note", "Quality kept = the router's average vote score on July questions (win 1, tie 0.5, loss 0) divided by always-Premium's."))
  })
  output$value <- renderTable({
    v <- head(mm[order(-mm$value_resid), c("model", "tier", "score", "cost_1k")], 10)
    v$score <- as.character(round(v$score)); v$cost_1k <- sprintf("$%.2f", v$cost_1k)
    setNames(v, c("Model", "Tier", "Quality score", "Cost per 1,000 requests"))
  }, width = "100%")
}

shinyApp(ui, server)
