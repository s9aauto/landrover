/* S9 랜드로버 정비제원 — 한 페이지 로더 (2026-12-17 · 2026-12-29 버전표 방식으로 변경) · s9aauto/bmw · s9aauto/benz 의 pages/loader.js 와 같은 방식
   아임웹 페이지 하나(예: s9a.co.kr/landrover_select)에 아래 2줄만 두면, 주소의 ?series= 값으로 차종 번들을 골라 띄웁니다.
     <section id="s9-landrover-page" data-token="(회원 토큰)"></section>
     <script src="https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/loader.js"></script>
   · /landrover_select?series=rangerover_sport → pages/rangerover_sport.css + rangerover_sport.js
     (?series=rr · ?series=velar · ?series=landrover_rr_sport(Supabase series 키) · ?s=discovery · #defender 도 됨)
   · 차종이 없으면 이 페이지 안에 차종 선택 화면(select.css/select.js)을 띄움 → 카드를 누르면 같은 페이지에 ?series= 가 붙어 열림
   · 제원 화면의 "랜드로버 차종 선택" 버튼은 같은 페이지(?series= 없이)로 돌아옴
   [2026-12-29] 차종 파일 반영 순서 (BMW·벤츠와 같음): ① 번들(css/js) 커밋·푸시 → ② 그 커밋 SHA(40자)를 Supabase 표 s9_page_versions(key='landrover').data 의 "ref" 에,
     판 이름을 "v"/"series" 에 넣음(SQL update) — 즉시 반영, 퍼지 불필요. (같은 값을 pages/versions.json 과 아래 내장값에도 적어 두면 Supabase 가 안 될 때의 예비가 됨)
     번들은 @<커밋> 주소(영구 캐시)로 받으므로 번들 파일 퍼지가 필요 없고 css/js 가 다른 판으로 섞여 나오지 않음.
     차종 번들은 생성물 — s9aauto/bmw 의 tools/build_brand.py landrover 로 만든다 (공통 틀 pages/4series.js · 랜드로버 규칙 tools/brands/landrover.py).
   이 로더 파일 자체를 고쳤을 때만: git push → https://purge.jsdelivr.net/gh/s9aauto/landrover@main/pages/loader.js (한 번만) */
