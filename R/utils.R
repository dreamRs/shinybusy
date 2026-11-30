
# Do not use R's RNG here: UI functions must not change the user's random seed
# (and set.seed() in the app must not produce duplicated ids).
create_id <- function() {
  basename(tempfile(pattern = ""))
}

# Options passed through `...` to Notiflix: all must be named, and an empty
# list must be serialized as `{}` (not `[]`) by jsonlite.
named_config <- function(...) {
  config <- list(...)
  if (length(config) > 0 && (is.null(names(config)) || any(names(config) == ""))) {
    stop("all arguments in \"...\" must be named", call. = FALSE)
  }
  if (length(config) == 0) names(config) <- character(0)
  config
}

dropNulls <- function(x) {
  x[!vapply(x, is.null, FUN.VALUE = logical(1))]
}

#' @importFrom htmltools tags HTML
js_center_modal <- function(translateX = "-50%", translateY = "-100%") {
  tags$script(HTML(
    # "$('.shinybusy-modal').parent().css('margin-top', '40vh');"
    paste(
      sep = ".",
      "$('.shinybusy-modal')",
      "parent()",
      "parent()",
      "css('position', 'fixed')",
      "css('top', '50%')",
      "css('left', '50%')",
      sprintf("css('transform', 'translate(%s, %s)');", translateX, translateY)
    )
  ))
}

