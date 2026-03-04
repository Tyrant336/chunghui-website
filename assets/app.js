/* Cookie Consent */
const Consent = (() => {
  const KEY = "chunghui_consent_v1";

  function get() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function set(consent) {
    localStorage.setItem(KEY, JSON.stringify({
      ...consent,
      savedAt: new Date().toISOString()
    }));
    document.documentElement.dataset.analytics = consent.analytics ? "1" : "0";
  }

  function hasDecision() { return !!get(); }

  return { get, set, hasDecision };
})();

function show(el){ if(el) el.style.display = "block"; }
function hide(el){ if(el) el.style.display = "none"; }

function initCookieUI(){
  const banner = document.querySelector("[data-cookie-banner]");
  const modal = document.querySelector("[data-cookie-modal]");
  const openBtns = document.querySelectorAll("[data-open-cookie-settings]");
  const closeBtn = document.querySelector("[data-close-cookie-settings]");
  const acceptAll = document.querySelectorAll("[data-accept-all]");
  const rejectAll = document.querySelectorAll("[data-reject-all]");
  const savePrefs = document.querySelector("[data-save-prefs]");
  const analyticsToggle = document.querySelector("#cookie-analytics");

  const current = Consent.get();
  if(current){
    document.documentElement.dataset.analytics = current.analytics ? "1" : "0";
    hide(banner);
  } else {
    document.documentElement.dataset.analytics = "0";
    show(banner);
  }

  function openModal(){
    const c = Consent.get() || { necessary:true, analytics:false };
    if(analyticsToggle) analyticsToggle.checked = !!c.analytics;
    show(modal);
  }

  function closeModal(){ hide(modal); }

  openBtns.forEach(btn => btn?.addEventListener("click", openModal));
  closeBtn?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => { if(e.target === modal) closeModal(); });

  acceptAll.forEach(btn => btn?.addEventListener("click", () => {
    Consent.set({ necessary:true, analytics:true });
    hide(banner); closeModal();
  }));

  rejectAll.forEach(btn => btn?.addEventListener("click", () => {
    Consent.set({ necessary:true, analytics:false });
    hide(banner); closeModal();
  }));

  savePrefs?.addEventListener("click", () => {
    Consent.set({ necessary:true, analytics: !!analyticsToggle?.checked });
    hide(banner); closeModal();
  });
}

/* Quote Calculator (HK pricing in HKD) */
function calcQuote(state){
  // Base prices in HKD
  const basePrices = {
    300: 400,
    500: 550,
    700: 700,
    1000: 900,
    1500: 1200,
    2000: 1600
  };
  
  const hourlyRate = 120; // per person per hour
  
  let est = 0;

  if(state.pricingMode === "flat"){
    est = basePrices[state.squareFeet] || 550;
    est += (state.bedrooms * 50);
    est += (state.bathrooms * 80);
    
    if(state.cleanType === "deep") est *= 1.35;
    if(state.addons.hood) est += 250;
    if(state.addons.ac) est += 200;
    if(state.addons.windows) est += 150;
    if(state.addons.fridge) est += 100;
  } else {
    est = state.hours * state.workers * hourlyRate;
  }

  // Frequency discounts
  if(state.frequency === "weekly") est *= 0.85;
  if(state.frequency === "biweekly") est *= 0.90;
  if(state.frequency === "monthly") est *= 0.95;

  return Math.max(0, Math.round(est));
}

function initQuoteUI(){
  const root = document.querySelector("[data-quote]");
  if(!root) return;

  const els = {
    pricingMode: root.querySelector("#pricingMode"),
    squareFeet: root.querySelector("#squareFeet"),
    bedrooms: root.querySelector("#bedrooms"),
    bathrooms: root.querySelector("#bathrooms"),
    hours: root.querySelector("#hours"),
    workers: root.querySelector("#workers"),
    cleanType: root.querySelector("#cleanType"),
    frequency: root.querySelector("#frequency"),
    addonHood: root.querySelector("#addonHood"),
    addonAC: root.querySelector("#addonAC"),
    addonWindows: root.querySelector("#addonWindows"),
    addonFridge: root.querySelector("#addonFridge"),
    total: root.querySelector("[data-total]"),
    hiddenTotal: root.querySelector("#estimatedTotal")
  };

  function getState(){
    return {
      pricingMode: els.pricingMode?.value || "flat",
      squareFeet: Number(els.squareFeet?.value || 500),
      bedrooms: Number(els.bedrooms?.value || 2),
      bathrooms: Number(els.bathrooms?.value || 1),
      hours: Number(els.hours?.value || 3),
      workers: Number(els.workers?.value || 2),
      cleanType: els.cleanType?.value || "standard",
      frequency: els.frequency?.value || "oneoff",
      addons: {
        hood: !!els.addonHood?.checked,
        ac: !!els.addonAC?.checked,
        windows: !!els.addonWindows?.checked,
        fridge: !!els.addonFridge?.checked
      }
    };
  }

  function syncVisibility(){
    const mode = els.pricingMode?.value;
    const flatEls = root.querySelectorAll("[data-flat-only]");
    const hourlyEls = root.querySelectorAll("[data-hourly-only]");
    flatEls.forEach(e => e.style.display = mode === "flat" ? "block" : "none");
    hourlyEls.forEach(e => e.style.display = mode === "hourly" ? "block" : "none");
  }

  function render(){
    syncVisibility();
    const total = calcQuote(getState());
    if(els.total) els.total.textContent = total.toLocaleString();
    if(els.hiddenTotal) els.hiddenTotal.value = String(total);
  }

  root.addEventListener("input", render);
  render();
}

/* Mobile menu (basic) */
function initMobileMenu(){
  const btn = document.querySelector(".mobile-menu-btn");
  const nav = document.querySelector(".nav-links");
  
  if(btn && nav){
    btn.addEventListener("click", () => {
      nav.style.display = nav.style.display === "flex" ? "none" : "flex";
      nav.style.flexDirection = "column";
      nav.style.position = "absolute";
      nav.style.top = "60px";
      nav.style.right = "20px";
      nav.style.background = "rgba(17,26,46,0.95)";
      nav.style.padding = "20px";
      nav.style.borderRadius = "12px";
    });
  }
}

/* Init */
document.addEventListener("DOMContentLoaded", () => {
  initCookieUI();
  initQuoteUI();
  initMobileMenu();
});