# s9aauto/landrover — 랜드로버 정비제원 페이지 (아임웹 jsDelivr 로더용)

`s9aauto/bmw` · `s9aauto/benz` 와 같은 구조입니다. 아임웹 코드 위젯에는 **로더 2줄**만 두고, 실제 화면·동작(CSS·JS)은 이 저장소의 `pages/` 파일이 jsDelivr로 서빙됩니다.
**2026-12-29부터 차종 번들은 생성물입니다.** `s9aauto/bmw` 의 공통 틀(`pages/4series.js`)에서 `tools/build_brand.py landrover` 로 만듭니다 — 열람권·구독 잠금·구독자 로그인 같은 회원제 기능이 BMW·벤츠 화면과 똑같이 들어갑니다. 이 저장소의 `pages/<key>.js|css` 를 직접 고치지 마세요(다시 생성하면 덮어씁니다).
반영은 **버전표 방식**입니다: push 한 뒤 Supabase 표 `s9_page_versions`(key `landrover`)의 `v`·`ref`·`series` 만 바꾸면 즉시 반영됩니다 (아임웹·퍼지 불필요).

| 폴더 | 내용 |
|---|---|
| `pages/<key>.css` · `pages/<key>.js` | 차종별 번들 9개 (rangerover · rangerover_sport · velar · evoque · discovery · discovery_sport · freelander · defender · electric) — **생성물** (`s9aauto/bmw` 의 `tools/build_brand.py landrover`). 랜드로버만의 규칙(ZF·Aisin 변속기 계열과 배지, JLR 규격 표기, 소모품 보강, 제원표 줄)은 `s9aauto/bmw` 의 `tools/brands/landrover.py`, 차종별 값(루트 id·시리즈 키·세대 이미지)은 `tools/brands/landrover_models.json` |
| `pages/versions.json` | 버전표 예비본 (평소에는 Supabase `s9_page_versions` key `landrover` 를 읽음) |
| `pages/loader.js` | 한 페이지 로더 — `?series=` 로 차종 번들 선택, 없으면 차종 선택 화면 |
| `pages/select.css` · `pages/select.js` | 랜드로버 차종 선택 화면 (기존 landrover_select 위젯 디자인·검색·탭·이미지 그대로, 링크만 `?series=`) |
| `tools/split_loader.py` | (2026-12-17 분리 때 쓴 스크립트 — 지금은 쓰지 않음. 예전 번들 v6 은 커밋 `885799d` 에 남아 있음) |

## 아임웹 위젯 (페이지 1개 · 주소의 ?series= 로 차종 선택)
```html
<section id="s9-landrover-page" data-token="(회원 토큰)"></section>
<script src="https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/loader.js"></script>
```
- `s9a.co.kr/landrover_select?series=rangerover_sport` → 레인지로버 스포츠, `?series=velar` → 벨라 (`?series=rr` · `?series=landrover_rr_sport` · `?s=disco` · `#defender` 도 인식)
- `?series=` 가 없으면 같은 자리에 **랜드로버 차종 선택** 화면(`select.css/js`)을 띄움 → 카드를 누르면 `?series=` 가 붙어 열림. 제원 화면의 "랜드로버 차종 선택" 버튼은 같은 페이지(`?series=` 없이)로 돌아옴
- 차종 카드의 이미지·연식 문구는 `select.js` 의 `lrModels` 에서 고침. 차종을 추가할 때만 `loader.js` 의 SERIES 와 `select.js` 에 한 줄씩 추가
- **회원 토큰은 저장소에 없습니다.** 루트 `<section>` 의 `data-token` 으로 넣습니다. 공개 저장소이므로 토큰·관리자 키는 절대 커밋하지 않습니다.

| key | 루트 id | Supabase series |
|---|---|---|
| rangerover | `s9-landrover-rr-page` | landrover_rr |
| rangerover_sport | `s9-landrover-rangerover-sport-page` | landrover_rr_sport |
| velar | `s9-landrover-velar-page` | landrover_velar |
| evoque | `s9-landrover-evoque-page` | landrover_evoque |
| discovery | `s9-landrover-discovery-page` | landrover_discovery |
| discovery_sport | `s9-landrover-discovery-sport-page` | landrover_discovery_sport |
| freelander | `s9-landrover-freelander-page` | landrover_freelander |
| defender | `s9-landrover-defender-page` | landrover_defender |
| electric | `s9-landrover-electric-page` | landrover_electric |

## 회원제 (2026-12-29)
- 로그인하지 않은 방문자: 제원·소모품·오일 용량과 트러블노트 제목·간략 설명은 보이고, 작업시간·클리닝·매뉴얼·가격표·트러블노트 원인/해결은 잠김 → 구독 안내와 구독자 로그인.
- 정기구독 회원(아임웹 'S9 정기 구독' 그룹): 사이트에 로그인만 하면 전부 열림. 열람권 회원: S9 로그인 후 차종을 열 때 열람권 1건 사용(같은 날 다시 열면 차감 없음, BMW·벤츠와 같은 통장).
- 잠금은 서버가 합니다(`tier.ts` 의 `STRICT_PREFIXES` 에 `landrover_`). 위젯에 들어 있는 예전 공용 키는 무료 등급으로만 통합니다.

## 수정 → 반영 순서
1. `s9aauto/bmw` 에서 공통 틀(`pages/4series.js`) 또는 랜드로버 규칙(`tools/brands/landrover.py` · `landrover_models.json`)을 고침
2. `python3 tools/build_brand.py landrover ../landrover/pages --tag <판 이름>` → `node tools/test_brand.js landrover ../landrover/pages --deep`
3. 이 저장소에 커밋·푸시 → 그 커밋 SHA(40자)를 Supabase 표 `s9_page_versions`(key `landrover`)의 `ref` 에, 판 이름을 `v`·`series` 에 넣음 — 즉시 반영, 퍼지 불필요 (`pages/versions.json` 과 `loader.js` 내장값은 예비)
4. `loader.js` 자체를 고쳤을 때만 퍼지 한 번: `https://purge.jsdelivr.net/gh/s9aauto/landrover@main/pages/loader.js`
5. 되돌리기: 버전표의 `ref`·`v` 를 이전 값으로 (예전 v6 화면으로는 커밋 `885799d` — 단, 서버 잠금 뒤에는 무료 정보만 나오고 로그인 화면이 없음)

## 데이터·서버
- Supabase Edge Function: `catalog`(제원·소모품·오일·작업시간) · `labor-search` · `labor-summary` · `method-docs`(작업 매뉴얼·작업영상·영상 목차) · `known-issues`(트러블노트) · `catalog-prices`(가격표) · `my-status` · `ai-search` · `page-versions`(버전표)
- 데이터 수정은 Supabase 표에서 직접 → 페이지 즉시 반영 (페이지 파일 수정 불필요)
- 작업영상은 관리자 함수 `method-video` 로 등록 (브랜드 `landrover` · 차대 L494/L461/L320 등 · 작업 연결 키워드). 영상 설명에 `00:06 제목` 줄을 적어 두면 목차가 자동으로 붙음
