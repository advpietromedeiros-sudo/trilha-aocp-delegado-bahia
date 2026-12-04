# Especificação comum — onda 3 "⏱️ Prazos, qualificadoras e aumentos" (04/12/2026)

Pedido do titular: questões subjetivas em texto + áudio, por disciplina, focadas no que a AOCP mais cobra de
Delegado: PRAZOS, DATAS, FRAÇÕES, QUALIFICADORAS e CAUSAS DE AUMENTO, priorizando o que MUDOU RECENTEMENTE
(leis de 2024 a 2026) e trazendo MACETES de fixação na resposta e na fala. Só o que tem a ver com a carreira de
Delegado (edital DPC-BA em assets/items.json).

## Fontes (rigor obrigatório)
- Texto oficial: assets/lei_seca_oficial.json (dict "SIGLA:artigo" → {"texto",...}; ex.: "CP:155", "CPP:10",
  "L11343:40", "L7210:112", "BA11370:99", "CF:62"). Ler com `python -X utf8`. O CP, o CPP e a LEP da base já trazem
  as alterações de 2025–2026 com a marca "(Redação dada/Incluído pela Lei nº ...)": USE ESSAS MARCAS para dizer o
  que mudou e por qual lei.
- Material já conferido do app (bom ponto de partida): discursiva/revisao_delegado_ba_dados.js (window.REV_DELBA):
  Bloco 7 = Atualidades 2025–2026; Bloco 10 = Revisão espaçada de penas, qualificadoras e aumentos.
- Nunca invente artigo, prazo, fração, pena, súmula ou julgado. Se não conferir na base, ou deixe de fora, ou cite só
  se tiver certeza absoluta e liste no relatório final como NÃO conferido.

## Formato (um JSON UTF-8 por frente, na pasta ferramentas/revisao_falada/)
[ {"id":"<2 letras>","nome":"<disciplina>","icone":"<emoji>","grupo":"Prazos, qualificadoras e aumentos",
   "itens":[ {"id":"...","titulo":"...","pergunta":"...","resposta":"<p>...</p>","fundamentos":"...","fala":"..."} ]} ]
- titulo: até ~90 caracteres.
- pergunta: questão subjetiva com caso prático curto (2 a 4 frases) que exija os números.
- resposta: 4 a 6 <p>, 220 a 400 palavras, números e frações em <b>negrito</b>, dispositivo entre parênteses,
  e um parágrafo FINAL de macete exatamente assim: <p>🧠 <b>Macete:</b> ...</p> (rimas, siglas, associações,
  "escadas" de números, comparações lado a lado). Diga quando algo é NOVIDADE (lei e ano). Só as tags p, b, i.
- fundamentos: dispositivos em uma linha.
- fala: 300 a 420 palavras, tom de professor de cursinho para Delegado: gancho, os números explicados com
  calma, a pegadinha da AOCP, os MACETES falados e um resumo final de repetição ("repete comigo: ...").
  Para leitura por sintetizador: sem símbolos (§, nº, art., CPP, CTN, CF/88) — escreva "parágrafo", "artigo",
  "Código de Processo Penal"; frações por extenso ("um sexto a dois terços"); números em palavras quando possível;
  frases curtas; quebras de linha entre ideias.
- Auditor: `python -X utf8 ferramentas/auditar_revisao_falada.py` (deve dar 0 erro no seu arquivo).
