# Milena

Coisas feitas para a Milena. No ar: https://paulorltenorio.github.io/Milena/

| Pasta | O que é |
|---|---|
| `comunicar/` | App de comunicação com figuras e voz (Angular, PWA, funciona sem internet) |
| `ferramentas/` | Vocabulário (`vocabulario.json`), baixar figuras do ARASAAC, gravar vozes |
| `site/` | Página inicial `/Milena/`; o app é gerado em `site/comunicar/` |

## Mudar ou acrescentar palavras
1. Editar `ferramentas/vocabulario.json` (cada prancha tem 12 itens; manter a ordem = manter os lugares).
2. `cd ferramentas && python3 baixar_figuras.py && python3 baixar_figuras.py --folha` (conferir as folhas `folha-*.png`; trocar figura com `--cand <id> "termo"` e pôr o número em `arasaac`). Depois converter para webp (ver histórico) .
3. `./tts-venv/bin/python gerar_vozes.py` (grava as falas que faltam e corta silêncios).
4. `./publicar.sh`

Figuras: ARASAAC (Sergio Palao, CC BY-NC-SA). Vozes: Microsoft neural (edge-tts).
