# 00_inspect_schema.R
# Look at the structure of the raw Arena files before writing any cleaning code.
# Run from the project folder:  Rscript R/00_inspect_schema.R

suppressMessages(library(arrow))
raw_dir <- "data/raw/arena"
files <- list.files(raw_dir, pattern = "\\.parquet$", full.names = TRUE)
cat("Files:", length(files), "\n")

ds <- open_dataset(files)
cat("\n== Schema ==\n"); print(ds$schema)
cat("\nTotal rows:", nrow(ds), "\n")

one <- as.data.frame(head(read_parquet(files[1]), 1))
cat("\n== One row, nested columns ==\n")
for (col in names(one)) {
  cat("\n--", col, "--\n")
  str(one[[col]], max.level = 4, nchar.max = 300, vec.len = 3)
}
