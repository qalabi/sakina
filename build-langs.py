#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بناء نسخ اللغات لسكينة.

المصدر: site/*.html (العربي) + i18n/sk-cat.json + i18n/meta.json
الناتج: dist/ — النسخة العربية في الجذر + مجلد لكل لغة (/fr/ /de/ ...)
كل صفحة بتطلع بـ:
  - <html lang dir> صح من أول بايت (مش من الجافاسكريبت)
  - canonical self-referencing
  - hreflang متبادل للـ12 + x-default = العربي
  - العنوان والوصف وog بلغة الصفحة
  - مسارات الأصول مطلقة (/) عشان تشتغل من أي مجلد
  - سكربت مبكر بيحوّل ?lang=xx للمسار الصح (اللينكات القديمة تفضل شغالة)
"""
import json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, 'site')
DIST = os.path.join(ROOT, 'dist')
BASE = 'https://sakina-7ur.pages.dev'

LANGS = ['ar', 'en', 'fr', 'es', 'de', 'pt', 'ru', 'zh', 'hi', 'id', 'tr', 'ur']
RTL = {'ar', 'ur'}
LOCALE = {'ar': 'ar_AR', 'en': 'en_US', 'fr': 'fr_FR', 'es': 'es_ES', 'de': 'de_DE',
          'pt': 'pt_PT', 'ru': 'ru_RU', 'zh': 'zh_CN', 'hi': 'hi_IN', 'id': 'id_ID',
          'tr': 'tr_TR', 'ur': 'ur_PK'}
PAGES = ['index.html', 'product.html', 'cart.html']
# ملفات بتتولّد من جديد، مش بتتنقل زي ما هي
GENERATED = set(PAGES) | {'sitemap.xml'}

cat = json.load(open(os.path.join(ROOT, 'i18n', 'sk-cat.json'), encoding='utf-8'))
meta = json.load(open(os.path.join(ROOT, 'i18n', 'meta.json'), encoding='utf-8'))


def home(lang):
    return BASE + '/' if lang == 'ar' else BASE + '/' + lang + '/'


def url_for(lang, page):
    if page == 'index.html':
        return home(lang)
    return home(lang) + page


def prefix(lang):
    return '/' if lang == 'ar' else '/' + lang + '/'


def tr(text, lang):
    if lang == 'ar' or not text:
        return text
    key = re.sub(r'\s+', ' ', text).strip()
    if not key:
        return text
    v = cat.get(lang, {}).get(key)
    if v is None:
        return text
    lead = re.match(r'^\s*', text).group(0)
    trail = re.search(r'\s*$', text).group(0)
    return lead + v + trail


TOK = re.compile(r'(<script[\s\S]*?</script\s*>|<style[\s\S]*?</style\s*>|<!--[\s\S]*?-->|<[^>]+>)', re.I)
ATTRS = ('placeholder', 'aria-label', 'title', 'alt')
ASSET = re.compile(r'(?P<a>\b(?:href|src)=")(?P<u>(?:css|js|brand|images)/[^"]*|restyle\.css[^"]*|sakina\.js|restyle-hero\.jpg)(?P<b>")')


def fix_urls(tag, lang):
    p = prefix(lang)
    tag = ASSET.sub(lambda m: m.group('a') + '/' + m.group('u') + m.group('b'), tag)
    tag = tag.replace('href="index.html"', 'href="%s"' % p)
    for page in ('product.html', 'cart.html'):
        tag = tag.replace('href="%s"' % page, 'href="%s"' % (p + page))
    tag = tag.replace('href="%s/"' % BASE, 'href="%s"' % p)
    for page in ('product.html', 'cart.html'):
        tag = tag.replace('href="%s/%s"' % (BASE, page), 'href="%s%s"' % (p, page))
    return tag


def fix_attrs(tag, lang):
    if lang == 'ar':
        return tag
    for a in ATTRS:
        pat = re.compile(r'(\b%s=")([^"]*)(")' % re.escape(a))

        def rep(m):
            return m.group(1) + tr(m.group(2), lang).replace('"', '&quot;') + m.group(3)
        tag = pat.sub(rep, tag)
    return tag


def head_block(lang, page):
    out = ['<link rel="canonical" href="%s">' % url_for(lang, page)]
    for l in LANGS:
        out.append('<link rel="alternate" hreflang="%s" href="%s">' % (l, url_for(l, page)))
    out.append('<link rel="alternate" hreflang="x-default" href="%s">' % url_for('ar', page))
    out.append('<meta property="og:url" content="%s">' % url_for(lang, page))
    out.append('<meta property="og:locale" content="%s">' % LOCALE[lang])
    return ''.join(out)


EARLY = """<script>/* لغة الصفحة من المسار — و?lang= بتحوّل للمسار الصح قبل الرسم */(function(){var P='%(lang)s';var M={'ar':'/','en':'/en/','fr':'/fr/','es':'/es/','de':'/de/','pt':'/pt/','ru':'/ru/','zh':'/zh/','hi':'/hi/','id':'/id/','tr':'/tr/','ur':'/ur/'};var q=null;try{q=new URLSearchParams(location.search).get('lang')}catch(e){}if(q&&M[q]&&q!==P){var rest=location.pathname.replace(/^\\/[a-z]{2}(\\/|$)/,'/');if(!rest)rest='/';var u=M[q]+rest.replace(/^\\//,'');var s=location.search.replace(/([?&])lang=[^&]*/,'').replace(/^[?&]/,'');location.replace(u+(s?'?'+s:'')+location.hash);return}document.documentElement.lang=P;document.documentElement.dir=(P==='ar'||P==='ur')?'rtl':'ltr'})();</script>"""


def render(page, lang):
    src = open(os.path.join(SITE, page), encoding='utf-8').read()
    m = meta[page][lang]
    # 1) سكربت اللغة المبكر
    src = re.sub(r'<script>/\* اللغة من الرابط[\s\S]*?</script>', lambda _: EARLY % {'lang': lang}, src, count=1)
    # 2) الترجمة وإصلاح المسارات، جزء جزء
    parts = TOK.split(src)
    for i, tok in enumerate(parts):
        if not tok:
            continue
        if tok.startswith('<') and not tok.startswith('<!--'):
            tok = fix_attrs(fix_urls(tok, lang), lang)
            if tok.lower().startswith('<script') or tok.lower().startswith('<style'):
                tok = tok  # محتوى السكربت نفسه ما يتلمسش
            parts[i] = tok
        elif tok.startswith('<!--'):
            continue
        else:
            parts[i] = tr(tok, lang)
    html = ''.join(parts)
    # 3) العنوان والوصف وog
    html = re.sub(r'<title>[\s\S]*?</title>', lambda _: '<title>%s</title>' % m['title'], html, count=1)
    html = re.sub(r'(<meta name="description" content=")[^"]*(")',
                  lambda mm: mm.group(1) + m['desc'].replace('"', '&quot;') + mm.group(2), html, count=1)
    html = re.sub(r'(<meta property="og:title" content=")[^"]*(")',
                  lambda mm: mm.group(1) + m['title'].replace('"', '&quot;') + mm.group(2), html, count=1)
    html = re.sub(r'(<meta property="og:description" content=")[^"]*(")',
                  lambda mm: mm.group(1) + m['desc'].replace('"', '&quot;') + mm.group(2), html, count=1)
    # 4) canonical/og:url/og:locale/hreflang
    html = re.sub(r'<link rel="canonical"[^>]*>', '', html)
    html = re.sub(r'<link rel="alternate" hreflang="[^"]*"[^>]*>', '', html)
    html = re.sub(r'<meta property="og:url"[^>]*>', '', html)
    html = re.sub(r'<meta property="og:locale"[^>]*>', '', html)
    html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + head_block(lang, page), 1)
    # 5) lang/dir على العنصر نفسه (باقي الخصائص زي ما هي)
    def fix_html_tag(mm):
        tag = mm.group(0)
        tag = re.sub(r'\blang="[^"]*"', 'lang="%s"' % lang, tag)
        if 'dir="' in tag:
            tag = re.sub(r'\bdir="[^"]*"', 'dir="%s"' % ('rtl' if lang in RTL else 'ltr'), tag)
        else:
            tag = tag.replace('lang="%s"' % lang, 'lang="%s" dir="%s"' % (lang, 'rtl' if lang in RTL else 'ltr'))
        return re.sub(r'"\s*(?=[a-zA-Z-]+=)', '" ', tag)
    html = re.sub(r'<html\b[^>]*>', fix_html_tag, html, count=1)
    # 6) JSON-LD
    html = re.sub(r'("inLanguage":\s*")[^"]*(")', lambda mm: mm.group(1) + lang + mm.group(2), html)
    html = re.sub(r'("url":\s*")https://sakina-7ur\.pages\.dev/[^"]*(")',
                  lambda mm: mm.group(1) + url_for(lang, page) + mm.group(2), html)
    return html


def sitemap():
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    prio = {'index.html': ('weekly', '1.0'), 'product.html': ('monthly', '0.6'), 'cart.html': ('monthly', '0.3')}
    for page in PAGES:
        cf, pr = prio[page]
        for lang in LANGS:
            out.append('  <url><loc>%s</loc><changefreq>%s</changefreq><priority>%s</priority>' % (url_for(lang, page), cf, pr))
            for l in LANGS:
                out.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (l, url_for(l, page)))
            out.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % url_for('ar', page))
            out.append('  </url>')
    out.append('</urlset>')
    return '\n'.join(out) + '\n'


def main():
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    shutil.copytree(SITE, DIST)
    for f in GENERATED:
        p = os.path.join(DIST, f)
        if os.path.exists(p):
            os.remove(p)
    for page in PAGES:
        open(os.path.join(DIST, page), 'w', encoding='utf-8').write(render(page, 'ar'))
        for lang in LANGS:
            if lang == 'ar':
                continue
            d = os.path.join(DIST, lang)
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, page), 'w', encoding='utf-8').write(render(page, lang))
    open(os.path.join(DIST, 'sitemap.xml'), 'w', encoding='utf-8').write(sitemap())
    n = sum(len(files) for _, _, files in os.walk(DIST))
    print('dist ok:', n, 'files')


if __name__ == '__main__':
    main()
