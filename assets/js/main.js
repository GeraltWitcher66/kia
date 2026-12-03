(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     One place to change the studio's contact details.
     Everything marked [data-mail] in the markup follows it.
     ---------------------------------------------------------------------- */
  var SITE = {
    email: "hello@kia.studio",
  };

  var doc = document;
  var body = doc.body;
  var head = doc.querySelector(".site-head");
  var nav = doc.getElementById("nav");
  var toggle = doc.querySelector(".menu-toggle");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Contact email -------------------------------------------------------- */
  Array.prototype.forEach.call(doc.querySelectorAll("[data-mail]"), function (el) {
    el.setAttribute("href", "mailto:" + SITE.email);
    if (el.hasAttribute("data-mail-text")) el.textContent = SITE.email;
    if (el.hasAttribute("data-mail-subject")) {
      el.setAttribute(
        "href",
        "mailto:" +
          SITE.email +
          "?subject=" +
          encodeURIComponent(
            "درخواست شروع پروژه — " + el.getAttribute("data-mail-subject")
          )
      );
    }
  });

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

  /* Active navigation on the home page ----------------------------------- */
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

  /* Work filter ---------------------------------------------------------- */
  var chips = Array.prototype.slice.call(doc.querySelectorAll("[data-filter]"));
  var grid = doc.querySelector("[data-work-grid]");

  if (grid && chips.length) {
    var tiles = Array.prototype.slice.call(
      grid.querySelectorAll("[data-service]")
    );

    var applyFilter = function (value, remember) {
      chips.forEach(function (chip) {
        chip.setAttribute(
          "aria-pressed",
          chip.getAttribute("data-filter") === value ? "true" : "false"
        );
      });

      tiles.forEach(function (tile) {
        var services = (tile.getAttribute("data-service") || "").split(" ");
        tile.hidden = value !== "all" && services.indexOf(value) === -1;
      });

      if (remember && window.history && window.history.replaceState) {
        var base = window.location.pathname + window.location.hash;
        window.history.replaceState(
          null,
          "",
          value === "all" ? base : base + "?service=" + value
        );
      }
    };

    var known = chips.map(function (chip) {
      return chip.getAttribute("data-filter");
    });
    var requested = "";
    try {
      requested =
        new URLSearchParams(window.location.search).get("service") || "all";
    } catch (error) {
      requested = "all";
    }
    if (known.indexOf(requested) === -1) requested = "all";

    applyFilter(requested, false);

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        applyFilter(chip.getAttribute("data-filter"), true);
      });
    });
  }

  /* Process progress rail ------------------------------------------------ */
  var steps = doc.querySelector(".steps");
  var stepsFill = doc.querySelector(".steps__fill");

  if (steps && stepsFill && !reduceMotion.matches) {
    var syncSteps = function () {
      var rect = steps.getBoundingClientRect();
      var vh = window.innerHeight || doc.documentElement.clientHeight;
      var start = vh * 0.86;
      var span = rect.height + vh * 0.36;
      var p = (start - rect.top) / span;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      stepsFill.style.setProperty("--p", p.toFixed(3));
    };

    syncSteps();
    window.addEventListener("scroll", syncSteps, { passive: true });
    window.addEventListener("resize", syncSteps);
  }

  /* Start-a-project form: builds a mail draft, stores nothing ------------ */
  var form = doc.getElementById("start-form");
  var status = doc.getElementById("form-status");

  if (form) {
    var say = function (message) {
      if (status) status.textContent = message;
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var data = new FormData(form);
      var value = function (name) {
        return String(data.get(name) || "").trim();
      };

      var name = value("name");
      var brand = value("brand");
      var phone = value("phone");
      var note = value("note");
      var needs = data.getAll("need").map(String);

      var missing = [];
      if (!name) missing.push("نام");
      if (!brand) missing.push("نام برند");

      if (missing.length) {
        say("برای شروع، این بخش‌ها را پر کنید: " + missing.join("، ") + ".");
        var first = form.querySelector('[name="' + (name ? "brand" : "name") + '"]');
        if (first) first.focus();
        return;
      }

      var lines = [
        "درخواست شروع پروژه — کیا",
        "",
        "نام: " + name,
        "برند: " + brand,
        "شماره تماس: " + (phone || "—"),
        "نوع نیاز: " + (needs.length ? needs.join("، ") : "—"),
        "",
        "توضیح:",
        note || "—",
        "",
        "— ارسال‌شده از وب‌سایت کیا",
      ];

      var href =
        "mailto:" +
        SITE.email +
        "?subject=" +
        encodeURIComponent("درخواست شروع پروژه — " + brand) +
        "&body=" +
        encodeURIComponent(lines.join("\n"));

      window.location.href = href;
      say(
        "ایمیل آماده شد. اگر برنامهٔ ایمیل باز نشد، پیام را در همین صفحه نگه دارید یا به " +
          SITE.email +
          " بنویسید."
      );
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
