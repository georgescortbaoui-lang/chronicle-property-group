(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  // Chronicle OS registers every enquiry; the FormSubmit email below stays exactly as it was. Either one is enough.
  const OS_ENDPOINT = "https://portal.chronicleproperty.com/api/spaces/enquiries";
  const opened = Date.now();
  const newKey = () => crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
  let requestKey = newKey();
  // every campaign parameter of the link, for the record in Chronicle OS
  const allCampaign = {};
  for (const [k, v] of params) if (/^(utm_[a-z_]{2,30}|fbclid|gclid|igshid|msclkid|ttclid)$/i.test(k) && v.trim()) allCampaign[k.toLowerCase()] = v.trim().slice(0, 200);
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
    // registered beside the email, never instead of it: a failure here is silent and changes nothing for the visitor
    const registered = fetch(OS_ENDPOINT, { method: "POST", headers: {"Content-Type":"application/json"}, signal: AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined, body: JSON.stringify({
      request_key: requestKey, elapsed_ms: Date.now() - opened, website: get("_honey"), name: get("name"), email: get("email"), phone: get("phone"), company: get("company"),
      property_kind: get("type"), location: get("location"), services: data.getAll("services"), size: get("size"), timeline: get("timeline"), message: get("message"),
      referral_source: source, source_tour: validTour ? tour : "", campaign: allCampaign }) })
      .then(res => res.ok ? res.json() : null).then(j => Boolean(j && j.ok)).catch(() => false);
    try {
      const response = await fetch("https://formsubmit.co/ajax/info@chronicleproperty.com", {
        method: "POST", headers: {"Content-Type":"application/json","Accept":"application/json"}, body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== "true") throw new Error("Unconfirmed delivery");
      form.reset(); show("Thank you. Chronicle's inquiry service accepted your request. We'll be in touch shortly.");
      requestKey = newKey();
    } catch (_) {
      if (await registered) { form.reset(); requestKey = newKey(); show("Thank you. Chronicle received your request. We'll be in touch shortly."); }
      else show("We couldn't confirm delivery. Please contact info@chronicleproperty.com or (239) 380-9403 to make sure we receive your request.", "error");
    } finally { send.disabled = false; send.textContent = "Request a proposal"; }
  });
})();
