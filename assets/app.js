/* 데일리 꿀템 모음 — 목록 렌더링 · 검색 · 호수 필터 */
(function () {
  "use strict";

  var data = window.GGULTEM_DATA || {};
  var site = data.site || {};
  var products = (data.products || []).slice().sort(function (a, b) {
    return b.no - a.no; // 최신 호가 맨 위
  });

  var input = document.getElementById("searchInput");
  var clearBtn = document.getElementById("clearBtn");
  var form = document.getElementById("searchForm");
  var chipsEl = document.getElementById("chips");
  var grid = document.getElementById("grid");
  var emptyEl = document.getElementById("empty");
  var emptyReset = document.getElementById("emptyReset");
  var resultCount = document.getElementById("resultCount");

  var latestNo = products.length ? products[0].no : null;

  // 정적 문구·링크
  var ytLink = document.getElementById("ytLink");
  if (site.channelUrl && ytLink) ytLink.href = site.channelUrl;
  var disclosure = document.getElementById("disclosure");
  if (disclosure) {
    disclosure.textContent =
      site.disclosure ||
      "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
  }
  var footHandle = document.getElementById("footHandle");
  if (footHandle) footHandle.textContent = site.channelHandle || "";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ── 검색 ─────────────────────────────
  function haystack(p) {
    return [p.no, p.no + "호", p.name]
      .concat(p.keywords || [])
      .join(" ")
      .toLowerCase();
  }

  function matches(p, rawQuery) {
    var q = rawQuery.trim().toLowerCase();
    if (!q) return true;

    // "5", "5호" 처럼 번호만 입력하면 해당 호수만 정확히
    var numOnly = q.match(/^(\d+)\s*호?$/);
    if (numOnly) return p.no === Number(numOnly[1]);

    // 그 외에는 상품명·키워드·호수 문자열에 모든 단어가 포함되는지
    var hay = haystack(p);
    return q.split(/\s+/).every(function (term) {
      return hay.indexOf(term) !== -1;
    });
  }

  // ── 칩 ───────────────────────────────
  function buildChips() {
    var html = '<button type="button" class="chip" data-key="" aria-pressed="true">전체</button>';
    products.forEach(function (p) {
      var isNew = p.no === latestNo ? '<span class="chip-new" aria-hidden="true"></span>' : "";
      html +=
        '<button type="button" class="chip" data-key="' +
        p.no +
        '호" aria-pressed="false">' +
        p.no +
        "호" +
        isNew +
        "</button>";
    });
    chipsEl.innerHTML = html;
  }

  function syncChips(query) {
    var q = query.trim().toLowerCase();
    var chips = chipsEl.querySelectorAll(".chip");
    Array.prototype.forEach.call(chips, function (chip) {
      var key = chip.getAttribute("data-key");
      var pressed;
      if (key === "") {
        pressed = q === "";
      } else {
        var n = key.replace("호", "");
        pressed = q === key || q === n;
      }
      chip.setAttribute("aria-pressed", pressed ? "true" : "false");
    });
  }

  // ── 카드 ─────────────────────────────
  function cardHtml(p, index) {
    var isNew = p.no === latestNo;
    var badges =
      '<span class="badge">' + escapeHtml(p.no) + "호</span>" +
      (isNew ? '<span class="badge-new">NEW</span>' : "");

    var note = p.priceNote
      ? '<span class="price-note">' + escapeHtml(p.priceNote) + "</span>"
      : "";

    var shorts =
      p.shortsUrl
        ? '<a class="shorts-link" href="' +
          escapeHtml(p.shortsUrl) +
          '" target="_blank" rel="noopener">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#FF0000" d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15.2V8.8l5.4 3.2L10 15.2z"/></svg>' +
          "<span>" +
          escapeHtml(p.no) +
          "호 쇼츠 영상 보기</span></a>"
        : "";

    return (
      '<article class="card" style="animation-delay:' +
      Math.min(index * 45, 220) +
      'ms">' +
      '<div class="thumb">' +
      '<img src="' +
      escapeHtml(p.image) +
      '" alt="' +
      escapeHtml(p.imageAlt || p.name) +
      '" width="640" height="640" loading="lazy" decoding="async">' +
      '<div class="thumb-badges">' +
      badges +
      "</div>" +
      "</div>" +
      '<div class="card-body">' +
      '<h2 class="name">' +
      escapeHtml(p.name) +
      "</h2>" +
      '<div class="price-row">' +
      '<span class="price">' +
      escapeHtml(p.price) +
      "</span>" +
      note +
      "</div>" +
      "</div>" +
      '<div class="card-actions">' +
      '<a class="cta" href="' +
      escapeHtml(p.link) +
      '" target="_blank" rel="noopener nofollow sponsored">' +
      "<span>쿠팡에서 보기</span>" +
      '<span class="arrow" aria-hidden="true">→</span>' +
      "</a>" +
      shorts +
      "</div>" +
      "</article>"
    );
  }

  function render() {
    var query = input.value || "";
    var list = products.filter(function (p) {
      return matches(p, query);
    });

    if (list.length) {
      grid.innerHTML = list
        .map(function (p, i) {
          return cardHtml(p, i);
        })
        .join("");
      grid.hidden = false;
      emptyEl.hidden = true;
    } else {
      grid.innerHTML = "";
      grid.hidden = true;
      emptyEl.hidden = false;
    }

    var q = query.trim();
    resultCount.textContent = q
      ? "‘" + q + "’ 검색 결과 " + list.length + "개"
      : "전체 " + list.length + "개";

    clearBtn.hidden = q.length === 0;
    syncChips(query);
  }

  // ── 이벤트 ────────────────────────────
  input.addEventListener("input", render);

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    render();
    input.blur();
  });

  clearBtn.addEventListener("click", function () {
    input.value = "";
    render();
    input.focus();
  });

  chipsEl.addEventListener("click", function (ev) {
    var chip = ev.target.closest(".chip");
    if (!chip) return;
    var key = chip.getAttribute("data-key");
    input.value = key; // "전체" = ""
    render();
    var hero = document.querySelector(".result-bar");
    if (hero && window.scrollY > 220) {
      hero.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  emptyReset.addEventListener("click", function () {
    input.value = "";
    render();
  });

  // "#5호" 같은 해시로 바로 필터 (예: .../#5)
  function applyHash() {
    var h = decodeURIComponent(location.hash.replace(/^#/, "")).trim();
    if (h && /^\d+\s*호?$/.test(h)) {
      input.value = h;
    }
  }

  buildChips();
  applyHash();
  render();
})();
