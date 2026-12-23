(function () {
  "use strict";

  var WA_NUMBER = "917838169219";

  /* Header shadow on scroll */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.querySelector(".nav-toggle-text").textContent = open ? "Close" : "Menu";
    nav.classList.toggle("open", open);
    document.body.classList.toggle("nav-open", open);
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 1000px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* Gentle scroll reveal */
  var items = document.querySelectorAll(".reveal, .reveal-stagger");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* Contact form → WhatsApp */
  var form = document.getElementById("contact-form");
  if (!form) return;

  var serviceSelect = form.querySelector("#service");
  var params = new URLSearchParams(window.location.search);
  var wanted = params.get("service");
  if (wanted && serviceSelect) {
    Array.prototype.forEach.call(serviceSelect.options, function (opt) {
      if (opt.dataset.key === wanted) serviceSelect.value = opt.value;
    });
  }

  function showError(input, message) {
    var err = document.getElementById(input.id + "-error");
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (err) {
      err.textContent = message || "";
      err.classList.toggle("show", !!message);
    }
  }

  function validate() {
    var ok = true;
    var name = form.elements.name;
    var phone = form.elements.phone;
    var email = form.elements.email;

    if (!name.value.trim()) { showError(name, "Please tell us your name."); ok = false; }
    else showError(name, "");

    var digits = phone.value.replace(/\D/g, "");
    if (!digits) { showError(phone, "Please add a phone number so we can reach you."); ok = false; }
    else if (digits.length < 10 || digits.length > 13) { showError(phone, "Please check the phone number. It should have 10 digits."); ok = false; }
    else showError(phone, "");

    var ev = email.value.trim();
    if (ev && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ev)) { showError(email, "Please check the email address."); ok = false; }
    else showError(email, "");

    return ok;
  }

  ["name", "phone", "email"].forEach(function (n) {
    form.elements[n].addEventListener("blur", function () {
      if (this.getAttribute("aria-invalid") === "true") validate();
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) {
      var firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      return;
    }

    var f = form.elements;
    var lines = ["Hello Zipkul, I'd like to talk about growing my business online.", ""];
    lines.push("Name: " + f.name.value.trim());
    if (f.business.value.trim()) lines.push("Business name: " + f.business.value.trim());
    lines.push("Phone: " + f.phone.value.trim());
    if (f.email.value.trim()) lines.push("Email: " + f.email.value.trim());
    if (f.service.value) lines.push("Service needed: " + f.service.value);
    if (f.message.value.trim()) { lines.push(""); lines.push("Message: " + f.message.value.trim()); }

    var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));

    var status = document.getElementById("form-status");
    var fallback = document.getElementById("wa-fallback");
    if (fallback) fallback.href = url;
    if (status) {
      status.classList.add("show");
      status.focus();
    }

    var win = window.open(url, "_blank");
    if (win) win.opener = null;
    else window.location.href = url;
  });
})();
