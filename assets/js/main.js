(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var isEn = root.lang === "en";
  var S = window.KIA_SITE || {};

  var head = doc.querySelector(".site-head");
  var nav = doc.getElementById("nav");
  var toggle = doc.querySelector(".menu-toggle");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------ site */
  /* Every [data-site] hook is filled from assets/js/site-config.js. */
  (function fillSite() {
    var lang = isEn ? "en" : "fa";
    var local = S[lang] || {};
    var text = {
      email: S.email,
      phone: !isEn && S.phoneDisplay ? S.phoneDisplay : S.phoneDisplayEn,
      address: local.address,
      "address-short": local.addressShort,
      hours: local.hours,
    };

    Array.prototype.forEach.call(
      doc.querySelectorAll("[data-site]"),
      function (el) {
        var key = el.getAttribute("data-site");
        if (key === "phone") {
          if (text.phone) el.textContent = text.phone;
          if (S.phoneHref) el.setAttribute("href", S.phoneHref);
          return;
        }
        if (text[key] !== undefined && text[key] !== "") {
          el.textContent = text[key];
        }
      }
    );

    Array.prototype.forEach.call(
      doc.querySelectorAll("[data-mail]"),
      function (el) {
        if (!S.email) return;
        el.setAttribute("href", "mailto:" + S.email);
        if (el.hasAttribute("data-mail-text")) el.textContent = S.email;
      }
    );

    Array.prototype.forEach.call(
      doc.querySelectorAll("[data-map]"),
      function (el) {
        if (S.mapUrl) el.setAttribute("href", S.mapUrl);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
      }
    );

    Array.prototype.forEach.call(
      doc.querySelectorAll("[data-social]"),
      function (el) {
        var key = el.getAttribute("data-social");
        var entry = (S.social || []).filter(function (item) {
          return item.key === key;
        })[0];
        if (!entry) return;
        el.setAttribute("href", entry.url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
        var label = el.querySelector("[data-social-label]");
        if (label) label.textContent = entry.label;
      }
    );
  })();

  /* ---------------------------------------------------------------- header */
  if (head) {
    var syncHead = function () {
      head.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncHead();
    window.addEventListener("scroll", syncHead, { passive: true });
  }

  /* ------------------------------------------------------------ navigation */
  if (toggle && nav) {
    var setMenu = function (open) {
      body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute(
        "aria-label",
        open ? (isEn ? "Close menu" : "بستن منو") : isEn ? "Menu" : "منو"
      );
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

  /* --------------------------------------------------------------- reveals */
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
      el.style.setProperty("--d", Math.min(index, 6) * 60 + "ms");
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.1 }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* -------------------------------------------------------- active section */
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

  /* ---------------------------------------------------------------- filter */
  var filterButtons = Array.prototype.slice.call(
    doc.querySelectorAll("[data-filter]")
  );
  var grid = doc.querySelector("[data-work-grid]");
  var countLine = doc.querySelector("[data-work-count]");

  if (grid && filterButtons.length) {
    var tiles = Array.prototype.slice.call(
      grid.querySelectorAll("[data-service]")
    );
    var words = isEn
      ? ["", "one", "two", "three", "four", "five", "six"]
      : ["", "یک", "دو", "سه", "چهار", "پنج", "شش"];

    var sayCount = function (value, shown) {
      if (!countLine) return;
      var button = filterButtons.filter(function (b) {
        return b.getAttribute("data-filter") === value;
      })[0];
      var label = button
        ? button.getAttribute("data-count-label") || button.textContent
        : "";
      var count = words[shown] || String(shown);
      if (isEn) {
        countLine.textContent =
          shown === 6
            ? "Six case studies across every discipline"
            : count.charAt(0).toUpperCase() +
              count.slice(1) +
              (shown === 1 ? " case study" : " case studies") +
              " in " +
              label;
      } else {
        countLine.textContent =
          shown === 6
            ? "شش مطالعه موردی در همهٔ تخصص‌ها"
            : count + " مطالعه موردی در " + label;
      }
    };

    var applyFilter = function (value, remember) {
      filterButtons.forEach(function (button) {
        button.setAttribute(
          "aria-pressed",
          button.getAttribute("data-filter") === value ? "true" : "false"
        );
      });

      var shown = 0;
      tiles.forEach(function (tile) {
        var services = (tile.getAttribute("data-service") || "").split(" ");
        var match = value === "all" || services.indexOf(value) !== -1;
        tile.hidden = !match;
        if (match) shown += 1;
      });

      sayCount(value, shown);

      if (remember && window.history && window.history.replaceState) {
        var base = window.location.pathname + window.location.hash;
        window.history.replaceState(
          null,
          "",
          value === "all" ? base : base + "?service=" + value
        );
      }
    };

    var known = filterButtons.map(function (button) {
      return button.getAttribute("data-filter");
    });
    var requested = "all";
    try {
      requested =
        new URLSearchParams(window.location.search).get("service") || "all";
    } catch (error) {
      requested = "all";
    }
    if (known.indexOf(requested) === -1) requested = "all";

    applyFilter(requested, false);

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        applyFilter(button.getAttribute("data-filter"), true);
      });
    });
  }

  /* -------------------------------------------------------- process rail */
  var steps = doc.querySelector(".steps");
  var stepsFill = doc.querySelector(".steps__fill");

  if (steps && stepsFill && !reduceMotion.matches) {
    var syncSteps = function () {
      var rect = steps.getBoundingClientRect();
      var vh = window.innerHeight || root.clientHeight;
      var start = vh * 0.88;
      var span = rect.height + vh * 0.3;
      var p = (start - rect.top) / span;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      stepsFill.style.setProperty("--p", p.toFixed(3));
    };

    syncSteps();
    window.addEventListener("scroll", syncSteps, { passive: true });
    window.addEventListener("resize", syncSteps);
  }

  /* ----------------------------------------------------------------- form */
  var form = doc.getElementById("start-form");
  var success = doc.getElementById("form-success");

  if (form && success) {
    var fa = !isEn;
    var copy = {
      name: fa ? "نام خود را بنویسید." : "Please enter your name.",
      brand: fa ? "نام برند یا کسب‌وکار را بنویسید." : "Please enter the brand name.",
      phone: fa
        ? "شماره تماس را کامل بنویسید؛ دست‌کم ۸ رقم."
        : "Please enter a full phone number (at least 8 digits).",
      email: fa
        ? "اگر ایمیل می‌نویسید، نشانی کامل باشد."
        : "If you add an email, make it a complete address.",
    };

    var setError = function (field, message) {
      var holder = field.closest(".field");
      if (!holder) return;
      var note = holder.querySelector(".field__error");
      if (!message) {
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
        if (note) note.remove();
        return;
      }
      field.setAttribute("aria-invalid", "true");
      if (!note) {
        note = doc.createElement("p");
        note.className = "field__error";
        note.id = (field.id || "field") + "-error";
        holder.appendChild(note);
      }
      note.textContent = message;
      field.setAttribute("aria-describedby", note.id);
    };

    var digits = function (value) {
      return value
        .replace(/[\u06F0-\u06F9]/g, function (d) {
          return String(d.charCodeAt(0) - 0x06f0);
        })
        .replace(/[\u0660-\u0669]/g, function (d) {
          return String(d.charCodeAt(0) - 0x0660);
        })
        .replace(/[^\d]/g, "");
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var data = new FormData(form);
      var value = function (name) {
        return String(data.get(name) || "").trim();
      };

      var fName = form.querySelector('[name="name"]');
      var fBrand = form.querySelector('[name="brand"]');
      var fPhone = form.querySelector('[name="phone"]');
      var fEmail = form.querySelector('[name="email"]');

      var name = value("name");
      var brand = value("brand");
      var phone = value("phone");
      var email = value("email");
      var note = value("note");
      var budget = value("budget");
      var needs = data.getAll("need").map(String);
      var problems = [];

      setError(fName, "");
      setError(fBrand, "");
      setError(fPhone, "");
      setError(fEmail, "");

      if (name.length < 2) {
        setError(fName, copy.name);
        problems.push(fName);
      }
      if (brand.length < 2) {
        setError(fBrand, copy.brand);
        problems.push(fBrand);
      }
      if (digits(phone).length < 8) {
        setError(fPhone, copy.phone);
        problems.push(fPhone);
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setError(fEmail, copy.email);
        problems.push(fEmail);
      }

      if (problems.length) {
        problems[0].focus();
        return;
      }

      var lines = [
        fa ? "درخواست شروع پروژه — کیا" : "Project enquiry — KIA",
        "",
        (fa ? "نام: " : "Name: ") + name,
        (fa ? "برند: " : "Brand: ") + brand,
        (fa ? "شماره تماس: " : "Phone: ") + phone,
        (fa ? "ایمیل: " : "Email: ") + (email || "—"),
        (fa ? "بودجه تقریبی: " : "Budget: ") + (budget || "—"),
        (fa ? "نوع نیاز: " : "Needs: ") +
          (needs.length ? needs.join(fa ? "، " : ", ") : "—"),
        "",
        fa ? "توضیح:" : "Brief:",
        note || "—",
      ];

      var mail = success.querySelector("[data-success-mail]");
      if (mail && S.email) {
        mail.setAttribute(
          "href",
          "mailto:" +
            S.email +
            "?subject=" +
            encodeURIComponent(
              (fa ? "درخواست شروع پروژه — " : "Project enquiry — ") + brand
            ) +
            "&body=" +
            encodeURIComponent(lines.join("\n"))
        );
      }

      form.hidden = true;
      success.hidden = false;
      success.setAttribute("tabindex", "-1");
      success.focus({ preventScroll: true });
      success.scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth",
        block: "center",
      });
    });
  }

  /* ----------------------------------------------------------------- year */
  var yearEl = doc.getElementById("year");
  if (yearEl) {
    var now = new Date();
    if (isEn) {
      yearEl.textContent = String(now.getFullYear());
    } else {
      try {
        var formatted = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
          year: "numeric",
        }).format(now);
        var passed = formatted.replace(/[^۰-۹]/g, "");
        if (passed) yearEl.textContent = passed;
      } catch (error) {
        /* the static fallback year stays in place */
      }
    }
  }
})();
