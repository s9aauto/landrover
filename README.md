# s9aauto/landrover — 랜드로버 정비제원 페이지 (아임웹 jsDelivr 로더용)

BMW 저장소(`s9aauto/bmw`)와 같은 방식입니다. 아임웹 코드 위젯에는 **로더 2~3줄**만 두고, 실제 화면·동작(CSS·JS)은 이 저장소의 `pages/` 파일이 jsDelivr로 서빙됩니다.
파일을 고쳐 push 한 뒤 퍼지 주소를 한 번 열면 9개 차종 페이지가 한 번에 반영됩니다 (아임웹은 손대지 않음).

| 폴더 | 내용 |
|---|---|
| `pages/<key>.css` · `pages/<key>.js` | 차종별 번들 (rangerover · rangerover_sport · velar · evoque · discovery · discovery_sport · freelander · defender · electric) — 빌드 261209_v6 (작업영상 + 영상 목차 포함) |
| `pages/loader.js` | 한 페이지 로더 — `?series=` 로 차종 번들 선택, 없으면 차종 선택 화면 |
| `pages/select.css` · `pages/select.js` | 랜드로버 차종 선택 화면 (기존 landrover_select 위젯 디자인·검색·탭·이미지 그대로, 링크만 `?series=`) |
| `tools/split_loader.py` | 빌더가 만든 단일 HTML → `pages/` 분리 스크립트 |

## 권장: 한 페이지 로더 (아임웹 페이지 1개 · 주소의 ?series= 로 차종 선택)
```html
<section id="s9-landrover-page" data-token="(회원 토큰)"></section>
<script src="https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/loader.js"></script>
```
- `s9a.co.kr/landrover_select?series=rangerover_sport` → 레인지로버 스포츠, `?series=velar` → 벨라 (`?series=rr` · `?series=landrover_rr_sport` · `#defender` 도 인식)
- `?series=` 가 없으면 같은 자리에 **랜드로버 차종 선택** 화면(기존 landrover_select 위젯 그대로 · `select.css/js`)을 띄움 → 카드를 누르면 `?series=` 가 붙어 열림
- 그래서 **`s9a.co.kr/landrover_select` 페이지의 코드 위젯을 이 2줄로 바꾸면 끝** — 선택 화면과 9개 차종 제원이 한 페이지(`/landrover_select?series=velar` …)에서 동작. 제원 화면의 "랜드로버 차종 선택" 버튼은 `/landrover_select`(선택 화면)로 돌아옴
- 차종 카드의 이미지·연식 문구는 `select.js` 의 `lrModels` 에서 고침
- `loader.js` 가 `pages/<key>.css|js` 를 불러오므로 차종 번들을 바꿔도 아임웹은 그대로. 차종을 추가할 때만 `loader.js` 의 SERIES 목록에 한 줄 추가

## (대안) 차종별 페이지 로더 (아임웹 페이지 9개 · 차종마다 `<key>` 와 루트 id 만 다름)
```html
<section id="s9-landrover-rangerover-sport-page" data-token="(회원 토큰)"></section>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/rangerover_sport.css">
<script src="https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/rangerover_sport.js"></script>
```
| key | 루트 id | 아임웹 페이지 | Supabase series |
|---|---|---|---|
| rangerover | `s9-landrover-rr-page` | `/rangerover_data` | landrover_rr |
| rangerover_sport | `s9-landrover-rangerover-sport-page` | `/rangerover_sport_data` | landrover_rr_sport |
| velar | `s9-landrover-velar-page` | `/velar_data` | landrover_velar |
| evoque | `s9-landrover-evoque-page` | `/evoque_data` | landrover_evoque |
| discovery | `s9-landrover-discovery-page` | `/discovery_data` | landrover_discovery |
| discovery_sport | `s9-landrover-discovery-sport-page` | `/discovery_sport_data` | landrover_discovery_sport |
| freelander | `s9-landrover-freelander-page` | `/freelander_data` | landrover_freelander |
| defender | `s9-landrover-defender-page` | `/defender_data` | landrover_defender |
| electric | `s9-landrover-electric-page` | `/landrover_electric_data` | landrover_electric |

- **회원 토큰은 저장소에 없습니다.** 루트 `<section>` 의 `data-token` 으로 넣습니다 (없으면 콘솔 경고 + 데이터 조회 실패).
- 루트 `<section>` 을 빼먹으면 스크립트가 제자리에 만들지만, 토큰을 넣으려면 직접 두는 쪽이 맞습니다.

## 수정 → 반영 순서
1. 원본(v4 HTML + `s9_작업영상_이식_패치_261209.py`, 비공개 보관)에서 고치고 9개 HTML 재빌드 — 작은 수정은 `pages/<key>.js|css` 를 바로 고쳐도 됨
2. `python3 tools/split_loader.py --out pages dist/*_v6.html`
3. `git add pages && git commit && git push`
4. 퍼지(캐시 비우기) — 브라우저에서 한 번씩 열기. 안 열면 최대 12시간 뒤 반영
   - `https://purge.jsdelivr.net/gh/s9aauto/landrover@main/pages/rangerover_sport.js`
   - `https://purge.jsdelivr.net/gh/s9aauto/landrover@main/pages/rangerover_sport.css`
   - (바꾼 차종마다 .js/.css 둘 다 · `loader.js` 를 고쳤으면 `…/pages/loader.js` 도 — `loader.js` 의 `V` 값을 올리면 번들은 퍼지 없이도 새로 받음)
5. 되돌리기: GitHub 에서 이전 커밋으로 revert 후 다시 퍼지

## 데이터·서버
- Supabase 프로젝트 Edge Function: `catalog`(제원·소모품·오일·작업시간) · `labor-search` · `method-docs`(작업 매뉴얼·작업영상·영상 목차) · `known-issues`(트러블노트) · `catalog-prices`(가격표) · `ai-search`
- 데이터 수정은 Supabase 표에서 직접 → 페이지 즉시 반영 (페이지 파일 수정 불필요)
- 작업영상은 관리자 함수 `method-video` 로 등록 (브랜드 `landrover` · 차대 L494/L461/L320 등 · 작업 연결 키워드). 영상 설명에 `00:06 제목` 줄을 적어 두면 목차가 자동으로 붙음
