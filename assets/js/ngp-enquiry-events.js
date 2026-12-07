(function () {
  "use strict";
  if (window.__ngpEnquiryEventsInstalled) return;
  window.__ngpEnquiryEventsInstalled = true;
  if (window.location.hostname !== "ngpintegratedservices.com") return;
  function hasAnalyticsConsent() {
    try { return window.localStorage.getItem("ngp-consent") === "accepted"; }
    catch (error) { return false; }
  }
  function send(eventName, parameters) {
    if (!hasAnalyticsConsent() || typeof window.gtag !== "function") return;
    window.gtag("event", eventName, Object.assign({
      event_category: "enquiry",
      page_path: window.location.pathname,
      transport_type: "beacon"
    }, parameters || {}));
  }
  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!link) return;
    var href = (link.getAttribute("href") || "").trim();
    if (/^tel:/i.test(href)) {
      send("phone_click", { contact_method: "telephone" });
      return;
    }
    if (/^(https?:)?\\/\\/(?:wa\\.me|api\\.whatsapp\\.com|www\\.whatsapp\\.com)(?:\\/|$)/i.test(href)) {
      send("whatsapp_click", { contact_method: "whatsapp" });
    }
  }, true);
  // Count a lead only after Formspree confirms receipt.
  document.addEventListener("ngp:form-success", function (event) {
    send("generate_lead", {
      form_id: event.detail && event.detail.formId ? event.detail.formId : "ngp-contact-form",
      submission_method: "formspree_confirmed"
    });
  });
})();
