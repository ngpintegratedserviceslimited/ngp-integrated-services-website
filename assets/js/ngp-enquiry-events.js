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
    if (/^(https?:)?\/\/(?:wa\.me|api\.whatsapp\.com|www\.whatsapp\.com)(?:\/|$)/i.test(href)) {
      var serviceByPath = {
        "/smart-security": "smart_security",
        "/engineering-infrastructure": "borehole_infrastructure",
        "/logistics": "transport_logistics",
        "/ict-digital": "ict_telecoms_digital",
        "/printing-signage": "printing_signage_sound",
        "/facility-cleaning": "facility_cleaning",
        "/consultancy": "consultancy_training_academy"
      };
      send("whatsapp_click", {
        contact_method: "whatsapp",
        service_category: serviceByPath[window.location.pathname.replace(/\\/$/, "")] || "general",
        button_type: (link.classList && link.classList.contains("float-wa")) ? "floating_whatsapp" : "service_cta"
      });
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
