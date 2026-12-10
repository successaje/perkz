/*!
 * Perkz button — "I'm a shareholder".
 *
 *   <script src="https://YOUR-PERKZ-HOST/button.js" data-perk="your-perk-slug"></script>
 *
 * Optional attributes: data-label, data-theme ("light" | "dark" | "auto").
 * Listen for the result:
 *
 *   document.addEventListener("perkz:verified", (e) => {
 *     // e.detail = { perk, token, expiresAt } — send token to your server and verify it.
 *   });
 */
(function () {
  var script = document.currentScript;
  if (!script) return;
  var base = new URL(script.src).origin;
  var perk = script.getAttribute("data-perk");
  if (!perk) return console.warn("[perkz] data-perk is required");
  var label = script.getAttribute("data-label") || "I'm a shareholder";
  var theme = script.getAttribute("data-theme") || "auto";

  var host = document.createElement("span");
  host.setAttribute("data-perkz-button", perk);
  script.parentNode.insertBefore(host, script.nextSibling);
  var root = host.attachShadow({ mode: "open" });

  var dark =
    theme === "dark" || (theme === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  var ink = dark ? "#f5f5f2" : "#0a0b0d";
  var paper = dark ? "#0a0b0d" : "#fafaf8";

  root.innerHTML =
    "<style>" +
    ":host{display:inline-block}" +
    "button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:10px;height:44px;padding:0 18px 0 14px;" +
    "border-radius:999px;background:" + ink + ";color:" + paper + ";font:500 15px/1 ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;" +
    "letter-spacing:-0.01em;cursor:pointer;transition:transform .15s cubic-bezier(.4,0,.2,1),opacity .15s,background .2s,color .2s;-webkit-tap-highlight-color:transparent}" +
    "button:hover{opacity:.9}button:active{transform:scale(.98)}" +
    "button:focus-visible{outline:2px solid " + ink + ";outline-offset:2px}" +
    "button[data-state=verified]{background:#c6f24e;color:#1a2600;cursor:default;opacity:1}" +
    "svg{width:20px;height:20px;flex:none}" +
    "small{display:block;margin-top:6px;font:400 11px/1.3 ui-sans-serif,system-ui,sans-serif;color:#8a909c;text-align:center}" +
    "</style>" +
    '<button type="button" part="button">' +
    '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M8 2h16a6 6 0 0 1 6 6v3.2a4.8 4.8 0 0 0 0 9.6V24a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6v-3.2a4.8 4.8 0 0 0 0-9.6V8a6 6 0 0 1 6-6Z"/></svg>' +
    "<span></span></button><small>Verified privately by Perkz</small>";

  var button = root.querySelector("button");
  var text = root.querySelector("span");
  text.textContent = label;
  var popup = null;

  button.addEventListener("click", function () {
    if (button.getAttribute("data-state") === "verified") return;
    var w = 440, h = 700;
    var left = Math.max(0, (window.screenX || 0) + (window.outerWidth - w) / 2);
    var top = Math.max(0, (window.screenY || 0) + (window.outerHeight - h) / 2);
    popup = window.open(
      base + "/embed/" + encodeURIComponent(perk) + "?origin=" + encodeURIComponent(window.location.origin),
      "perkz-verify",
      "popup=yes,width=" + w + ",height=" + h + ",left=" + left + ",top=" + top,
    );
    if (popup) popup.focus();
  });

  window.addEventListener("message", function (event) {
    if (event.origin !== base) return;
    var data = event.data;
    if (!data || data.source !== "perkz" || data.type !== "verified" || data.perk !== perk) return;
    button.setAttribute("data-state", "verified");
    text.textContent = "Shareholder verified";
    host.dispatchEvent(
      new CustomEvent("perkz:verified", {
        bubbles: true,
        composed: true,
        detail: { perk: perk, token: data.token, expiresAt: data.expiresAt },
      }),
    );
  });
})();
