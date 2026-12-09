/* شروق مكة — التفاعلات (بدون أي مكتبات خارجية) */
(function () {
  "use strict";

  var WHATSAPP = "966547556051";
  var header = document.getElementById("siteHeader");
  var drawer = document.getElementById("drawer");
  var burger = document.getElementById("burger");
  var locked = false;

  /* ---------- الهيدر: يثبت أعلى الصفحة، ينزلق عند النزول ويعود عند الصعود ---------- */
  var lastY = window.scrollY || 0;
  var suppressUntil = 0;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var dy = y - lastY;

    header.classList.toggle("is-stuck", y > 40);

    if (y < 90) {
      header.classList.remove("is-hidden");
    } else if (dy > 6 && !locked && Date.now() > suppressUntil) {
      header.classList.add("is-hidden");
    } else if (dy < -6) {
      header.classList.remove("is-hidden");
    }

    if (Math.abs(dy) > 6) lastY = y;
    markActive();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", markActive, { passive: true });
  onScroll();

  /* ---------- القائمة الجانبية ---------- */
  function openDrawer() {
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    burger.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
    locked = true;
  }
  function closeDrawer() {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
    header.classList.remove("is-hidden");
    locked = false;
  }
  burger.addEventListener("click", function () { locked ? closeDrawer() : openDrawer(); });
  document.addEventListener("click", function (e) {
    var anchor = e.target.closest('a[href^="#"]');
    if (anchor) {
      suppressUntil = Date.now() + 1000;
      header.classList.remove("is-hidden");
    }
  });
  drawer.addEventListener("click", function (e) {
    if (e.target.closest("[data-close-drawer]")) closeDrawer();
    if (e.target.closest(".drawer-nav a, .drawer-foot a")) closeDrawer();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (locked) closeDrawer();
      if (lightbox.classList.contains("is-open")) closeLightbox();
    }
  });

  /* ---------- ظهور تدريجي ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          ro.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- تفعيل رابط القسم الحالي ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-desktop a"));
  var targets = navLinks
    .map(function (a) {
      var href = a.getAttribute("href") || "";
      return href.charAt(0) === "#" ? { link: a, sec: document.querySelector(href) } : null;
    })
    .filter(function (t) { return t && t.sec; });

  function markActive() {
    if (!targets) return;
    var y = (window.scrollY || 0) + 140;
    var current = null;
    targets.forEach(function (t) {
      if (t.sec.offsetTop <= y) current = t;
    });
    targets.forEach(function (t) { t.link.classList.toggle("is-active", t === current); });
  }
  markActive();

  /* ---------- التبويبات (الفنادق) ---------- */
  var tabs = document.querySelectorAll(".tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.toggle("is-active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
        var panel = document.getElementById(t.getAttribute("data-tab"));
        if (panel) panel.hidden = t !== tab;
      });
    });
  });

  /* ---------- اللايت بوكس ---------- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCount = document.getElementById("lbCount");
  var items = [];
  var index = 0;

  function collect(group, clicked) {
    var root = document.querySelector('[data-gallery="' + group + '"]');
    var wrap = clicked.closest("[data-gallery]");
    var scope = wrap ? wrap : root;
    if (!scope) return [];
    return Array.prototype.slice.call(scope.querySelectorAll(".shot img"));
  }

  function show(i) {
    if (!items.length) return;
    index = (i + items.length) % items.length;
    var img = items[index];
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt || "";
    lbCount.textContent = (index + 1) + " / " + items.length;
  }

  function openLightbox(img) {
    var group = img.closest("[data-gallery]");
    items = collect(group ? group.getAttribute("data-gallery") : "", img);
    var start = items.indexOf(img);
    show(start < 0 ? 0 : start);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    locked = true;
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    locked = false;
    lbImg.src = "";
  }

  document.addEventListener("click", function (e) {
    var shot = e.target.closest(".shot");
    if (shot) {
      var img = shot.querySelector("img");
      if (img) openLightbox(img);
      return;
    }
    var lb = e.target.closest("[data-lb]");
    if (lb) {
      var act = lb.getAttribute("data-lb");
      if (act === "close") closeLightbox();
      if (act === "prev") show(index - 1);
      if (act === "next") show(index + 1);
    }
  });

  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox || e.target.id === "lbImg") closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "ArrowRight") show(index - 1);
    if (e.key === "ArrowLeft") show(index + 1);
    if (e.key === "Escape") closeLightbox();
  });

  /* سحب أفقي على الجوال */
  var tx = 0;
  lightbox.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 55) show(index + (dx > 0 ? -1 : 1));
  }, { passive: true });

  /* ---------- نموذج الحجز ---------- */
  var form = document.getElementById("bookingForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;

      var v = function (id) {
        var el = document.getElementById(id);
        return el && el.value ? el.value.trim() : "";
      };

      var lines = [
        "السلام عليكم، أرغب في حجز رحلة عمرة مع شروق مكة",
        "",
        "الاسم: " + v("fName"),
        "الجوال: " + v("fPhone"),
        "الباقة: " + v("fPackage"),
        "عدد الأشخاص: " + v("fPeople"),
        "تاريخ السفر: " + (v("fDate") || "غير محدد"),
        "المدة: " + v("fDays")
      ];
      var note = v("fNote");
      if (note) lines.push("ملاحظات: " + note);

      var url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
    });
  }

  /* ---------- السنة ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
