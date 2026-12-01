# 04_prompt_clusters.R
# Prompt types from clustering (unsupervised). Uses ONLY the prompt.
# Fit on English single-turn prompts from April to June (training months); July prompts
# are assigned to the nearest cluster centre, so the test month never shapes the clusters.
# Output: data/processed/router_base.parquet (all English single-turn votes + features + cluster)

suppressMessages({library(arrow); library(dplyr); library(ggplot2); library(tidyr)})
source("R/features.R")
set.seed(565)
v  <- read_parquet("data/processed/votes.parquet")
pr <- read_parquet("data/processed/prompts.parquet")
s  <- filter(v, language == "en", turns == 1)
s$prompt <- pr$prompt[match(s$id, pr$id)]
F <- build_features(s, s$prompt)
clus_vars <- c(tag_cols, "log_words", "has_codeblock", "kw_creative", "kw_edit", "kw_advice")
tr <- s$month != "2025-07"

# scale using training months only
mu <- colMeans(F[tr, clus_vars]); sdv <- apply(F[tr, clus_vars], 2, sd)
Z <- scale(F[, clus_vars], center = mu, scale = sdv)

# Elbow: within-cluster sum of squares for k = 2..10 (on training prompts)
wss <- sapply(2:10, function(k) kmeans(Z[tr, ], k, nstart = 10, iter.max = 50)$tot.withinss)
elbow <- data.frame(k = 2:10, wss = wss); print(elbow)
g <- ggplot(elbow, aes(k, wss)) + geom_line(colour = "#2a78d6", linewidth = 0.8) + geom_point(colour = "#2a78d6", size = 2.5) +
  labs(title = "Elbow check for the number of prompt types", x = "Number of clusters (k)", y = "Within-cluster sum of squares") +
  theme_minimal(base_size = 11) + theme(panel.grid.minor = element_blank())
ggsave("output/figures/02_cluster_elbow.png", g, width = 6, height = 4, dpi = 200, bg = "white")

K <- 6
km <- kmeans(Z[tr, ], K, nstart = 50, iter.max = 100)
nearest <- function(z, centers) apply(z, 1, function(r) which.min(colSums((t(centers) - r)^2)))
cl <- integer(nrow(s)); cl[tr] <- km$cluster; cl[!tr] <- nearest(Z[!tr, , drop = FALSE], km$centers)

prof <- cbind(cluster = cl, F[, clus_vars]) |> as.data.frame() |>
  mutate(words = expm1(log_words)) |> group_by(cluster) |>
  summarise(n = n(), across(all_of(setdiff(clus_vars, "log_words")), mean), med_words = median(words), .groups = "drop")
print(as.data.frame(mutate(prof, across(where(is.double), ~ round(.x, 2)))))
saveRDS(list(centers = km$centers, mu = mu, sd = sdv, vars = clus_vars), "shiny/clusters.rds")

# Names chosen after reading the profile table and example prompts (see docs)
cl_names <- c("1" = "Math", "2" = "Advice and comparison", "3" = "Detailed technical questions",
              "4" = "Simple chat and quick asks", "5" = "Pasted code", "6" = "Creative writing")
prof$name <- cl_names[as.character(prof$cluster)]
base <- bind_cols(select(s, -prompt, -all_of(tag_cols)), F) |>
  mutate(cluster = cl, cluster_name = cl_names[as.character(cl)])
write_parquet(base, "data/processed/router_base.parquet")
write.csv(prof, "output/tables/prompt_cluster_profile.csv", row.names = FALSE)
# a few example prompts per cluster (short ones) to help name them
set.seed(1)
ex <- data.frame(cluster = cl, prompt = substr(gsub("[[:space:]]+", " ", s$prompt), 1, 110))[tr, ] |>
  filter(nchar(prompt) > 15) |> group_by(cluster) |> slice_sample(n = 6)
print(as.data.frame(ex))
