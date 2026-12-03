# -*- coding: utf-8 -*-
"""
生成六视图预览。

用法：
    1) 先截图（dev 服务器 5177 上跑）：
       npx edge --headless ... --screenshot=web/shots/xx.png http://127.0.0.1:5177/#/...
    2) python scripts/make-preview.py

输入：web/shots/nv-*.png（780x1688，deviceScaleFactor=2，已裁成设备区域）
输出：
    docs/preview.png        1x6 横排，给 README 用
    docs/preview-grid.png   2x3 竖版，适合在手机上看/发出去
"""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.path.join(ROOT, "web", "shots")
OUT = os.path.join(ROOT, "docs")
os.makedirs(OUT, exist_ok=True)

TILES = [
    ("nv-home.png", "首页", "统计 / 分类筛选 / 今日一味 / 城中事"),
    ("nv-city.png", "城市导览", "郑州 / 驻马店 · 景点 · 半日路线"),
    ("nv-ask.png", "问牌牌 · 作答", "检索作答 + 「依据 2 条」来源"),
    ("nv-refuse.png", "问牌牌 · 跨省拒答", "超出河南范围直接拒绝，不硬答"),
    ("nv-me.png", "我的", "收藏 / 浏览 / 问答，写入接口"),
    ("nv-article.png", "文章详情", "封面 · 正文 · 引文 · 收藏落库"),
]

PAPER = (247, 242, 231)
INK = (36, 31, 26)
MUTED = (139, 131, 120)
LINE = (226, 216, 198)


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


F_TITLE = font(r"C:\Windows\Fonts\msyhbd.ttc", 28)
F_SUB = font(r"C:\Windows\Fonts\msyh.ttc", 13)
F_NAME = font(r"C:\Windows\Fonts\msyhbd.ttc", 15)
F_NOTE = font(r"C:\Windows\Fonts\msyh.ttc", 11)


def load(name, size):
    return Image.open(os.path.join(SHOTS, name)).convert("RGB").resize(size, Image.LANCZOS)


def build_row():
    """1x6 横排：README 用"""
    PW, PH, GAP, PAD, HEAD, FOOT = 300, 650, 20, 34, 96, 46
    W = PAD * 2 + PW * len(TILES) + GAP * (len(TILES) - 1)
    H = HEAD + PH + 60 + FOOT
    sheet = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, 28), "一城一味 · 河南地域文化小程序 Demo", font=F_TITLE, fill=INK)
    d.text((PAD, 64), "Vue 3 + NestJS  ·  城市上下文四字段  ·  检索式问答（带出处 / 拒答）", font=F_SUB, fill=MUTED)

    x = PAD
    for name, title, note in TILES:
        sheet.paste(load(name, (PW, PH)), (x, HEAD))
        d.rectangle([x, HEAD, x + PW - 1, HEAD + PH - 1], outline=LINE, width=1)
        d.text((x, HEAD + PH + 12), title, font=F_NAME, fill=INK)
        d.text((x, HEAD + PH + 33), note, font=F_NOTE, fill=MUTED)
        x += PW + GAP

    d.line([(PAD, H - FOOT + 4), (W - PAD, H - FOOT + 4)], fill=LINE, width=1)
    d.text((PAD, H - FOOT + 14),
           "图形为手绘 SVG　|　字体 Noto Sans / Serif SC（SIL OFL 1.1）　|　示例内容仅限河南省",
           font=F_NOTE, fill=MUTED)
    out = os.path.join(OUT, "preview.png")
    sheet.save(out, optimize=True)
    print("row  ->", out, sheet.size)


def build_grid():
    """2x3 竖版：手机上看得清"""
    PW, PH, GAP, PAD, HEAD = 390, 844, 30, 40, 116
    ROWLABEL = 66
    ROWGAP = 58
    FOOT = 66
    W = PAD * 2 + PW * 3 + GAP * 2
    H = HEAD + (PH + ROWLABEL) * 2 + ROWGAP + FOOT
    sheet = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(sheet)

    big = font(r"C:\Windows\Fonts\msyhbd.ttc", 34)
    d.text((PAD, 30), "一城一味 · 六视图", font=big, fill=INK)
    d.text((PAD, 78), "河南地域文化小程序 Demo v0.2　·　APK 已发布（离线可跑）", font=font(r"C:\Windows\Fonts\msyh.ttc", 15), fill=MUTED)

    for i, (name, title, note) in enumerate(TILES):
        r, c = divmod(i, 3)
        x = PAD + c * (PW + GAP)
        y = HEAD + r * (PH + ROWLABEL + ROWGAP)
        sheet.paste(load(name, (PW, PH)), (x, y))
        d.rectangle([x, y, x + PW - 1, y + PH - 1], outline=LINE, width=1)
        d.text((x, y + PH + 13), title, font=font(r"C:\Windows\Fonts\msyhbd.ttc", 17), fill=INK)
        d.text((x, y + PH + 34), note, font=font(r"C:\Windows\Fonts\msyh.ttc", 12), fill=MUTED)

    d.line([(PAD, H - FOOT + 4), (W - PAD, H - FOOT + 4)], fill=LINE, width=1)
    d.text((PAD, H - FOOT + 16),
           "演示内容为项目自写　|　未使用任何第三方图库素材　|　字体 SIL OFL 1.1",
           font=font(r"C:\Windows\Fonts\msyh.ttc", 12), fill=MUTED)
    out = os.path.join(OUT, "preview-grid.png")
    sheet.save(out, optimize=True)
    print("grid ->", out, sheet.size)


if __name__ == "__main__":
    build_row()
    build_grid()
