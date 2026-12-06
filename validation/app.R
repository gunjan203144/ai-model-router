# Run from the repository root with shiny::runApp("validation").
library(shiny)
rows <- read.csv("results/july_policies.csv")
locked <- read.csv("results/locked_choices.csv")
endpoints <- read.csv("results/endpoints.csv")
premium_bill <- endpoints$cost[endpoints$option=="Premium"]
ui <- fluidPage(titlePanel("Should we pilot this routing policy?"),
  p("Replay of July Arena votes. June determined the policies and cutoffs. Dollar projections use your assumptions."),
  sidebarLayout(sidebarPanel(
    selectInput("floor","Required share of Premium quality",choices=c("90%"=.9,"95%"=.95,"98%"=.98),selected=.95),
    selectInput("method","Policy",choices=c("June selection",sort(unique(rows$method)))),
    numericInput("volume","Monthly requests",1e6,min=1),
    numericInput("fixed","Year-one implementation and maintenance ($)",60000,min=0),
    numericInput("variable","Routing overhead per 1,000 requests ($)",.2,min=0),
    sliderInput("price","Model price relative to July 2025",.4,1.6,1,step=.05)),
  mainPanel(h3(textOutput("verdict")),tableOutput("report"),
    p("A vote scores one for the preferred answer and half for a tie or both bad. Retained quality divides average policy score by always-Premium score. Replay uses the two models actually observed on each prompt."),
    p("GainPerDollar ranks the estimated vote improvement per extra dollar. CheapUpgrade ranks the predicted price difference alone. Random is an expected allocation. Each policy uses its own cutoff chosen in June."))))
server <- function(input,output,session){
  result <- reactive({
    req(input$floor,input$method,input$volume>0,input$fixed>=0,input$variable>=0)
    floor <- as.numeric(input$floor)
    method <- if(input$method=="June selection") locked$method[locked$floor==floor] else input$method
    rows[rows$floor==floor & rows$method==method,]
  })
  output$verdict <- renderText({r <- result(); sprintf("%s retained %.1f%% of Premium quality. July %s the selected floor.",r$method,100*r$retained,if(r$retained>=r$floor) "met" else "missed")})
  output$report <- renderTable({
    r <- result(); per <- (premium_bill-r$cost)*input$price-input$variable/1000
    data.frame(Measure=c("July requests sent to Premium","July gross model savings","Projected annual net savings","Break-even monthly volume"),
      Value=c(sprintf("%.1f%%",100*r$premium_share),sprintf("%.1f%%",100*r$savings),
              sprintf("$%s",format(round(12*input$volume*per-input$fixed),big.mark=",")),
              if(per>0)format(ceiling(input$fixed/(12*per)),big.mark=",") else "No positive unit margin"))
  })
}
shinyApp(ui,server)
