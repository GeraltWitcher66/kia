(function () {
  "use strict";

  var doc = document;
  var body = doc.body;
  var head = doc.querySelector(".site-head");
  var nav = doc.getElementById("nav");
  var toggle = doc.querySelector(".menu-toggle");

  /* Header background on scroll ------------------------------------------ */
  if (head) {
    var syncHead = function () {
      head.classList.toggle("is-scrolled", window.scrollY > 16);
    };
    syncHead();
    window.addEventListener("scroll", syncHead, { passive: true });
  }

  /* Mobile navigation ---------------------------------------------------- */
  if (toggle && nav) {
    var setMenu = function (open) {
      body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "بستن منو" : "منو");
    };

    toggle.addEventListener("click", function () {
      setMenu(!body.classList.contains("nav-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && body.classList.contains("nav-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Scroll reveals ------------------------------------------------------- */
  var revealItems = Array.prototype.slice.call(
    doc.querySelectorAll("[data-reveal]")
  );

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    revealItems.forEach(function (el) {
      var siblings = el.parentElement
        ? Array.prototype.filter.call(el.parentElement.children, function (c) {
            return c.hasAttribute("data-reveal");
          })
        : [];
      var index = Math.max(0, siblings.indexOf(el));
      el.style.setProperty("--d", Math.min(index, 5) * 70 + "ms");
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.12 }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* Active navigation link ----------------------------------------------- */
  var sections = Array.prototype.slice.call(
    doc.querySelectorAll("main section[id]")
  );
  var navLinks = Array.prototype.slice.call(
    doc.querySelectorAll(".nav a[href^='#']")
  );

  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    var linkFor = function (id) {
      return navLinks.filter(function (a) {
        return a.getAttribute("href") === "#" + id;
      })[0];
    };

    var activeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (a) {
            a.removeAttribute("aria-current");
          });
          var link = linkFor(entry.target.id);
          if (link) link.setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      activeObserver.observe(section);
    });
  }

  /* Persian (Solar Hijri) year ------------------------------------------- */
  var yearEl = doc.getElementById("year");
  if (yearEl) {
    try {
      var formatted = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        year: "numeric",
      }).format(new Date());
      var digits = formatted.replace(/[^۰-۹0-9]/g, "");
      if (digits) yearEl.textContent = digits;
    } catch (error) {
      /* keep the static fallback year */
    }
  }
})();
