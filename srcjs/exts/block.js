import "shiny";
import { Block } from "notiflix/build/notiflix-block-aio";
import {
  blockWithRelativePosition,
  resolveBlockTargets
} from "../utils/block-position";

function markBlocked(el) {
  if (el._shinybusyUnblockTimer) {
    clearTimeout(el._shinybusyUnblockTimer);
    el._shinybusyUnblockTimer = null;
  }
  el.classList.add("shinybusy-block");
}

function unmarkBlocked(el, timeout) {
  if (el._shinybusyUnblockTimer) {
    clearTimeout(el._shinybusyUnblockTimer);
    el._shinybusyUnblockTimer = null;
  }
  var delay = typeof timeout === "number" && isFinite(timeout) && timeout > 0 ? timeout : 0;
  el._shinybusyUnblockTimer = setTimeout(function() {
    el._shinybusyUnblockTimer = null;
    el.classList.remove("shinybusy-block");
  }, delay);
}

Shiny.addCustomMessageHandler("shinybusy-block-output", function(data) {
  var limit = data.config && data.config.querySelectorLimit;
  var targets = blockWithRelativePosition(
    data.selector,
    function() {
      if (data.hasOwnProperty("text")) {
        Block[data.type](data.selector, data.text, data.config);
      } else {
        Block[data.type](data.selector, data.config);
      }
    },
    limit
  );
  targets.forEach(markBlocked);
});
Shiny.addCustomMessageHandler("shinybusy-unblock-output", function(data) {
  Block.remove(data.selector, data.timeout);
  resolveBlockTargets(data.selector, Infinity).forEach(function(el) {
    unmarkBlocked(el, data.timeout);
  });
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
  var targets = blockWithRelativePosition(
    [el],
    function() {
      Block[type]([el], text, config);
    },
    config.querySelectorLimit
  );
  targets.forEach(markBlocked);
});
$(document).on("shiny:value shiny:error", ".shinybusy-block-element", function(
  event
) {
  var el = event.currentTarget;
  if (event.target !== el) return;
  if (el._shinybusyUnblockTimer) {
    clearTimeout(el._shinybusyUnblockTimer);
    el._shinybusyUnblockTimer = null;
  }
  el.classList.remove("shinybusy-block");
  // Notiflix ignores a delay that is not a number (attribute values are strings)
  var timeout = parseInt(el.getAttribute("data-shinybusy-block-timeout"), 10) || 0;
  Block.remove([el], timeout);
});
