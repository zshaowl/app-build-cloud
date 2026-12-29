#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把仓库里的安卓壳模板按输入参数改好（GitHub Actions 用）。
环境变量：APP_NAME APP_URL BUNDLE_ID APP_VER ICON_URL
"""
import os, re, sys, urllib.request
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
DENS = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}


def patch(path, pairs):
    p = os.path.join(ROOT, path)
    s = open(p, encoding='utf-8').read()
    for pat, rep in pairs:
        if not re.search(pat, s):
            raise SystemExit('not found %s in %s' % (pat, path))
        s = re.sub(pat, rep, s, count=1)
    open(p, 'w', encoding='utf-8').write(s)


def xml_escape(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def make_default(name, dst):
    img = Image.new('RGBA', (512, 512), (243, 156, 74, 255))
    d = ImageDraw.Draw(img)
    for y in range(512):
        r = int(255 - (255 - 232) * y / 511.0)
        g = int(193 - (193 - 140) * y / 511.0)
        b = int(114 - (114 - 64) * y / 511.0)
        d.line([(0, y), (511, y)], fill=(r, g, b, 255))
    ch = (name or 'F').strip()[:1].upper() or 'F'
    font = None
    cands = [os.path.join(ROOT, 'icon-font.otf'),
             '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',
             '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',
             '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',
             '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
    # 找不到时问系统：支持中文的字体在哪（GitHub runner 需先装 fonts-noto-cjk）
    try:
        import subprocess
        fm = subprocess.run(['fc-match', '-f', '%{file}', ':lang=zh:weight=bold'], capture_output=True, text=True, timeout=10).stdout.strip()
        if fm and os.path.isfile(fm) and 'DejaVu' not in fm:
            cands.insert(0, fm)
    except Exception:
        pass
    for fp in cands:
        if os.path.isfile(fp):
            try:
                font = ImageFont.truetype(fp, 280)
                print('default icon font:', fp, flush=True)
                break
            except Exception:
                pass
    if font is None:
        font = ImageFont.load_default()
    try:
        bb = d.textbbox((0, 0), ch, font=font)
        w, h = bb[2] - bb[0], bb[3] - bb[1]
        d.text([(512 - w) / 2 - bb[0], (512 - h) / 2 - bb[1]], ch, font=font, fill=(255, 255, 255, 255))
    except Exception:
        d.text((200, 200), 'A', fill='white')
    img.save(dst)


def make_icons(icon_path):
    img = Image.open(icon_path).convert('RGBA')
    px = img.resize((16, 16))
    r = g = b = n = 0
    for x in range(16):
        for y in range(16):
            if x in (0, 15) or y in (0, 15):
                rr, gg, bb, aa = px.getpixel((x, y))
                if aa > 0:
                    r += rr; g += gg; b += bb; n += 1
    bg = (r // max(n, 1), g // max(n, 1), b // max(n, 1), 255) if n else (255, 255, 255, 255)
    for d, size in DENS.items():
        out = os.path.join(ROOT, 'app/src/main/res/mipmap-' + d)
        os.makedirs(out, exist_ok=True)
        Image.new('RGBA', (size, size), bg).save(os.path.join(out, 'ic_launcher_background.png'))
        inner = int(round(size * 66.0 / 108.0))
        fg = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        fg.paste(img.resize((inner, inner), Image.LANCZOS), ((size - inner) // 2, (size - inner) // 2))
        fg.save(os.path.join(out, 'ic_launcher_foreground.png'))
    # 旧版安卓（API 24-25）用的普通图标：至少留一份，避免没有 ic_launcher
    for d, sz in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
        out = os.path.join(ROOT, 'app/src/main/res/mipmap-' + d)
        os.makedirs(out, exist_ok=True)
        sq = img.resize((sz, sz), Image.LANCZOS)
        sq.save(os.path.join(out, 'ic_launcher.png'))
        rnd = sq.copy()
        mask = Image.new('L', (sz, sz), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, sz - 1, sz - 1), fill=255)
        rnd.putalpha(mask)
        rnd.save(os.path.join(out, 'ic_launcher_round.png'))


def main():
    name = os.environ.get('APP_NAME', 'App').strip() or 'App'
    url = os.environ.get('APP_URL', '').strip()
    pkg = os.environ.get('BUNDLE_ID', '').strip()
    ver = os.environ.get('APP_VER', '').strip() or '1.0.0'
    icon_url = os.environ.get('ICON_URL', '').strip()
    if not url.lower().startswith(('http://', 'https://')):
        raise SystemExit('bad url')
    segs = pkg.split('.')
    if len(segs) < 2 or any(not re.match(r'^[A-Za-z][A-Za-z0-9_]*$', sg) for sg in segs):
        raise SystemExit('bad package name: ' + pkg)

    # 1) app.json
    p = os.path.join(ROOT, 'app/src/main/assets/app.json')
    s = open(p, encoding='utf-8').read()
    s = re.sub(r'"webUrl":\s*"[^"]*"', '"webUrl": "%s"' % url.replace('"', ''), s, count=1)
    s = re.sub(r'"name":\s*"[^"]*"', '"name": "%s"' % name.replace('"', ''), s, count=1)
    s = re.sub(r'"version":\s*"[^"]*"', '"version": "%s"' % ver, s, count=1)
    cfg_url = os.environ.get('CFG_URL', '').strip() or ('https://app.zshao.vip/api/fzapp.php?pkg=' + pkg)
    if '"cfgUrl"' in s:
        s = re.sub(r'"cfgUrl":\s*"[^"]*"', '"cfgUrl": "%s"' % cfg_url, s, count=1)
    else:
        s = re.sub(r'("webUrl":\s*"[^"]*",)', r'\1\n    "cfgUrl": "%s",' % cfg_url, s, count=1)
    open(p, 'w', encoding='utf-8').write(s)

    # 2) 包名 / 版本
    patch('app/build.gradle.kts', [
        (r'applicationId\s*=\s*"[^"]*"', 'applicationId = "%s"' % pkg),
        (r'versionName\s*=\s*"[^"]*"', 'versionName = "%s"' % ver),
        (r'versionCode\s*=\s*\d+', 'versionCode = 1'),
    ])

    # 3) 应用名
    sp = os.path.join(ROOT, 'app/src/main/res/values/strings.xml')
    st = open(sp, encoding='utf-8').read()
    st = re.sub(r'(<string name="app_name">)[^<]*(</string>)', r'\g<1>%s\g<2>' % xml_escape(name), st, count=1)
    open(sp, 'w', encoding='utf-8').write(st)

    # 4) 图标
    icon_path = ''
    if icon_url:
        try:
            dst = os.path.join(ROOT, '_icon_download.png')
            req = urllib.request.Request(icon_url, headers={'User-Agent': 'Mozilla/5.0'})
            open(dst, 'wb').write(urllib.request.urlopen(req, timeout=20).read())
            Image.open(dst).verify()
            icon_path = dst
        except Exception as e:
            print('icon download failed, use default:', e)
    if not icon_path:
        icon_path = os.path.join(ROOT, '_default_icon.png')
        make_default(name, icon_path)
    make_icons(icon_path)
    print('prepared', name, url, pkg, ver)


if __name__ == '__main__':
    main()
