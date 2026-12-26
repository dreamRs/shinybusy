const POSITIONED_VALUES = ["absolute", "relative", "fixed", "sticky"];
const IGNORED_TAGS = [
  "area", "base", "br", "col", "command", "embed", "hr", "img", "input",
  "keygen", "link", "meta", "param", "source", "track", "wbr", "html",
  "head", "title", "script", "style", "iframe"
];
const DEFAULT_QUERY_SELECTOR_LIMIT = 200;

export function resolveBlockTargets(elements, querySelectorLimit) {
  var raw = [];
  if (!elements) {
    return raw;
  }
  if (typeof elements === "string") {
    if (
      elements.length < 1 ||
      (elements.length === 1 && (elements[0] === "#" || elements[0] === "."))
    ) {
      return raw;
    }
    try {
      raw = Array.prototype.slice.call(document.querySelectorAll(elements));
    } catch (e) {
      return [];
    }
  } else if (
    Array.isArray(elements) ||
    (window.NodeList && NodeList.prototype.isPrototypeOf(elements))
  ) {
    raw = Array.prototype.slice.call(elements);
  } else {
    return raw;
  }

  var limit =
    typeof querySelectorLimit === "number" && querySelectorLimit >= 0
      ? querySelectorLimit
      : DEFAULT_QUERY_SELECTOR_LIMIT;
  var count = Math.min(raw.length, limit);
  var targets = [];
  for (var i = 0; i < count; i++) {
    var el = raw[i];
    if (!el || !el.tagName) continue;
    if (IGNORED_TAGS.indexOf(el.tagName.toLocaleLowerCase("en")) > -1) {
      break;
    }
    targets.push(el);
  }
  return targets;
}

// Preserve a relative positioning context on statically positioned elements so
// widgets like Leaflet that check computed position during initialization do
// not lose it when Notiflix removes nx-block-temporary-position asynchronously.
export function blockWithRelativePosition(elements, blockFn, querySelectorLimit) {
  var targets = resolveBlockTargets(elements, querySelectorLimit);
  var needsRelative = targets.map(function(el) {
    var pos = window.getComputedStyle(el).getPropertyValue("position") || "";
    return POSITIONED_VALUES.indexOf(pos.toLowerCase()) === -1;
  });
  blockFn();
  targets.forEach(function(el, i) {
    if (needsRelative[i]) {
      el.classList.add("shinybusy-relative");
    }
  });
  return targets;
}
