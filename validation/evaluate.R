# Run from the repository root after stage 01. Optional argument: processed-data directory.
suppressPackageStartupMessages({library(arrow); library(dplyr); library(rpart); library(randomForest)})
if (.Platform$OS.type == "windows") stopifnot(nzchar(Sys.setlocale("LC_ALL", "English_United States.utf8")))
set.seed(565)
source("R/features.R")
args <- commandArgs(TRUE)
dat <- if (length(args)) args[1] else "data/processed"
root <- getwd()
out <- file.path(root, "validation/results")
dir.create(out, recursive=TRUE, showWarnings=FALSE)
save_table <- function(x, name) write.csv(x, file.path(out, paste0(name, ".csv")), row.names=FALSE)
v <- read_parquet(file.path(dat, "votes.parquet"))
p <- read_parquet(file.path(dat, "prompts.parquet"))
# Replay the original rating and tier code using only the fitting period.
stage <- tempfile()
for (d in c("data/processed","output/tables","output/figures")) dir.create(file.path(stage,d),recursive=TRUE)
write_parquet(filter(v, as.Date(timestamp,tz="UTC") < as.Date("2025-06-01")), file.path(stage,"data/processed/votes.parquet"))
file.copy("data/processed/model_prices.csv",file.path(stage,"data/processed"))
run_market <- function() {
  setwd(stage)
  on.exit(setwd(root))
  source(file.path(root,"R/03_market_map.R"),local=TRUE)
}
run_market()
mm <- read.csv(file.path(stage,"output/tables/market_map.csv"))
save_table(mm,"frozen_market")
tier <- setNames(mm$tier,mm$model)
v <- filter(v, language=="en", turns==1)
a <- tier[v$model_a]; b <- tier[v$model_b]
keep <- which((a=="Premium" & b=="Budget") | (b=="Premium" & a=="Budget"))
v <- v[keep,]; prem_a <- a[keep]=="Premium"
pm <- ifelse(prem_a,v$model_a,v$model_b); bm <- ifelse(prem_a,v$model_b,v$model_a)
price <- function(field, model) mm[[field]][match(model,mm$model)]
bill <- function(model,tokens) (v$prompt_tokens*price("in_per_m",model)+tokens*price("out_per_m",model))/1e6
cp <- bill(pm,ifelse(prem_a,v$tokens_a,v$tokens_b)); cb <- bill(bm,ifelse(prem_a,v$tokens_b,v$tokens_a))
q <- ifelse(v$winner %in% c("tie","both_bad"),0.5,as.numeric((v$winner=="model_a")==prem_a))
y <- as.integer(q==1)
x <- build_features(v,p$prompt[match(v$id,p$id)])
day <- as.Date(v$timestamp,tz="UTC")
fit <- which(day < as.Date("2025-06-01")); cal <- which(day >= as.Date("2025-06-01") & day < as.Date("2025-06-16"))
val <- which(day >= as.Date("2025-06-16") & day < as.Date("2025-07-01")); test <- which(day >= as.Date("2025-07-01"))
stopifnot(all(is.finite(cp+cb)), length(unique(c(fit,cal,val,test)))==nrow(v))
save_table(data.frame(period=c("fit","calibrate","select","test"),n=lengths(list(fit,cal,val,test))),"sample")
# Original forest specification, refit on the same cohort with train-only clusters.
vars <- c(tag_cols,"log_words","has_codeblock","kw_creative","kw_edit","kw_advice")
z <- scale(x[fit,vars]); centers <- kmeans(z,6,nstart=50)$centers
allz <- scale(x[vars],center=attr(z,"scaled:center"),scale=attr(z,"scaled:scale"))
distances <- sapply(seq_len(6),function(i) rowSums(sweep(allz,2,centers[i,])^2))
x$cluster <- factor(max.col(-distances,ties.method="first"))
forest <- randomForest(x=x[fit,],y=factor(y[fit]),ntree=500,nodesize=25)
rf <- predict(forest,x,type="prob")[,"1"]
# Drop exact training-column dependencies explicitly, including redundant cluster indicators.
linear_score <- function(features,target,binary=TRUE) {
  design <- model.matrix(~.,features)
  decomp <- qr(design[fit,,drop=FALSE])
  keep <- sort(decomp$pivot[seq_len(decomp$rank)])
  model <- glm.fit(design[fit,keep,drop=FALSE],target[fit],
                   family=if(binary) binomial() else gaussian())
  model$family$linkinv(drop(design[,keep,drop=FALSE] %*% model$coefficients))
}
logit <- linear_score(x,y)
tree <- rpart(factor(y)~.,data=cbind(y=y,x)[fit,],method="class",control=rpart.control(maxdepth=3,minbucket=40))
cart <- predict(tree,x,type="prob")[,"1"]
# Candidate identities and historical mean reply lengths are known before routing.
x$rating_gap <- price("score",pm)-price("score",bm)
x$log_input <- log1p(v$prompt_tokens)
est_gap <- bill(pm,price("mean_resp",pm))-bill(bm,price("mean_resp",bm))
x$expected_extra_cost <- est_gap
pair <- linear_score(x,y)
gain <- linear_score(x,2*q-1,FALSE)
# Logistic gradient boosting with shallow regression trees and fixed shrinkage.
boost <- function(depth) {
  eta <- rep(qlogis(mean(y[fit])),length(y))
  for (i in seq_len(80)) {
    residual <- y[fit]-plogis(eta[fit])
    learner <- rpart(residual~.,data=cbind(residual=residual,x[fit,]),method="anova",
      control=rpart.control(maxdepth=depth,minbucket=35,cp=0,xval=0))
    eta <- eta + 0.25*predict(learner,x)
  }
  plogis(eta)
}
probs <- list(Logistic=logit,CART=cart,Forest=rf,PairLogistic=pair,Boost1=boost(1),Boost2=boost(2))
clip <- function(p) qlogis(pmin(.9999,pmax(.0001,p)))
calibrate <- function(p) {
  g <- glm(y~s,data=data.frame(y=y[cal],s=clip(p[cal])),family=binomial())
  predict(g,data.frame(s=clip(p)),type="response")
}
adjusted <- lapply(probs,calibrate)
# Only the early-June calibration data determine scaling. AUC uses a fixed direction.
metrics <- function(ix) bind_rows(lapply(names(probs),function(n){
  p <- probs[[n]][ix]; pc <- adjusted[[n]][ix]
  data.frame(method=n,auc=as.numeric(pROC::auc(y[ix],p,levels=c(0,1),direction="<",quiet=TRUE)),
    brier=mean((p-y[ix])^2),calibrated_brier=mean((pc-y[ix])^2))
}))
scores <- c(adjusted,list(CheapUpgrade=-est_gap,RatingGap=x$rating_gap,Gain=gain,GainPerDollar=gain/pmax(.0001,est_gap)))
# Each candidate cutoff comes only from validation scores. Random is evaluated in expectation.
rates <- seq(0,1,.025)
rules <- bind_rows(lapply(names(scores),function(n) data.frame(method=n,
  cutoff=c(Inf,as.numeric(quantile(scores[[n]][val],1-rates[-c(1,length(rates))])), -Inf),rate=rates)))
