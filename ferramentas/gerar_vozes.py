"""Grava a fala de cada figura em arquivos MP3 (voz neural, natural).

Uso: ../ferramentas/tts-venv/bin/python gerar_vozes.py
Precisa do pacote edge-tts (pip install edge-tts). Só manda as palavras
do vocabulário para o serviço de voz; nada pessoal.
Os arquivos vão para comunicar/public/voz/<voz>/<id>.mp3 e funcionam
sem internet no tablet (o app guarda tudo no aparelho).
"""
import asyncio, json, pathlib, sys
import edge_tts

AQUI = pathlib.Path(__file__).parent
VOC = json.loads((AQUI / "vocabulario.json").read_text())
SAIDA = AQUI.parent / "comunicar" / "public" / "voz"

# Vozes: nome no app -> (voz neural, velocidade, tom)
VOZES = {
    "francisca": ("pt-BR-FranciscaNeural", "-8%", "+0Hz"),
    "thalita": ("pt-BR-ThalitaMultilingualNeural", "-8%", "+0Hz"),
    "antonio": ("pt-BR-AntonioNeural", "-8%", "+0Hz"),
}


def frases():
    for pr in VOC["pranchas"]:
        for it in pr["itens"]:
            yield it["id"], it.get("fala", it["rotulo"])


async def gravar(voz, item_id, texto, forcar):
    nome, rate, pitch = VOZES[voz]
    f = SAIDA / voz / f"{item_id}.mp3"
    if f.exists() and not forcar:
        return
    f.parent.mkdir(parents=True, exist_ok=True)
    # Ponto final dá entonação de palavra completa (sem soar cortada).
    await edge_tts.Communicate(texto + ".", nome, rate=rate, pitch=pitch).save(str(f))


async def principal():
    forcar = "--forcar" in sys.argv
    escolhidas = [a for a in sys.argv[1:] if a in VOZES] or list(VOZES)
    for voz in escolhidas:
        tarefas = [gravar(voz, i, t, forcar) for i, t in frases()]
        for k in range(0, len(tarefas), 8):
            await asyncio.gather(*tarefas[k:k + 8])
        print(voz, "ok")


asyncio.run(principal())


# ---- Corta o silêncio do começo e do fim (resposta imediata ao toque) ----
import subprocess

FILTRO = (
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,"
    "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.10,areverse"
)


def aparar():
    for f in SAIDA.rglob("*.mp3"):
        tmp = f.with_suffix(".tmp.mp3")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(f), "-af", FILTRO, "-ac", "1", "-ar", "24000",
             "-c:a", "libmp3lame", "-q:a", "4", str(tmp)],
            check=True,
        )
        tmp.replace(f)


aparar()
print("silêncios cortados")
