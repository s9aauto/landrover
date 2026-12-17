/* S9 랜드로버 차종 선택 — 기존 landrover_select 위젯(검색·탭·카드·아임웹 이미지) 그대로, 링크만 같은 페이지의 ?series=<key> 로 (2026-12-17)
   loader.js 가 ?series= 없는 주소에서 select.css 와 함께 불러옴. 단독으로도 됨:
     <section id="s9-landrover-page"></section> + select.css + select.js
   수정 후: git push → https://purge.jsdelivr.net/gh/s9aauto/landrover@main/pages/select.js (+ select.css) */
(function () {
  var host = document.getElementById("s9-landrover-page");
  if (!host) { host = document.createElement("section"); host.id = "s9-landrover-page"; var cs = document.currentScript; (cs && cs.parentNode ? cs.parentNode : document.body).insertBefore(host, cs || null); }
  var sel = document.createElement("section"); sel.id = "s9-lr-model-selector"; sel.innerHTML = '<div class="s9-wrap">\n' +
    '    <div class="s9-head">\n' +
    '      <div>\n' +
    '        <p class="s9-eyebrow"><span class="s9-oval"></span> LAND ROVER LINEUP</p>\n' +
    '        <h2 class="s9-title">랜드로버 차종 선택</h2>\n' +
    '        <p class="s9-sub">\n          차종을 선택하면 해당 랜드로버 제원·정보 페이지로 이동합니다.\n        </p>\n' +
    '      </div>\n' +
    '      <div class="s9-search-box">\n' +
    '        <svg class="s9-search-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">\n' +
    '          <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/>\n' +
    '          <path d="M20 20l-3.2-3.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>\n' +
    '        </svg>\n' +
    '        <input class="s9-search" id="s9LrSearch" type="text" autocomplete="off" aria-label="차종 검색" placeholder="차종 검색  예: 레인지로버, 디펜더, L405">\n' +
    '        <button class="s9-clear" id="s9LrClear" type="button" aria-label="검색어 지우기">✕</button>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '    <div class="s9-tabs" id="s9LrTabs">\n' +
    '      <button class="s9-tab active" data-filter="all">전체 <span class="s9-count"></span></button>\n' +
    '      <button class="s9-tab" data-filter="rr">레인지로버 <span class="s9-count"></span></button>\n' +
    '      <button class="s9-tab" data-filter="disco">디스커버리 · 프리랜더 <span class="s9-count"></span></button>\n' +
    '      <button class="s9-tab" data-filter="defender">디펜더 <span class="s9-count"></span></button>\n' +
    '      <button class="s9-tab" data-filter="ev">전기 / EV <span class="s9-count"></span></button>\n' +
    '    </div>\n' +
    '    <div class="s9-resultline" id="s9LrResult"></div>\n' +
    '    <div class="s9-grid" id="s9LrGrid"></div>\n' +
    '    <div class="s9-empty" id="s9LrEmpty">\n' +
    '      <p>‘<b id="s9LrEmptyKw"></b>’에 대한 검색 결과가 없습니다.</p>\n' +
    '      <button class="s9-reset" id="s9LrReset" type="button">검색 초기화</button>\n' +
    '    </div>\n' +
    '  </div>'; host.innerHTML = ""; host.appendChild(sel);
  var BASE = location.pathname;                                   // 같은 페이지에 ?series= 를 붙여 연다
  function seriesUrl(key) { return BASE + "?series=" + key; }

  /*
    key: loader.js 가 아는 차종 키 (pages/<key>.css|js)
    image: 아임웹에 업로드한 이미지 링크 (그대로 유지) · 없으면 차 모양 아이콘
    codes: 카드 아래 줄의 차대 코드
  */
  const lrModels = [
    { name: "레인지로버",        badge: "RANGE ROVER", year: "2002 - 현재",    type: "rr",       body: "suv", codes: "L322 · L405 · L460", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/bfaacd7e83e5c.png", key: "rangerover" },
    { name: "레인지로버 스포츠",  badge: "RANGE ROVER", year: "2005 - 현재",    type: "rr",       body: "suv", codes: "L320 · L494 · L461", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/670d4179d8983.png", key: "rangerover_sport" },
    { name: "레인지로버 벨라",    badge: "RANGE ROVER", year: "2017 - 현재",    type: "rr",       body: "suv", codes: "L560",               image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/c25f79b6baaa7.png", key: "velar" },
    { name: "레인지로버 이보크",  badge: "RANGE ROVER", year: "2011 - 현재",    type: "rr",       body: "suv", codes: "L538 · L551",        image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/bb768202096fb.png", key: "evoque" },
    { name: "디스커버리",        badge: "DISCOVERY",   year: "2000 - 현재",    type: "disco",    body: "suv", codes: "L318 · L319 · L462", image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/cae1d17658a45.png", key: "discovery" },
    { name: "디스커버리 스포츠",  badge: "DISCOVERY",   year: "2015 - 현재",    type: "disco",    body: "suv", codes: "L550",               image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/fc2d040323e4b.png", key: "discovery_sport" },
    { name: "프리랜더",          badge: "FREELANDER",  year: "2000 - 2014",    type: "disco",    body: "suv", codes: "L314 · L359",        image: "", key: "freelander" },
    { name: "디펜더",            badge: "DEFENDER",    year: "2020 - 현재",    type: "defender", body: "suv", codes: "L663",               image: "https://cdn.imweb.me/upload/S2021110253d18bba1286f/44b08a0d3801f.png", key: "defender" },
    { name: "레인지로버 일렉트릭", badge: "EV",          year: "2027 출시 예정", type: "ev",       body: "ev",  codes: "L460 · BEV",         image: "", key: "electric" }
  ];
  const grid = sel.querySelector("#s9LrGrid");
  const search = sel.querySelector("#s9LrSearch");
  const clearBtn = sel.querySelector("#s9LrClear");
  const tabs = sel.querySelectorAll("#s9LrTabs .s9-tab");
  const empty = sel.querySelector("#s9LrEmpty");
  const emptyKw = sel.querySelector("#s9LrEmptyKw");
  const resetBtn = sel.querySelector("#s9LrReset");
  const resultLine = sel.querySelector("#s9LrResult");

  let currentFilter = "all";

  function esc(value) {
    return String(value || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  function isDiscontinued(year) {
    return !/현재|예정|concept|custom/i.test(year);
  }

  // 이미지가 없는 차종의 차 모양 아이콘 (기존 위젯과 동일 · ev 는 초록 번개)
  function carSvg(body) {
    const common = '<circle cx="38" cy="66" r="9" fill="#111827"/><circle cx="104" cy="66" r="9" fill="#111827"/><circle cx="38" cy="66" r="4" fill="#ffffff"/><circle cx="104" cy="66" r="4" fill="#ffffff"/>' +
      '<path d="M23 66H13c-3 0-5-2-5-5v-9c0-3 2-5 5-5h8" fill="none" stroke="#111827" stroke-width="4" stroke-linecap="round"/><path d="M119 47h8c3 0 5 2 5 5v9c0 3-2 5-5 5h-9" fill="none" stroke="#111827" stroke-width="4" stroke-linecap="round"/>';
    const suvBody = '<path d="M18 47c8-16 22-24 43-24h26c17 0 29 8 37 24" fill="#f3f4f6" stroke="#111827" stroke-width="4" stroke-linejoin="round"/><path d="M24 47h94c8 0 15 7 15 15v4H9v-4c0-8 7-15 15-15z" fill="#e5e7eb" stroke="#111827" stroke-width="4" stroke-linejoin="round"/>';
    const shapes = {
      suv: suvBody + '<path d="M51 28v19M84 28v19" stroke="#111827" stroke-width="3"/>',
      ev: suvBody + '<path d="M68 34l-8 14h10l-5 13 15-19H69l6-8z" fill="#005a2b"/>'
    };
    return '<svg viewBox="0 0 142 82" role="img" aria-label="car icon">' + (shapes[body] || shapes.suv) + common + '</svg>';
  }

  function renderVehicle(item) {
    if (item.image && item.image.trim() !== "") {
      return '<img class="s9-img" src="' + esc(item.image) + '" alt="랜드로버 ' + esc(item.name) + '" loading="lazy" data-body="' + esc(item.body) + '">';
    }
    return carSvg(item.body);
  }

  function bindImageFallback() {
    grid.querySelectorAll(".s9-img").forEach(function (img) {
      img.addEventListener("error", function () {
        const body = img.getAttribute("data-body") || "suv";
        img.parentElement.innerHTML = carSvg(body);
      });
    });
  }

  // 탭별 개수 표시
  function setTabCounts() {
    tabs.forEach(function (tab) {
      const f = tab.getAttribute("data-filter");
      const n = f === "all" ? lrModels.length : lrModels.filter(function (m) { return m.type === f; }).length;
      const span = tab.querySelector(".s9-count");
      if (span) span.textContent = n;
    });
  }

  function render() {
    const keyword = search.value.trim().toLowerCase();
    clearBtn.classList.toggle("show", keyword.length > 0);

    const filtered = lrModels.filter(function (item) {
      const matchFilter = currentFilter === "all" || item.type === currentFilter;
      const hay = [item.name, item.badge, item.year, item.codes, item.type, item.key].join(" ").toLowerCase();
      return matchFilter && hay.includes(keyword);
    });

    grid.innerHTML = filtered.map(function (item, i) {
      const disc = isDiscontinued(item.year);
      return '<a class="s9-card" href="' + esc(seriesUrl(item.key)) + '" data-type="' + esc(item.type) + '" aria-label="랜드로버 ' + esc(item.name) + ' 정보 보기" style="animation-delay:' + Math.min(i * 24, 240) + 'ms">' +
        '<span class="s9-badge' + (disc ? " disc" : "") + '">' + esc(item.badge) + '</span>' +
        '<span class="s9-arrow" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M7 17L17 7M17 7H9M17 7V15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
        '<div class="s9-icon">' + renderVehicle(item) + '</div>' +
        '<div class="s9-model">' + esc(item.name) + '</div>' +
        '<div class="s9-year">' + esc(item.year) + '</div>' +
        '<div class="s9-code">' + esc(item.codes) + '</div>' +
        '</a>';
    }).join("");

    bindImageFallback();

    const hasResult = filtered.length > 0;
    empty.style.display = hasResult ? "none" : "block";
    if (!hasResult) emptyKw.textContent = search.value.trim() || "(검색어 없음)";

    resultLine.innerHTML = hasResult ? "총 <b>" + filtered.length + "</b>개 차종" : "";
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.remove("active"); });
      tab.classList.add("active");
      currentFilter = tab.getAttribute("data-filter");
      render();
    });
  });

  search.addEventListener("input", render);

  clearBtn.addEventListener("click", function () {
    search.value = "";
    search.focus();
    render();
  });

  resetBtn.addEventListener("click", function () {
    search.value = "";
    tabs.forEach(function (t) { t.classList.remove("active"); });
    tabs[0].classList.add("active");
    currentFilter = "all";
    render();
    search.focus();
  });

  setTabCounts();
  render();
})();
