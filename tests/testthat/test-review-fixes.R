mock_session <- function() {
  session <- as.environment(list(
    ns = function(x) paste0("mod-", x),
    sendInsertUI = function(...) NULL,
    sendCustomMessage = function(type, message) {
      session$messages[[length(session$messages) + 1]] <- list(type = type, message = message)
    },
    messages = list()
  ))
  session
}

test_that("add_busy_bar() and use_busy_bar() respect centered", {
  expect_match(as.character(add_busy_bar(centered = TRUE)), "shinybusy-nanobar-centered")
  expect_match(as.character(use_busy_bar(centered = TRUE)), "shinybusy-nanobar-centered")
  expect_false(grepl("centered", as.character(add_busy_bar())))
})

test_that("block_output() serializes config as a JSON object of scalars", {
  out <- block_output(shiny::plotOutput("p"), svgColor = "#FFF", cssAnimation = FALSE)
  expect_identical(
    as.character(out$attribs[["data-shinybusy-block-config"]]),
    '{"svgColor":"#FFF","cssAnimation":false}'
  )
  out <- block_output(shiny::plotOutput("p"))
  expect_identical(as.character(out$attribs[["data-shinybusy-block-config"]]), "{}")
  expect_error(block_output(shiny::plotOutput("p"), text = 1), "character of length 1")
})

test_that("block() sends a namespaced selector and an object config", {
  session <- mock_session()
  block("plot", session = session)
  msg <- session$messages[[1]]$message
  expect_identical(msg$selector, "#mod-plot")
  json <- as.character(jsonlite::toJSON(msg, auto_unbox = TRUE))
  expect_match(json, '"config":{}', fixed = TRUE)
  expect_error(block("plot", text = c("a", "b"), session = session), "character of length 1")
})

test_that("UI functions do not change the random seed", {
  set.seed(1); a <- runif(1)
  set.seed(1)
  invisible(add_busy_spinner())
  invisible(spin_kit("circle"))
  b <- runif(1)
  expect_identical(a, b)
})

test_that("config_notify() puts per-type options only under each type", {
  cfg <- config_notify(background = "red", backOverlayColor = "#000", width = "300px")
  expect_null(cfg$backOverlayColor)
  expect_identical(cfg$success, list(background = "red", backOverlayColor = "#000"))
  expect_identical(cfg$width, "300px")
})

test_that("progress value is validated", {
  expect_error(progress_line(value = NA), "between 0 and 1")
  expect_error(progress_line(value = 2), "between 0 and 1")
  expect_error(update_progress("id", value = "a", session = mock_session()), "between 0 and 1")
})

test_that("manual full-page gif overlay starts hidden", {
  expect_match(
    as.character(use_busy_gif(logo_silex(), position = "full-page")),
    "shinybusy-overlay shinybusy-ready", fixed = TRUE
  )
})

test_that("loading and block dependencies preserve relative positioning on blocked outputs", {
  loading_dep <- html_dependency_loading()
  block_dep <- html_dependency_block()

  expect_match(loading_dep$head, ":where(.shinybusy-relative) {position: relative;}", fixed = TRUE)
  expect_match(block_dep$head, ":where(.shinybusy-relative) {position: relative;}", fixed = TRUE)
  expect_match(block_dep$head, ".shinybusy-block.recalculating", fixed = TRUE)

  loading_deps <- htmltools::renderDependencies(htmltools::findDependencies(add_loading_state("#map")))
  expect_match(loading_deps, ":where(.shinybusy-relative) {position: relative;}", fixed = TRUE)

  block_deps <- htmltools::renderDependencies(htmltools::findDependencies(block_output(shiny::div(id = "map"))))
  expect_match(block_deps, ":where(.shinybusy-relative) {position: relative;}", fixed = TRUE)

  loading_js <- paste(readLines(system.file("packer", "loading.js", package = "shinybusy"), warn = FALSE), collapse = "\n")
  block_js <- paste(readLines(system.file("packer", "block.js", package = "shinybusy"), warn = FALSE), collapse = "\n")
  expect_match(loading_js, "shinybusy-relative", fixed = TRUE)
  expect_match(block_js, "shinybusy-relative", fixed = TRUE)
})
