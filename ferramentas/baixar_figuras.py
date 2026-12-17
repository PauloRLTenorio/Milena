"""Baixa as figuras do ARASAAC para cada item do vocabulário.

Uso: python3 baixar_figuras.py            (baixa o que falta)
     python3 baixar_figuras.py --folha    (gera folha de conferência)
Se um item tiver "arasaac": N no vocabulario.json, usa esse número;
senão, pega o primeiro resultado da busca e grava o número no JSON.
"""
import json, sys, urllib.request, urllib.parse, pathlib

AQUI = pathlib.Path(__file__).parent
VOC = AQUI / "vocabulario.json"
DESTINO = AQUI.parent / "comunicar" / "public" / "figuras"
CACHE = AQUI / "cache-arasaac"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "comunicar-app/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def buscar(termo):
    url = "https://api.arasaac.org/v1/pictograms/pt/bestsearch/" + urllib.parse.quote(termo)
    try:
        return [p["_id"] for p in json.loads(get(url))]
    except Exception:
        url = "https://api.arasaac.org/v1/pictograms/pt/search/" + urllib.parse.quote(termo)
        try:
            return [p["_id"] for p in json.loads(get(url))]
        except Exception:
            return []


def imagem(n):
    CACHE.mkdir(exist_ok=True)
    f = CACHE / f"{n}.png"
    if not f.exists():
        f.write_bytes(get(f"https://static.arasaac.org/pictograms/{n}/{n}_500.png"))
    return f


def principal():
    voc = json.loads(VOC.read_text())
    DESTINO.mkdir(parents=True, exist_ok=True)
    for pr in voc["pranchas"]:
        for it in pr["itens"]:
            if not it.get("arasaac"):
                ids = buscar(it["busca"])
                if not ids:
                    print("SEM RESULTADO:", it["id"], it["busca"])
                    continue
                it["arasaac"] = ids[0]
                it["alternativas"] = ids[1:7]
            from PIL import Image
            im = Image.open(imagem(it["arasaac"])).convert("RGBA")
            im.thumbnail((320, 320), Image.LANCZOS)
            im.save(DESTINO / f"{it['id']}.webp", quality=88, method=6)
    VOC.write_text(json.dumps(voc, ensure_ascii=False, indent=2) + "\n")
    print("ok")


def folha():
    from PIL import Image, ImageDraw, ImageFont
    voc = json.loads(VOC.read_text())
    fonte = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 22)
    for pr in voc["pranchas"]:
        W, H = 200, 230
        img = Image.new("RGB", (W * 6, H * 2), "white")
        d = ImageDraw.Draw(img)
        for i, it in enumerate(pr["itens"]):
            x, y = (i % 6) * W, (i // 6) * H
            f = DESTINO / f"{it['id']}.webp"
            if f.exists():
                p = Image.open(f).convert("RGBA").resize((180, 180))
                img.paste(p, (x + 10, y + 5), p)
            d.text((x + 10, y + 192), f"{it['rotulo']} #{it.get('arasaac')}", fill="black", font=fonte)
        img.save(AQUI / f"folha-{pr['id']}.png")


def candidatos(item_id):
    """Folha com as alternativas de um item, para escolher outra figura."""
    from PIL import Image, ImageDraw, ImageFont
    voc = json.loads(VOC.read_text())
    termos = sys.argv[3:] if len(sys.argv) > 3 else None
    for pr in voc["pranchas"]:
        for it in pr["itens"]:
            if it["id"] == item_id:
                ids = []
                for t in (termos or [it["busca"]]):
                    ids += buscar(t)[:8]
                ids = list(dict.fromkeys(ids))[:12]
                fonte = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 22)
                img = Image.new("RGB", (200 * 6, 230 * 2), "white")
                d = ImageDraw.Draw(img)
                for i, n in enumerate(ids):
                    x, y = (i % 6) * 200, (i // 6) * 230
                    p = Image.open(imagem(n)).convert("RGBA").resize((180, 180))
                    img.paste(p, (x + 10, y + 5), p)
                    d.text((x + 10, y + 192), f"#{n}", fill="black", font=fonte)
                img.save(AQUI / f"cand-{item_id}.png")
                print(ids)


if __name__ == "__main__":
    if "--folha" in sys.argv:
        folha()
    elif "--cand" in sys.argv:
        candidatos(sys.argv[2])
    else:
        principal()
