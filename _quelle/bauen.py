from pathlib import Path
import hashlib
import json,html,os,re

T=json.load(open("_quelle/texte.json",encoding="utf-8")); B="https://ay-tea.de"
NAME=dict(de="Deutsch",tr="Türkçe",en="English",fr="Français",it="Italiano",es="Español",pt="Português")
PF={x:"/" if x=="de" else f"/{x}/" for x in NAME}; E=html.escape
ETSY=["4609570204","4609561457","4609562117","4609583680","4609299180","4609279325"]
MAIL="mailto:info@ay-tea.de?subject=AY-TEA"
def trenn(s):
    for a in ("Digitalisierungs|projekt","Unternehmens|profil","Automati|sierung","utomati|sation","utoma|zione","utomati|zación","utomati|zação","igitali|sation","igita|lizzazione","igitali|zación","igitali|zação","établis|sement","Assess|ment","assess|ment","companha|mento"): s=s.replace(a.replace("|",""),a.replace("|","&shy;"))
    return s
def seite(l):
    t=T[l]; e=lambda k:E(t[k],quote=False)
    alt="".join(f'<link rel="alternate" hreflang="{x}" href="{B}{p}">\n' for x,p in PF.items())+f'<link rel="alternate" hreflang="x-default" href="{B}/">'
    akt=' aria-current="page"'
    lang="".join(f'<a href="{p}" hreflang="{x}" lang="{x}"{akt if x==l else ""}>{NAME[x]}</a>' for x,p in PF.items())
    mail=re.sub(r"\{(\d)\}",lambda m:f'<mark data-i="{m[1]}">{E(t["d_v"][int(m[1])])}</mark>',e("d_mail"))
    felder="".join(f'<div><dt>{E(f)}</dt><dd data-i="{i}">{E(v[0].upper()+v[1:])}</dd></div>' for i,(f,v) in enumerate(zip(t["d_f"],t["d_v"])))
    reihe=lambda w:"".join(f"<span>{E(x)}</span>" for x in w)
    check='<li><a href="/website-check/">Erst selbst prüfen: neun Fragen</a></li>'
    pak="".join(f'<li class="paket f{i}"><i class="fliese" aria-hidden="true"></i><div><h3>{trenn(e(f"p{i}_h"))}</h3><p>{e(f"p{i}_p")}</p></div><ul><li>{e(f"p{i}_a")}</li><li>{e(f"p{i}_b")}</li>{check if i==7 and l=="de" else ""}</ul></li>' for i in (5,7,6,1,2,3,4))
    st="".join(f'<li><h3>{e(f"st{i}_h")}</h3><p>{e(f"st{i}_p")}</p></li>' for i in (1,2,3))
    fq="".join(f'<details><summary>{e(f"faq{i}_q")}</summary><p>{e(f"faq{i}_a")}</p></details>' for i in range(2,7) if f"faq{i}_q" in t)
    vl="".join(f'<li><a href="https://www.etsy.com/listing/{n}" rel="noopener">{E(s)}<span>Etsy</span></a></li>' for n,s in zip(ETSY,t["s"]))
    vl+=f'<li><a href="https://www.etsy.com/shop/AYTEAvorlagen" rel="noopener">{e("shop_etsy_all")}<span>Etsy</span></a></li><li><a href="https://aytea.gumroad.com" rel="noopener">{e("shop_gum")}<span>Gumroad</span></a></li><li><a href="https://www.fiverr.com/ayteahq/erstelle-oder-passe-deine-excel-und-google-sheets-vorlage-an" rel="noopener">{e("shop_fiverr")}<span>Fiverr</span></a></li>'
    demo='<a class="leise" href="/demo/">Demo selbst ausprobieren</a>' if l=="de" else f'<a class="leise" href="#beispiel">{e("cta2")}</a>'
    probe=' <a href="/demo/">Selbst ausprobieren</a> · <a href="/posteingang/">Demo für Hausverwaltungen</a>' if l=="de" else ""
    farben="".join(f'<button type="button" data-f="{c}" style="background:{c}" aria-label="{E(t["a_farbe"])} {i}" aria-pressed="{"true" if i==1 else "false"}"></button>' for i,c in enumerate(("#1E3FA4","#17A398","#C6402F","#E8A33D","#101a3a","#ffffff"),1))
    ld=json.dumps({"@context":"https://schema.org","@type":"ProfessionalService","name":"AY-TEA","url":B+PF[l],"email":"info@ay-tea.de","description":t["desc"],"founder":{"@type":"Person","name":"Celaleddin Mert Eraslan"},"areaServed":"DE","sameAs":["https://www.instagram.com/aytea26","https://www.tiktok.com/@ayteahq","https://github.com/ayteahq"]},ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="{l}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e("title")}</title>
<meta name="description" content="{E(t["desc"])}">
<link rel="canonical" href="{B}{PF[l]}">
{alt}
<meta name="theme-color" content="#F7F8F4">
<meta property="og:title" content="{E(t["title"])}">
<meta property="og:description" content="{E(t["desc"])}">
<meta property="og:url" content="{B}{PF[l]}">
<meta property="og:type" content="website">
<meta property="og:image" content="{B}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%231E3FA4'/%3E%3Cpath d='M42 46A19 19 0 1 1 42 18A15 15 0 1 0 42 46Z' fill='%23fff'/%3E%3C/svg%3E">
<link rel="preload" href="/fonts/archivo-900.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">{ld}</script>
</head>
<body>
<a class="skip" href="#inhalt">{e("skip")}</a>
<nav class="kopf">
  <div class="marke"><button id="mond" type="button" aria-pressed="false" aria-label="{E(t["mond"])}"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M22 26A12 12 0 1 1 22 6A9.6 9.6 0 1 0 22 26Z"/></svg></button><a href="#top">AY-TEA</a></div>
  <div class="wege"><a href="#beispiel">{e("nav_demo")}</a><a href="#pakete">{e("nav_price")}</a><a href="#ablauf">{e("nav_process")}</a><a href="#fragen">{e("nav_faq")}</a></div>
  <button id="ton" type="button" aria-pressed="false">{e("ton")}<i aria-hidden="true"></i></button>
  <details class="sprachen"><summary aria-label="{E(t["sprache"])}: {NAME[l]}">{l.upper()}</summary><div>{lang}</div></details>
</nav>
<header id="top" class="held">
  <canvas id="wand" aria-hidden="true"></canvas>
  <div class="held-text">
    <h1>{t["h1"]}</h1>
    <p>{e("sub")}</p>
    <div class="tasten"><a class="taste" href="{MAIL}">{e("cta")}</a>{demo}</div>
  </div>
</header>
<main id="inhalt">
<section id="beispiel" class="strecke">
  <div class="buehne">
    <h2>{e("d_h")}</h2>
    <div class="tisch">
      <article class="mail"><header><span>{e("d_in")}</span><strong>{e("d_sub")}</strong></header><p>{mail}</p></article>
      <article class="blatt"><header><span>AY-TEA</span><strong>{e("d_out")}</strong></header><dl>{felder}</dl>
        <footer><span class="warten" role="status" data-fertig="{E(t["d_done"])}">{e("d_wait")}</span><button type="button" class="taste" id="frei">{e("d_ok")}</button></footer></article>
    </div>
    <p class="fein">{e("d_note")}{probe}</p>
  </div>
</section>
<section class="abgeben">
  <h2>{e("g_h")}</h2>
  <p class="lauf">{reihe(t["g1"])}</p>
  <p class="lauf">{reihe(t["g2"])}</p>
</section>
<figure class="foto-band"><img src="/bilder/werkbank-1800.webp" srcset="/bilder/werkbank-800.webp 800w, /bilder/werkbank-1800.webp 1800w" sizes="(max-width:700px) 130vw, 100vw" width="1800" height="900" alt="{E(t["foto1"])}" loading="lazy" decoding="async"></figure>
<section class="rechner rand">
  <div class="rechner-text">
    <h2>{e("r_h")}</h2>
    <label><span>{e("r_1")} <output id="r1o">25</output></span><input id="r1" type="range" min="1" max="50" value="25"></label>
    <label><span>{e("r_2")} <output id="r2o">10</output></span><input id="r2" type="range" min="1" max="30" value="10"></label>
    <p class="summe"><strong id="std">192</strong> {e("r_std")}</p>
    <p><b id="tage">24</b> {e("r_tage")}</p>
    <p class="fein">{e("r_note")}</p>
  </div>
  <canvas id="stunden" aria-hidden="true"></canvas>
</section>
<section id="pakete" class="quer">
  <div class="quer-halt">
    <div class="quer-kopf"><h2>{e("pk_h")}</h2><p>{e("pk_l")}</p></div>
    <ul class="schiene">{pak}</ul>
  </div>
</section>
<p class="fein satz rand">{e("pr_n1")}<br>{e("pr_n2")} <a href="https://www.digitalbonus.bayern/foerderprogramm/" rel="noopener">{e("pr_link")}</a></p>
<section class="ueber rand">
  <div><h2>{e("u_h")}</h2><figure class="foto-tee"><img src="/bilder/tee-960.webp" srcset="/bilder/tee-560.webp 560w, /bilder/tee-960.webp 960w" sizes="(max-width:900px) 90vw, 38vw" width="960" height="720" alt="{E(t["foto2"])}" loading="lazy" decoding="async"></figure></div>
  <div><p class="gross">{e("u_p")}</p>
  <p><strong>{e("case_h")}.</strong> {e("case_p")} <a href="https://github.com/ayteahq/google-review-automation" rel="noopener">{e("case_a")}</a></p></div>
</section>
<section id="ablauf" class="ablauf rand"><h2>{e("ab_h")}</h2><ol>{st}</ol></section>
<section class="atelier" id="atelier">
  <canvas id="wand3" aria-hidden="true"></canvas>
  <div class="atelier-tisch">
    <h2>{e("a_h")}</h2><p>{e("a_p")}</p>
    <canvas id="malen" width="640" height="640" role="img" aria-label="{E(t["a_flaeche"])}"></canvas>
    <div class="farben" role="group" aria-label="{E(t["a_farbe"])}">{farben}</div>
    <div class="tasten"><button type="button" class="taste" id="zufall">{e("a_zufall")}</button><button type="button" class="schlicht" id="leeren">{e("a_neu")}</button><button type="button" class="schlicht" id="speichern">{e("a_bild")}</button></div>
  </div>
</section>
<section id="fragen" class="fragen rand"><h2>{e("fq_h")}</h2><div>{fq}</div></section>
<section id="vorlagen" class="vorlagen rand"><h2>{e("vl_h")}</h2><ul>{vl}</ul></section>
</main>
<footer class="ende">
  <canvas id="wand2" aria-hidden="true"></canvas>
  <div class="ende-text"><h2>{e("k_h")}</h2><p>{e("k_p")}</p><a class="adresse" href="{MAIL}">info@ay-tea.de</a></div>
  <div class="ende-fuss"><a href="https://www.instagram.com/aytea26" rel="noopener">Instagram</a><a href="https://www.tiktok.com/@ayteahq" rel="noopener">TikTok</a><a href="https://github.com/ayteahq" rel="noopener">GitHub</a><a href="/impressum.html">{e("imp")}</a><a href="/impressum.html#datenschutz">{e("ds")}</a><button type="button" id="tee-auf">{e("tee")}</button></div>
</footer>
<dialog id="tee" aria-label="{E(t["tee"])}"><div class="flut" aria-hidden="true"></div><div class="tee-in">
  <svg viewBox="0 0 120 190" aria-hidden="true"><defs><clipPath id="g"><path d="M27 12C29 48 43 62 41 84C39 108 22 120 25 148Q28 164 60 164Q92 164 95 148C98 120 81 108 79 84C77 62 91 48 93 12Z"/></clipPath></defs><g clip-path="url(#g)"><rect class="tee-voll" x="15" y="32" width="90" height="140"/></g><path class="glas" d="M27 12C29 48 43 62 41 84C39 108 22 120 25 148Q28 164 60 164Q92 164 95 148C98 120 81 108 79 84C77 62 91 48 93 12"/><ellipse class="glas" cx="60" cy="172" rx="50" ry="9"/></svg>
  <p id="fakt"></p><button type="button" class="taste">{e("tee_zu")}</button></div></dialog>
<script type="application/json" id="fakten">{json.dumps(t["fakten"],ensure_ascii=False)}</script>
<script src="/assets/site.js" defer></script>
<script data-goatcounter="https://ay-tea.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
'''
for l,p in PF.items():
    d="."+p; os.makedirs(d,exist_ok=True); open(d+"index.html","w",encoding="utf-8",newline="\n").write(seite(l))
open("sitemap.xml","w",encoding="utf-8",newline="\n").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"".join(f"  <url><loc>{B}{p}</loc></url>\n" for p in [*PF.values(),"/website-check/","/demo/","/posteingang/"])+"</urlset>\n")

def marke(m):
    inhalt = Path("." + m[2]).read_bytes().replace(b"\r\n", b"\n")
    return f'{m[1]}="{m[2]}?v={hashlib.sha256(inhalt).hexdigest()[:8]}"'
for d in ["404.html", *(f".{p}index.html" for p in [*PF.values(), "/website-check/", "/demo/", "/posteingang/"])]:
    alt = Path(d).read_text(encoding="utf-8")
    neu = re.sub(r'(href|src)="(/[\w/.-]+\.(?:css|js))(?:\?v=\w+)?"', marke, alt)
    Path(d).write_text(neu, encoding="utf-8", newline="\n")
