import "shiny";
import { Block } from "notiflix/build/notiflix-block-aio";

Shiny.addCustomMessageHandler("shinybusy-block-output", function(data) {
  if (data.hasOwnProperty("text")) {
    Block[data.type](data.selector, data.text, data.config);
  } else {
    Block[data.type](data.selector, data.config);
  }
});
Shiny.addCustomMessageHandler("shinybusy-unblock-output", function(data) {
  Block.remove(data.selector, data.timeout);
});

// Use event.currentTarget (the element with the data attributes) and not
// event.target: shiny events from nested outputs bubble up to this handler.
$(document).on("shiny:outputinvalidated shiny:bound", ".shinybusy-block-element", function(
  event
) {
  var el = event.currentTarget;
  if (event.target !== el) return;
  var type = el.getAttribute("data-shinybusy-block-type");
  var text = el.getAttribute("data-shinybusy-block-text");
  var config = JSON.parse(el.getAttribute("data-shinybusy-block-config") || "{}");
  Block[type]([el], text, config);
});
$(document).on("shiny:value shiny:error", ".shinybusy-block-element", function(
  event
) {
  var el = event.currentTarget;
  if (event.target !== el) return;
  // Notiflix ignores a delay that is not a number (attribute values are strings)
  var timeout = parseInt(el.getAttribute("data-shinybusy-block-timeout"), 10) || 0;
  Block.remove([el], timeout);
});
