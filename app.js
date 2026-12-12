(() => {
  const cfg = window.STORE_CONFIG || {};

  // Initialize AOS (Animate On Scroll) while respecting reduced-motion preferences
  if (window.AOS && typeof window.AOS.init === "function") {
    window.AOS.init({
      duration: 650,
      easing: "ease-out-cubic",
      once: true,
      offset: 50,
      disable: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
    });
  }

  // Bind store config values into the DOM
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (key && cfg[key]) {
      el.textContent = cfg[key];
    }
  });

  // Hero visual switcher with subtle crossfade
  const previewImg = document.getElementById("hero-preview-img");
  const tabs = document.querySelectorAll(".visual-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const src = tab.getAttribute("data-preview-src");
      const alt = tab.getAttribute("data-preview-alt");
      if (previewImg && src && previewImg.getAttribute("src") !== src) {
        previewImg.classList.add("is-switching");
        window.setTimeout(() => {
          previewImg.src = src;
          if (alt) previewImg.alt = alt;
          previewImg.classList.remove("is-switching");
        }, 120);
      }
      tabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
    });
  });

  // Smart sticky mobile buy bar: show only AFTER scrolling past the hero offer card
  const stickyBar = document.getElementById("mobile-sticky-bar");
  const heroOffer = document.getElementById("hero-offer");
  if (stickyBar && heroOffer) {
    const syncStickyBar = () => {
      const passedHeroOffer = heroOffer.getBoundingClientRect().bottom < 20;
      stickyBar.classList.toggle("is-visible", passedHeroOffer);
      stickyBar.setAttribute("aria-hidden", String(!passedHeroOffer));
    };
    window.addEventListener("scroll", syncStickyBar, { passive: true });
    window.addEventListener("resize", syncStickyBar, { passive: true });
    syncStickyBar();
  }

  // Native <dialog> checkout modal with light-dismiss fallback
  const dialog = document.getElementById("checkout-dialog");
  const nameInput = document.getElementById("buyer-name");
  const errorBox = document.getElementById("form-error");

  // Fire Meta Pixel ViewContent on landing page view
  if (typeof window.fbq === "function") {
    window.fbq("track", "ViewContent", {
      content_name: cfg.productTitle || "Ventre Plat 30 Jours",
      content_type: "product",
      value: 3900,
      currency: "XOF"
    });
  }

  // Floating WhatsApp assistance button
  const waFloat = document.getElementById("whatsapp-float");
  if (waFloat && cfg.whatsappNumber) {
    const cleanPhone = String(cfg.whatsappNumber).replace(/\D/g, "");
    const helpMsg = encodeURIComponent(
      `Bonjour ${cfg.brandName || "Klyra"} ! J'ai une question avant de commander le guide "${cfg.productTitle || "Ventre Plat 30 Jours"}" (${cfg.price || "3 900 F CFA"}).`
    );
    waFloat.setAttribute("href", `https://wa.me/${cleanPhone}?text=${helpMsg}`);
    waFloat.addEventListener("click", () => {
      if (typeof window.fbq === "function") {
        window.fbq("track", "Contact", { content_name: "WhatsApp Assistance" });
      }
    });
  }

  document.querySelectorAll("[data-open-checkout]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (typeof window.fbq === "function") {
        window.fbq("track", "InitiateCheckout", {
          content_name: cfg.productTitle || "Ventre Plat 30 Jours",
          value: 3900,
          currency: "XOF"
        });
      }
      if (cfg.checkoutUrl && cfg.checkoutUrl.trim() !== "") {
        const targetUrl = cfg.checkoutUrl.trim();
        window.setTimeout(() => {
          window.location.href = targetUrl;
        }, 180);
        return;
      }
      if (dialog && typeof dialog.showModal === "function") {
        if (errorBox) {
          errorBox.hidden = true;
          errorBox.textContent = "";
        }
        dialog.showModal();
        nameInput?.focus();
      }
    });
  });

  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  // Handle checkout submission (Chariow/Maketou/FedaPay URL or WhatsApp fallback)
  const form = document.getElementById("checkout-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const contact = String(data.get("contact") || "").trim();
      const payment = String(data.get("payment") || "Mobile Money");

      if (!name || !contact) {
        if (errorBox) {
          errorBox.textContent = "Veuillez renseigner votre prénom et votre WhatsApp ou Email pour recevoir le PDF.";
          errorBox.hidden = false;
        }
        return;
      }

      if (errorBox) {
        errorBox.hidden = true;
        errorBox.textContent = "";
      }

      if (cfg.checkoutUrl && cfg.checkoutUrl.trim() !== "") {
        window.open(cfg.checkoutUrl.trim(), "_blank", "noopener,noreferrer");
        dialog?.close();
        return;
      }

      const msg = encodeURIComponent(
        `Bonjour ! Je souhaite commander le guide "${cfg.productTitle || "Ventre Plat 30 Jours"}" (${cfg.price || "3 900 F CFA"}).\n` +
        `Prénom : ${name}\n` +
        `Contact livraison PDF : ${contact}\n` +
        `Moyen de paiement souhaité : ${payment}`
      );
      const phone = (cfg.whatsappNumber || "").replace(/\D/g, "");
      const waUrl = `https://wa.me/${phone}?text=${msg}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      dialog?.close();
    });
  }
})();