(function(){
  'use strict';
  var CDN = window.S9_LR_CDN || 'https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/';   // 로컬 테스트·버전 고정 시 window.S9_LR_CDN 으로 바꿀 수 있음
  var V='20261229a';   // 버전표를 읽지 못했을 때 쓰는 값 (평소에는 버전표의 v)
  var VS={ 'rangerover':'20261229a', 'rangerover_sport':'20261229a', 'velar':'20261229a', 'evoque':'20261229a', 'discovery':'20261229a', 'discovery_sport':'20261229a', 'freelander':'20261229a', 'defender':'20261229a', 'electric':'20261229a' };
  // 버전표의 ref(커밋 SHA 40자)가 있으면 차종 번들(css/js)과 선택 화면은 @main 이 아니라 그 커밋에서 받음 (jsDelivr 가 영구 캐시 → 퍼지 불필요)
  var REF='9500362d6c841f88e829bc82d4e0352b10a24cd2';   // 버전표를 읽지 못했을 때 쓰는 커밋 (평소에는 버전표의 ref). 비어 있으면 @main
  // 버전표는 Supabase(page-versions, 캐시 없음)에서 먼저 읽고, 안 되면 jsDelivr 의 versions.json, 그것도 안 되면 위 내장값
  var VER_API='https://sdzcpjogqvhqkrbvzoxx.supabase.co/functions/v1/page-versions?key=landrover';
  function base(){ return (REF && !window.S9_LR_CDN) ? ('https://cdn.jsdelivr.net/gh/s9aauto/landrover@'+REF+'/pages/') : CDN; }
  // key = pages/<key>.css|js · root = 번들이 찾는 루트 id · alias = 주소에서 받아 주는 다른 이름 (Supabase series 키 포함)
  var SERIES = [
    { key:'rangerover',       root:'s9-landrover-rr-page',               name:'레인지로버',          alias:['rr','rangerover','range_rover','landrover_rr'] },
    { key:'rangerover_sport', root:'s9-landrover-rangerover-sport-page', name:'레인지로버 스포츠',    alias:['rrs','rr_sport','rangerover_sport','range_rover_sport','sport','landrover_rr_sport'] },
    { key:'velar',            root:'s9-landrover-velar-page',            name:'레인지로버 벨라',      alias:['velar','rr_velar','rangerover_velar','landrover_velar'] },
    { key:'evoque',           root:'s9-landrover-evoque-page',           name:'레인지로버 이보크',    alias:['evoque','rr_evoque','rangerover_evoque','landrover_evoque'] },
    { key:'discovery',        root:'s9-landrover-discovery-page',        name:'디스커버리',          alias:['discovery','disco','landrover_discovery'] },
    { key:'discovery_sport',  root:'s9-landrover-discovery-sport-page',  name:'디스커버리 스포츠',    alias:['discovery_sport','disco_sport','ds','landrover_discovery_sport'] },
    { key:'freelander',       root:'s9-landrover-freelander-page',       name:'프리랜더',            alias:['freelander','landrover_freelander'] },
    { key:'defender',         root:'s9-landrover-defender-page',         name:'디펜더',              alias:['defender','landrover_defender'] },
    { key:'electric',         root:'s9-landrover-electric-page',         name:'레인지로버 일렉트릭',  alias:['electric','ev','rr_electric','rangerover_electric','landrover_electric'] }
  ];
  var BY = {};   // 정규화한 이름 → 시리즈 (차종을 추가하면 SERIES 에 한 줄 + pages/<key>.css|js + select.js 의 lrModels)
  function squash(v){ return String(v||'').toLowerCase().replace(/[^a-z0-9]/g,''); }
  SERIES.forEach(function(s){ BY[squash(s.key)]=s; (s.alias||[]).forEach(function(a){ BY[squash(a)]=s; }); });
  // 주소에서 시리즈 찾기: ?series=rangerover_sport · ?s=rr · ?series=landrover_velar · ?model=defender · #evoque · "_data" 꼬리는 떼고 본다
  function norm(v){ v=squash(v).replace(/data$/,''); if(!v) return null; if(BY[v]) return BY[v]; var v2=v.replace(/^landrover/,''); if(v2&&BY[v2]) return BY[v2]; return null; }
  function pick(){
    var q; try{ q=new URLSearchParams(location.search); }catch(e){ q=null; }
    var fixed=document.querySelector('[data-series-fixed]');   // 차종 전용 페이지: <section id="s9-landrover-page" data-series-fixed="velar" …>
    var cand=[fixed&&fixed.getAttribute('data-series-fixed'), q&&q.get('series'), q&&q.get('s'), q&&q.get('model'), (location.hash||'').replace(/^#/,'')];
    for(var i=0;i<cand.length;i++){ var s=norm(cand[i]); if(s) return s; }
    return null;
  }
  var cs=document.currentScript;
  var root=document.getElementById('s9-landrover-page');
  if(!root){ root=document.createElement('section'); root.id='s9-landrover-page'; (cs&&cs.parentNode?cs.parentNode:document.body).insertBefore(root, cs||null); }
  var cfg=pick();
  // 제원 화면의 "랜드로버 차종 선택" 버튼 → 같은 페이지(?series= 없이) = 선택 화면
  window.__s9SelectUrl=function(){ return location.pathname; };
  window.__s9SeriesUrl=function(key){ return location.pathname+'?series='+encodeURIComponent(key); };
  window.S9_LR_SERIES=SERIES;

  function start(){
  // ── 차종 없음: 차종 선택 화면 (pages/select.css + select.js) ──
  if(!cfg){
    var sl=document.createElement('link'); sl.rel='stylesheet'; sl.href=base()+'select.css?v='+V; document.head.appendChild(sl);
    var ss=document.createElement('script'); ss.src=base()+'select.js?v='+V; ss.async=false;
    ss.onerror=function(){ root.innerHTML='<div style="padding:24px;color:#b91c1c;font-size:14px">차종 선택 화면을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</div>'; };
    (cs&&cs.parentNode?cs.parentNode:document.body).insertBefore(ss, cs?cs.nextSibling:null);
    return;
  }

  // ── 차종 번들 불러오기 ──
  root.id=cfg.root;                                   // 번들이 찾는 루트 id (data-token 은 같은 요소에 그대로 남음)
  root.setAttribute('data-series', cfg.key);
  try{ document.title=document.title.replace(/^(랜드로버|Land\s?Rover)[^|·-]*/i,'랜드로버 '+cfg.name+' 정비제원'); }catch(e){}
  var link=document.createElement('link'); link.rel='stylesheet'; link.href=base()+cfg.key+'.css?v='+(VS[cfg.key]||V); document.head.appendChild(link);
  var sc=document.createElement('script'); sc.src=base()+cfg.key+'.js?v='+(VS[cfg.key]||V); sc.async=false;
  sc.onerror=function(){ root.innerHTML='<div style="padding:24px;color:#b91c1c;font-size:14px">정비제원 페이지를 불러오지 못했습니다 ('+cfg.name+'). 잠시 후 다시 시도해 주세요.</div>'; };
  (cs&&cs.parentNode?cs.parentNode:document.body).insertBefore(sc, cs?cs.nextSibling:null);
  }

  // ── 버전표를 새로 읽은 뒤 시작 (3.5초 안에 못 읽으면 위의 내장값으로 시작) ──
  var began=false;
  function go(j){ if(began) return; began=true;
    try{ if(j&&typeof j==='object'){ if(j.v&&/^[0-9a-z]{6,20}$/i.test(String(j.v))){ V=String(j.v); for(var k0 in VS){ if(Object.prototype.hasOwnProperty.call(VS,k0)) VS[k0]=V; } }   // 버전표를 읽었으면 내장 차종별 값은 버림
      if(j.series&&typeof j.series==='object'){ for(var k in j.series){ if(Object.prototype.hasOwnProperty.call(j.series,k)&&/^[0-9a-z]{6,20}$/i.test(String(j.series[k]))) VS[k]=String(j.series[k]); } }
      if(j.ref&&/^[0-9a-f]{40}$/i.test(String(j.ref))) REF=String(j.ref).toLowerCase(); } }catch(e){}
    start(); }
  try{
    var tm=setTimeout(function(){ go(null); }, 3500);
    function viaCdn(){ return fetch(CDN+'versions.json', {cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }); }
    fetch(VER_API, {cache:'no-store'}).then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ return (j&&j.v)?j:viaCdn(); }, viaCdn)
      .then(function(j){ clearTimeout(tm); go(j); }).catch(function(){ clearTimeout(tm); go(null); });
  }catch(e){ go(null); }
})();
