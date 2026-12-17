/* S9 랜드로버 정비제원 — 한 페이지 로더 (2026-12-17 · BMW 저장소 pages/loader.js 와 같은 방식)
   아임웹 페이지 하나(예: s9a.co.kr/landrover_select)에 아래 2줄만 두면, 주소의 ?series= 값으로 차종 번들을 골라 띄웁니다.
     <section id="s9-landrover-page" data-token="(회원 토큰)"></section>
     <script src="https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/loader.js"></script>
   · /landrover_select?series=rangerover_sport → pages/rangerover_sport.css + rangerover_sport.js
     (?series=rr · ?series=velar · ?series=landrover_rr_sport(Supabase series 키) · ?s=discovery · #defender 도 됨)
   · 차종이 없으면 이 페이지 안에 차종 선택 화면(기존 landrover_select 위젯 디자인 · select.css/select.js)을 띄움 → 카드를 누르면 같은 페이지에 ?series= 가 붙어 열림
   · 그래서 /landrover_select 페이지의 코드 위젯을 이 2줄로 바꾸면 선택 화면과 9개 차종 제원이 한 페이지에서 동작
   수정 후: git push → https://purge.jsdelivr.net/gh/s9aauto/landrover@main/pages/loader.js */
(function(){
  'use strict';
  var CDN = 'https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/';
  var V='20261217a';   // 고칠 때마다 바꾸면 브라우저가 예전 파일을 붙잡지 않음 (?v=)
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

  // ── 차종 없음: 차종 선택 화면 (기존 landrover_select 위젯 디자인 · pages/select.css + select.js) ──
  if(!cfg){
    var sl=document.createElement('link'); sl.rel='stylesheet'; sl.href=CDN+'select.css?v='+V; document.head.appendChild(sl);
    var ss=document.createElement('script'); ss.src=CDN+'select.js?v='+V; ss.async=false;
    ss.onerror=function(){ root.innerHTML='<div style="padding:24px;color:#b91c1c;font-size:14px">차종 선택 화면을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</div>'; };
    (cs&&cs.parentNode?cs.parentNode:document.body).insertBefore(ss, cs?cs.nextSibling:null);
    return;
  }

  // ── 차종 번들 불러오기 ──
  root.id=cfg.root;                                   // 번들이 찾는 루트 id (data-token 은 같은 요소에 그대로 남음)
  root.setAttribute('data-series', cfg.key);
  var link=document.createElement('link'); link.rel='stylesheet'; link.href=CDN+cfg.key+'.css?v='+V; document.head.appendChild(link);
  var sc=document.createElement('script'); sc.src=CDN+cfg.key+'.js?v='+V; sc.async=false;
  sc.onerror=function(){ root.innerHTML='<div style="padding:24px;color:#b91c1c;font-size:14px">정비제원 페이지를 불러오지 못했습니다 ('+cfg.name+'). 잠시 후 다시 시도해 주세요.</div>'; };
  (cs&&cs.parentNode?cs.parentNode:document.body).insertBefore(sc, cs?cs.nextSibling:null);
})();
