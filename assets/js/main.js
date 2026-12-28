(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var LANG_KEY = "site-lang";
  var THEME_KEY = "site-theme";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Theme */

  function applyTheme(theme) {
    theme = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", theme);
    doc.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(theme === "dark"));
    });
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
  }

  function initialTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (e) {}
    return "light";
  }

  doc.addEventListener("click", function (e) {
    var target = e.target.closest ? e.target : null;
    var themeBtn = target && target.closest("[data-theme-toggle]");
    if (themeBtn) {
      applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
      return;
    }
    var langBtn = target && target.closest(".lang__btn[data-lang]");
    if (langBtn) {
      applyLang(langBtn.getAttribute("data-lang"));
    }
  });
  applyTheme(initialTheme());

  /* Language */

  function applyLang(lang) {
    lang = lang === "en" ? "en" : "ru";
    root.lang = lang;
    doc.querySelectorAll("[data-en]").forEach(function (el) {
      var value = lang === "en" ? el.getAttribute("data-en") : el.getAttribute("data-ru");
      if (value !== null) {
        el.textContent = value;
      }
    });
    doc.querySelectorAll("[data-en-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", el.getAttribute("data-" + lang + "-placeholder"));
    });
    doc.querySelectorAll("[data-en-aria-label]").forEach(function (el) {
      el.setAttribute("aria-label", el.getAttribute("data-" + lang + "-aria-label"));
    });
    doc.querySelectorAll("[data-en-alt]").forEach(function (el) {
      el.setAttribute("alt", el.getAttribute("data-" + lang + "-alt"));
    });
    doc.querySelectorAll("[data-en-content]").forEach(function (el) {
      el.setAttribute("content", el.getAttribute("data-" + lang + "-content"));
    });
    doc.querySelectorAll(".lang__btn").forEach(function (btn) {
      var active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (e) {}
  }

  function initialLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === "ru" || saved === "en") {
        return saved;
      }
    } catch (e) {}
    var param = new URLSearchParams(window.location.search).get("lang");
    return param === "en" ? "en" : "ru";
  }

  applyLang(initialLang());

  /* Mobile menu */

  var burger = doc.querySelector(".burger");
  var nav = doc.getElementById("nav");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    doc.body.style.overflow = open ? "hidden" : "";
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      setMenu(!nav.classList.contains("is-open"));
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1180 && nav.classList.contains("is-open")) {
        setMenu(false);
      }
    });
  }

  /* Progress bar & back to top */

  var progressBar = doc.querySelector("[data-progress]");
  var toTop = doc.querySelector("[data-to-top]");
  var ticking = false;

  function onScroll() {
    ticking = false;
    var max = root.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progressBar) {
      progressBar.style.transform = "scaleX(" + ratio + ")";
    }
    if (toTop) {
      toTop.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.5);
    }
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", onScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* Reveal on scroll */

  var revealItems = doc.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* Showcase slider */

  var slider = doc.querySelector("[data-slider]");

  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".showcase__slide"));
    var dots = Array.prototype.slice.call(slider.querySelectorAll(".showcase__dot"));
    var current = 0;
    var timer = null;
    var DELAY = 5500;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === current);
        dot.setAttribute("aria-selected", String(i === current));
      });
    }

    function stopAuto() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function startAuto() {
      if (reduceMotion) {
        return;
      }
      stopAuto();
      timer = window.setInterval(function () {
        showSlide(current + 1);
      }, DELAY);
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        showSlide(i);
        startAuto();
      });
    });

    slider.addEventListener("mouseenter", stopAuto);
    slider.addEventListener("mouseleave", startAuto);
    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) {
        stopAuto();
      } else {
        startAuto();
      }
    });

    showSlide(0);
    startAuto();
  }

  /* Photo carousel */

  var viewport = doc.querySelector("[data-carousel-viewport]");
  var prevBtn = doc.querySelector("[data-carousel-prev]");
  var nextBtn = doc.querySelector("[data-carousel-next]");

  if (viewport && prevBtn && nextBtn) {
    var scrollCarousel = function (dir) {
      viewport.scrollBy({
        left: dir * Math.max(viewport.clientWidth * 0.7, 320),
        behavior: reduceMotion ? "auto" : "smooth"
      });
    };
    prevBtn.addEventListener("click", function () {
      scrollCarousel(-1);
    });
    nextBtn.addEventListener("click", function () {
      scrollCarousel(1);
    });
  }

  /* Bio modal */

  function openDialog(dialog) {
    if (!dialog || typeof dialog.showModal !== "function") {
      return;
    }
    dialog.showModal();
    root.style.overflow = "hidden";
  }

  doc.querySelectorAll("dialog").forEach(function (dialog) {
    dialog.addEventListener("close", function () {
      root.style.overflow = "";
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) {
        dialog.close();
      }
    });
    dialog.querySelectorAll("[data-close-dialog]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        dialog.close();
      });
    });
  });

  doc.querySelectorAll("[data-open-dialog]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openDialog(doc.getElementById(btn.getAttribute("data-open-dialog")));
    });
  });

  /* Footer year */

  doc.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