rules <- bind_rows(rules,data.frame(method="Random",cutoff=0,rate=rates))
route <- function(rule,ix) {
  if(rule$method=="Random") return(rep(rule$rate,length(ix)))
  as.numeric(scores[[rule$method]][ix]>=rule$cutoff)
}
evaluate <- function(rule,ix) {
  premium <- route(rule,ix)
  cost <- mean(cb[ix]+premium*(cp[ix]-cb[ix]))
  quality <- mean(1-q[ix]+premium*(2*q[ix]-1))
  data.frame(premium_share=mean(premium),quality=quality,retained=quality/mean(q[ix]),
    cost=cost,savings=1-cost/mean(cp[ix]))
}
grid <- bind_cols(rules,bind_rows(lapply(seq_len(nrow(rules)),function(i)evaluate(rules[i,],val))))
choose <- function(grid,floor) grid |> filter(retained>=floor) |> arrange(cost,desc(retained)) |> slice_head(n=1)
floors <- c(.90,.95,.98)
locked <- bind_rows(lapply(floors,function(f) bind_rows(lapply(split(grid,grid$method),choose,floor=f)) |> mutate(floor=f)))
# Winner and thresholds fixed before evaluating July.
# Price-only and rating-only are supplementary diagnostics added after the first replay.
winners <- locked |> filter(!method %in% c("CheapUpgrade","RatingGap")) |> group_by(floor) |> arrange(cost,desc(retained),.by_group=TRUE) |> slice_head(n=1) |> ungroup()
save_table(winners,"locked_choices")
save_table(metrics(val),"validation_models")
save_table(metrics(test),"july_models")
freeze <- function(rows) bind_cols(select(rows,method,floor,cutoff,rate),bind_rows(lapply(seq_len(nrow(rows)),function(i)evaluate(rows[i,],test))))
results <- freeze(locked)
save_table(results,"july_policies")
best <- winners[winners$floor==.95,]
ix <- test; action <- route(best,ix)
# Paired session bootstrap allows repeated votes from the same session to move together.
sid <- as.character(v$session_id[ix]); missing <- is.na(sid) | sid==""
sid[missing] <- paste0("vote-",seq_along(sid)[missing])
groups <- rowsum(cbind(q[ix],1-q[ix]+action*(2*q[ix]-1),cp[ix],cb[ix]+action*(cp[ix]-cb[ix])),sid)
set.seed(565)
boot <- replicate(2000,{s <- colSums(groups[sample.int(nrow(groups),replace=TRUE),,drop=FALSE]); c(retained=s[2]/s[1],savings=1-s[4]/s[3])})
save_table(data.frame(metric=rownames(boot),lower=apply(boot,1,quantile,.025),upper=apply(boot,1,quantile,.975)),"uncertainty")
premium_cost <- mean(cp[ix]); cheap_cost <- mean(cb[ix])
save_table(data.frame(option=c("Premium","Budget"),cost=c(premium_cost,cheap_cost),quality=c(mean(q[ix]),mean(1-q[ix]))),"endpoints")
policy <- evaluate(best,ix)
# USD planning assumptions, fully loaded year-one cost. Volume is requests per month.
scenarios <- expand.grid(monthly=c(1e5,1e6,5e6),price_factor=c(.6,1,1.4),fixed=c(12000,60000),overhead=.0002)
scenarios$per_request <- (premium_cost-policy$cost)*scenarios$price_factor-scenarios$overhead
scenarios$annual_net <- 12*scenarios$monthly*scenarios$per_request-scenarios$fixed
scenarios$break_even_monthly <- ifelse(scenarios$per_request>0,scenarios$fixed/(12*scenarios$per_request),Inf)
save_table(scenarios,"business_scenarios")
writeLines(capture.output(sessionInfo()),file.path(out,"session.txt"))



