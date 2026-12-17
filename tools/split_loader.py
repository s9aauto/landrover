#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
S9 랜드로버 정비제원 페이지 → jsDelivr 로더용 분리 (pages/<key>.css + pages/<key>.js)   — BMW 저장소 tools/split_loader.py 와 같은 방식

  입력: 빌더가 만든 단일 HTML (예: landrover_rangerover_sport_supabase_token_261209_v6.html
        — <section id="s9-landrover-rangerover-sport-page"><style>…</style>마크업<script>…</script></section>)
  출력: pages/rangerover_sport.css  (섹션 안의 <style> 내용 그대로)
        pages/rangerover_sport.js   (마크업을 루트에 넣는 래퍼 + 원본 스크립트 · 회원 토큰은 파일에 넣지 않고 루트의 data-token 에서 읽음)

  아임웹 코드 위젯에는 3줄만 (시리즈별 페이지 방식):
    <section id="s9-landrover-rangerover-sport-page" data-token="(회원 토큰)"></section>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/rangerover_sport.css">
    <script src="https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/rangerover_sport.js"></script>
  또는 한 페이지 로더(pages/loader.js) 2줄 — README 참고

  사용: python3 tools/split_loader.py dist/*.html            (출력 폴더 기본 pages/)
        python3 tools/split_loader.py --out pages dist/landrover_velar_supabase_token_261209_v6.html
"""
import sys, os, re, json, datetime

BRAND = 'landrover'
CDN = 'https://cdn.jsdelivr.net/gh/s9aauto/landrover@main/pages/'
TOKEN_RE = re.compile(r'''(['"])S9test-[A-Za-z0-9_-]+\1''')   # 회원 토큰 리터럴("S9test-…" · 'S9test-…') → 런타임 조회로 치환
NAME_RE  = re.compile(r'^landrover_(.+?)_supabase_token_(\d{6}(?:_v\d+)?)\.html$', re.I)   # landrover_<key>_supabase_token_<빌드>.html
ROOT_RE  = re.compile(r'<section id="(s9-landrover-[a-z0-9-]+-page)">')


def split(html_path, out_dir):
    t = open(html_path, encoding='utf-8').read().replace('\r\n', '\n')
    m = ROOT_RE.search(t)
    if not m:
        raise SystemExit('루트 <section id="s9-landrover-…-page"> 를 찾지 못함: ' + html_path)
    root_id = m.group(1); sec_start = m.end()
    sec_end = t.rfind('</section>')
    body = t[sec_start:sec_end]
    sm = re.search(r'<style>(.*?)</style>', body, flags=re.S)
    if not sm:
        raise SystemExit('<style> 없음: ' + html_path)
    css = sm.group(1).strip('\n')
    rest = body[sm.end():]
    js_start = rest.find('<script>'); js_end = rest.rfind('</script>')
    if js_start < 0 or js_end < 0:
        raise SystemExit('<script> 없음: ' + html_path)
    markup = rest[:js_start].strip()
    script = rest[js_start + len('<script>'):js_end]
    if '<script' in rest[js_end:] or rest[:js_start].count('<script') or markup.count('<script'):
        raise SystemExit('스크립트 블록이 하나가 아님: ' + html_path)
    n_tok = len(TOKEN_RE.findall(script))
    script = TOKEN_RE.sub('(window.__s9Token ? window.__s9Token() : "")', script)
    base = os.path.basename(html_path)
    nm = NAME_RE.match(base)
    key = nm.group(1).lower() if nm else os.path.splitext(base)[0]      # rangerover · rangerover_sport · velar · … · electric
    build = nm.group(2) if nm else ''
    today = datetime.date.today().strftime('%Y-%m-%d')
    head = ('/* S9 랜드로버 정비제원 페이지 — %s (jsDelivr 로더용 · 원본 %s · 분리 %s)\n'
            '   아임웹 코드 위젯: <section id="%s" data-token="(회원 토큰)"></section> + 같은 이름의 .css 링크 + 이 파일 (또는 pages/loader.js 한 페이지 로더)\n'
            '   회원 토큰은 이 파일에 없음 — 루트 요소의 data-token(또는 window.S9_MEMBER_TOKEN)에서 읽는다 (토큰 리터럴 %d곳 치환)\n'
            '   수정: 원본 HTML(v4 + s9_작업영상_이식_패치)에서 고쳐 재빌드 → tools/split_loader.py → push → %s%s.js 퍼지 · 작은 수정은 이 파일을 바로 고쳐도 됨\n'
            '   퍼지: https://purge.jsdelivr.net/gh/s9aauto/landrover@main/pages/%s.js (+ .css) */\n'
            % (key, base, today, root_id, n_tok, CDN, key, key))
    wrapper = ('(function(){\n'
               "  var ID=%s; var root=document.getElementById(ID);\n"
               "  if(!root){ root=document.createElement('section'); root.id=ID; var cs=document.currentScript; (cs&&cs.parentNode?cs.parentNode:document.body).insertBefore(root, cs||null); }\n"
               "  root.classList.add('s9-landrover-page');\n"
               "  if(!root.getAttribute('data-s9-ready')){ root.innerHTML=%s; root.setAttribute('data-s9-ready','1'); }\n"
               "  window.__s9Token=function(){ return (root.getAttribute('data-token')||window.S9_MEMBER_TOKEN||'').trim(); };\n"
               "  if(!window.__s9Token()) console.warn('[S9] 회원 토큰이 없습니다 — <section id=\"'+ID+'\" data-token=\"…\"> 에 넣어 주세요');\n"
               '})();\n' % (json.dumps(root_id), json.dumps(markup, ensure_ascii=False)))
    os.makedirs(out_dir, exist_ok=True)
    css_path = os.path.join(out_dir, key + '.css'); js_path = os.path.join(out_dir, key + '.js')
    open(css_path, 'w', encoding='utf-8', newline='\n').write('/* S9 랜드로버 정비제원 페이지 — %s (원본 %s · 분리 %s) */\n' % (key, base, today) + css + '\n')
    open(js_path, 'w', encoding='utf-8', newline='\n').write(head + wrapper + script.strip('\n') + '\n')
    return key, root_id, build, len(css), len(script), n_tok


def main(argv):
    out = 'pages'; files = []
    i = 0
    while i < len(argv):
        if argv[i] == '--out': out = argv[i + 1]; i += 2
        else: files.append(argv[i]); i += 1
    if not files:
        print(__doc__); return 1
    rows = []
    for f in sorted(files):
        rows.append(split(f, out))
    for key, rid, build, c, j, n in rows:
        print('%-18s %-40s %-12s css %6d  js %7d  token %d' % (key, rid, build, c, j, n))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
