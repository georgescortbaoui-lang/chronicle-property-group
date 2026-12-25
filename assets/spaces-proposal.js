(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  const form = document.querySelector("#spaces-form");
  const status = document.querySelector("#form-status");
  const send = document.querySelector("#send");
  const live = ["chronicleproperty.com", "www.chronicleproperty.com"].includes(location.hostname) && location.protocol === "https:";
  const tour = params.get("tour") || "";
  const validTour = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(tour);
  const back = document.querySelector("#back-to-tour");
  if (validTour) { back.href = "https://tours.chronicleproperty.com/tour/" + encodeURIComponent(tour); back.hidden = false; }
  document.querySelector("#preview-notice").hidden = live;
  if (!live) send.textContent = "Test proposal form";
  function show(message, kind = "") {
    status.hidden = false; status.className = "status " + kind; status.textContent = message;
  }
  const source = ["spaces-tour","spaces-referral","instagram"].includes(params.get("source")) ? params.get("source") : "website";
  function campaign(key) { const v = params.get(key) || ""; return /^[\w .-]{1,100}$/.test(v) ? v : ""; }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get("_honey")) { show("Please try again.", "error"); return; }
    if (!live) { show("Form validation passed. This is a review preview; no information has been transmitted or stored.", "preview"); return; }
    const get = key => String(data.get(key) || "").trim();
    const services = data.getAll("services").join("; ") || "Help choosing a package";
    const payload = {
      _subject: "Chronicle Spaces proposal — " + get("name"), _replyto: get("email"), _template: "table", _captcha: "false", _honey: "",
      "Name":get("name"), "Email":get("email"), "Phone":get("phone"), "Company":get("company"),
      "Property type":get("type"), "Property area":get("location"), "Services":services, "Approx. size":get("size"),
      "Preferred timing":get("timeline"), "Project details":get("message"), "Referral source":source,
      "Source tour":validTour ? tour : "", "Campaign source":campaign("utm_source"), "Campaign medium":campaign("utm_medium"),
      "Campaign":campaign("utm_campaign"), "Campaign content":campaign("utm_content")
    };
    send.disabled = true; send.textContent = "Sending…"; status.hidden = true;
    try {
      const response = await fetch("https://formsubmit.co/ajax/info@chronicleproperty.com", {
        method: "POST", headers: {"Content-Type":"application/json","Accept":"application/json"}, body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== "true") throw new Error("Unconfirmed delivery");
      form.reset(); show("Thank you. Chronicle's inquiry service accepted your request. We'll be in touch shortly.");
    } catch (_) {
      show("We couldn't confirm delivery. Please contact info@chronicleproperty.com or (239) 380-9403 to make sure we receive your request.", "error");
    } finally { send.disabled = false; send.textContent = "Request a proposal"; }
  });
})();
