(function () {
  var EMAIL = "kevoagency.co@gmail.com";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var form = document.getElementById("leadForm");
  if (form) {
    var status = document.getElementById("formStatus");
    var btn = form.querySelector("[type=submit]");
    function show(kind, html) {
      status.className = "status " + kind;
      status.innerHTML = html;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.bot_field && form.bot_field.value) {
        show("ok", "Thanks.");
        return;
      }
      var name = (form.name.value || "").trim();
      var business = (form.business.value || "").trim();
      var trade = form.trade.value || "";
      var phone = (form.phone.value || "").trim();
      var email = (form.email.value || "").trim();
      var time = form.best_time ? form.best_time.value : "";
      var message = form.message ? (form.message.value || "").trim() : "";
      var consent = form.consent && form.consent.checked;
      if (!name || !business || !trade || !phone || !email) {
        show("err", form.getAttribute("data-err-required") || "Please fill in the required fields.");
        return;
      }
      var lines = [
        "New Kevo Agency demo request",
        "",
        "Name: " + name,
        "Business: " + business,
        "Trade: " + trade,
        "Phone: " + phone,
        "Email: " + email,
        "Best time: " + (time || "any"),
        "Text OK: " + (consent ? "yes" : "no"),
        "Page: " + location.href,
        "",
        "Message:",
        message || "(none)"
      ];
      var subject = "Demo request: " + business + " (" + trade + ")";
      var href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
      window.location.href = href;
      show("ok", form.getAttribute("data-ok") || "Your email app should open with the request filled in. If it does not, email us at " + EMAIL + ".");
      if (btn) btn.textContent = form.getAttribute("data-btn-done") || "Open your email app";
    });
  }

  var reveals = document.querySelectorAll("[data-reveal]");
  if (reduce) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  var phone3d = document.querySelector(".hero .phone-3d");
  if (phone3d && !reduce) {
    var ry = -16, rx = 8, ty = -16, tx = 8;
    var ticking = false;
    function targetFromScroll() {
      var rect = phone3d.getBoundingClientRect();
      var mid = rect.top + rect.height / 2;
      var p = (mid / window.innerHeight) * 2 - 1; // -1 top, 1 bottom
      ty = Math.max(-22, Math.min(18, -16 + p * -14));
      tx = Math.max(-2, Math.min(14, 8 + p * 8));
    }
    function tick() {
      ry += (ty - ry) * 0.08;
      rx += (tx - rx) * 0.08;
      phone3d.style.setProperty("--ry", ry.toFixed(2) + "deg");
      phone3d.style.setProperty("--rx", rx.toFixed(2) + "deg");
      if (Math.abs(ty - ry) > 0.05 || Math.abs(tx - rx) > 0.05) {
        requestAnimationFrame(tick);
      } else {
        ticking = false;
      }
    }
    function onScroll() {
      targetFromScroll();
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(tick);
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  var scroller = document.querySelector(".scroller");
  if (scroller && !reduce) {
    var items = scroller.querySelectorAll(".item");
    function tilt() {
      var c = scroller.getBoundingClientRect().left + scroller.clientWidth / 2;
      items.forEach(function (item) {
        var r = item.getBoundingClientRect();
        var mid = r.left + r.width / 2;
        var d = (mid - c) / r.width;
        var rot = Math.max(-18, Math.min(18, d * 12));
        var z = (1 - Math.min(1, Math.abs(d) * 0.35)).toFixed(3);
        item.style.transform = "rotateY(" + (-rot).toFixed(2) + "deg) scale(" + z + ")";
      });
    }
    scroller.addEventListener("scroll", tilt, { passive: true });
    window.addEventListener("resize", tilt, { passive: true });
    tilt();
  }

  if (!reduce) {
    var start = function () {
      var canvas = document.getElementById("hero-canvas");
      if (!canvas) return;
      import("./scene.js").then(function (mod) { mod.mount(canvas); }).catch(function () {});
    };
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1800 });
    else setTimeout(start, 600);
  }
})();
