# Auditor da Revisão Falada (04/12/2026): confere cada arquivo de ferramentas/revisao_falada/*.json antes de gerar
# áudio: estrutura, tags HTML permitidas, tamanho da resposta e da fala, símbolos que atrapalham a voz sintética e
# ids repetidos. Uso: python -X utf8 ferramentas/auditar_revisao_falada.py   (rc 1 se houver erro)
import json, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parents[1]
erros, avisos, ids = [], [], set()
for arq in sorted((RAIZ / "ferramentas" / "revisao_falada").glob("*.json")):
    try:
        discs = json.loads(arq.read_text(encoding="utf-8"))
    except Exception as e:
        erros.append(f"{arq.name}: JSON inválido ({e})"); continue
    for d in discs:
        for k in ("id", "nome", "icone", "itens"):
            if k not in d: erros.append(f"{arq.name}: disciplina sem '{k}'")
        for it in d.get("itens", []):
            i = it.get("id", "?")
            for k in ("id", "titulo", "pergunta", "resposta", "fundamentos", "fala"):
                if not it.get(k): erros.append(f"{i}: campo '{k}' vazio")
            if i in ids: erros.append(f"{i}: id repetido")
            ids.add(i)
            tags = set(re.findall(r"</?([a-zA-Z0-9]+)", it.get("resposta", "")))
            if tags - {"p", "b", "i"}: erros.append(f"{i}: tags não permitidas na resposta {tags - {'p', 'b', 'i'}}")
            nr = len(re.sub(r"<[^>]+>", " ", it.get("resposta", "")).split()); nf = len(it.get("fala", "").split())
            if not 150 <= nr <= 380: avisos.append(f"{i}: resposta com {nr} palavras")
            if not 230 <= nf <= 440: avisos.append(f"{i}: fala com {nf} palavras")
            sim = re.findall(r"§|nº|\bart\.|\bArt\.|\bCF/|\bCPP\b|\bCTN\b", it.get("fala", ""))
            if sim: avisos.append(f"{i}: símbolos na fala {sorted(set(sim))}")
        print(f"{arq.name}: {d.get('nome')} · {len(d.get('itens', []))} questões")
for a in avisos: print("AVISO", a)
for e in erros: print("ERRO ", e)
print(f"\n{len(ids)} questões nos arquivos · {len(erros)} erro(s) · {len(avisos)} aviso(s)")
sys.exit(1 if erros else 0)
