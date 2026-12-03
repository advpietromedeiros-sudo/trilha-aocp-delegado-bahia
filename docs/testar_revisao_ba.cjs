// testar_revisao_ba.cjs — prova o COMPORTAMENTO do link "Revisão Dirigida — Delegado PC-BA" (15/11/2026), em jsdom:
// dados íntegros (cada assertiva com gabarito C/E válido, comentário e base legal; sem duplicatas), a tela inicial com
// os blocos, responder Certo/Errado mostrando o veredito e o comentário com a base, e o progresso salvo por bloco.
// Uso: node docs/testar_revisao_ba.cjs [--autoteste]  (0 = ok; --autoteste estraga um gabarito e só sai 0 se ACUSAR)
let JSDOM, VirtualConsole;
try { ({ JSDOM, VirtualConsole } = require("jsdom")); } catch { console.log("⚠️ jsdom não instalado (npm ci): porta pulada"); process.exit(2); }
const fs = require("fs"), path = require("path");
const AUTO = process.argv.includes("--autoteste");
const dir = path.join(__dirname, "..", "discursiva");
let html = fs.readFileSync(path.join(dir, "Revisao_Delegado_BA.html"), "utf8");
let dados = fs.readFileSync(path.join(dir, "revisao_delegado_ba_dados.js"), "utf8");
const tag = '<script src="revisao_delegado_ba_dados.js"></script>';
if (!html.includes(tag)) { console.log("falta a tag de revisao_delegado_ba_dados.js"); process.exit(1); }
if (AUTO) { const s = dados.replace('g:"C"', 'g:"X"'); if (s === dados) { console.log("AUTOTESTE: não plantou"); process.exit(1); } dados = s; }
html = html.replace(tag, () => "<script>" + dados + "</script>");

const vc = new VirtualConsole();
const dom = new JSDOM(html, { runScripts: "dangerously", url: "http://localhost/", pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { w.scrollTo = () => {}; } });
const w = dom.window, d = w.document;

let falhas = 0; const prova = (n, ok, det = "") => { console.log(`  ${ok ? "✅" : "❌"} ${n}${!ok && det ? " — " + det : ""}`); if (!ok) falhas++; };

const B = w.REV_DELBA;
prova("os dados carregam com os 11 blocos", Array.isArray(B) && B.length === 11, String(B && B.length));
const b1 = B[0];
const tamanhos = B.map(b => b.itens.length);
prova("os blocos têm 50, 50, 50, 50, 100, 50, 110, 54, 136, 53 e 33 assertivas", JSON.stringify(tamanhos) === JSON.stringify([50, 50, 50, 50, 100, 50, 110, 54, 136, 53, 33]), tamanhos.join(","));
const total = B.reduce((n, b) => n + b.itens.length, 0);
prova("o total é de 736 assertivas", total === 736, String(total));

// integridade de cada item (os dois blocos)
const todos = B.flatMap(b => b.itens);
const ruins = todos.filter(i => !i.a || !i.c || !i.base || (i.g !== "C" && i.g !== "E"));
prova("toda assertiva tem enunciado, gabarito C/E válido, comentário e base legal", ruins.length === 0, ruins.slice(0, 2).map(i => (i.a || "").slice(0, 40)).join(" | "));

// sem duplicatas (entre todos os 100)
const vistos = new Set(); let dup = 0;
for (const i of todos) { const k = (i.a || "").trim().toLowerCase(); if (vistos.has(k)) dup++; vistos.add(k); }
prova("não há assertivas duplicadas", dup === 0, String(dup));

// foco pedido: legislação local da Bahia e equilíbrio de gabaritos
const ba = b1.itens.filter(i => i.ba).length, err = b1.itens.filter(i => i.g === "E").length;
prova("há forte presença de legislação local da Bahia (>= 12 assertivas)", ba >= 12, String(ba));
prova("os gabaritos são variados (ao menos 12 'Errado')", err >= 12, String(err));
prova("os comentários funcionam como mini-aula (média de tamanho >= 180 caracteres)",
  b1.itens.reduce((s, i) => s + i.c.length, 0) / b1.itens.length >= 180);

// comportamento da tela
prova("a tela inicial mostra os blocos", !!d.querySelector("[data-bloco]"));
d.querySelector("[data-bloco]").click();
prova("abrir um bloco mostra a 1ª assertiva com os botões Certo e Errado", !!d.querySelector(".assert") && d.querySelectorAll("[data-ce]").length === 2);

// responder errado: veredito 'no', comentário e base aparecem
const it0 = b1.itens[0], marcaErrada = it0.g === "C" ? "E" : "C";
d.querySelector(`[data-ce="${marcaErrada}"]`).click();
prova("responder errado mostra o veredito negativo, o comentário e a base legal",
  !!d.querySelector(".fb.no") && !!d.querySelector(".com") && !!d.querySelector(".base"));

// navegar e responder certo: veredito 'ok' e progresso salvo
const nav = d.querySelector('[data-nav="1"]'); nav && nav.click();
const it1 = b1.itens[1]; d.querySelector(`[data-ce="${it1.g}"]`).click();
prova("responder certo mostra o veredito positivo", !!d.querySelector(".fb.ok"));
let salvo = {}; try { salvo = JSON.parse(w.localStorage.getItem("revdelba:v1") || "{}"); } catch (e) {}
prova("o progresso é salvo no navegador (localStorage)", salvo.resp && Object.keys(salvo.resp).length >= 2, JSON.stringify(Object.keys(salvo.resp || {})));

// voltar à home mostra o progresso do bloco
d.querySelector("[data-home]").click();
prova("a home mostra o progresso do bloco", /\d+\/50 feitas/.test(d.body.textContent));

// 01/12/2026 — o bloco 9 traz o cartão do método (Chaves 1-3), aberto antes da 1ª resposta
const i9 = B.findIndex(b => Array.isArray(b.metodo) && b.metodo.length);
if (i9 >= 0) { d.querySelector(`[data-bloco="${i9}"]`).click(); }
const met = d.querySelector("details.metodo");
const esq = d.querySelectorAll("details.esqueletos details.esq"), bl9 = B[8] || {};
prova("o bloco 9 traz os esqueletos verticais por peça (>= 15), cada um com PEDIDOS e FECHO e artigos",
  esq.length >= 15 && esq.length === (bl9.esqueletos || []).length && (bl9.esqueletos || []).every(e => e.partes.some(p => /PEDIDOS|RESOLVE|PROVIDÊNCIAS|ENCERRAMENTO/.test(p[0])) && e.partes.some(p => /FECHO/.test(p[0])) && e.partes.some(p => /art\./i.test(p[1]))) && !!d.querySelector("ol.vert li .rot"),
  String(esq.length));
prova("o bloco com método mostra o cartão do método aberto, com as 3 chaves", i9 === 8 && !!met && met.open && /CHAVE 1/.test(met.textContent) && /CHAVE 2/.test(met.textContent) && /CHAVE 3/.test(met.textContent), String(i9));

// 01/12/2026, 21h40 — blocos 10 e 11: REVISÃO ESPAÇADA ("Repetir em 2…7")
prova("os blocos 10 e 11 são de revisão espaçada", !!B[9].espacada && !!B[10].espacada && !B[0].espacada);
d.querySelector("[data-home]").click(); d.querySelector('[data-bloco="9"]').click();
const it10 = B[9].itens[0]; d.querySelector(`[data-ce="${it10.g === "C" ? "E" : "C"}"]`).click();
const botoesRep = d.querySelectorAll("[data-rep]");
prova("ao errar no bloco espaçado aparecem os botões Repetir em 2, 3, 4, 5, 6 e 7", botoesRep.length === 6 && !!d.querySelector(".repetir.errou") && [...botoesRep].map(b => b.dataset.rep).join() === "2,3,4,5,6,7");
d.querySelector('[data-rep="2"]').click();
let fila = JSON.parse(w.localStorage.getItem("revdelba:v1") || "{}").filas || {};
prova("Repetir em 2 reinsere a assertiva 2 posições adiante e salva a fila", fila.b10 && fila.b10.ordem.length === B[9].itens.length + 1 && fila.b10.ordem[2] === 0 && fila.b10.rep[2] === true, JSON.stringify(fila.b10 && fila.b10.ordem.slice(0, 4)));
for (let k = 0; k < 2; k++) { const ce = d.querySelector("[data-ce]:not([disabled])"); if (ce) ce.click(); const nx = d.querySelector('[data-nav="1"]'); nx && nx.click(); }
prova("a repetição volta sem o gabarito, para responder de novo", d.querySelector(".assert").textContent === it10.a && !d.querySelector(".com") && /Repetição/.test(d.body.textContent) && d.querySelectorAll("[data-ce]:not([disabled])").length === 2);

// 01/12/2026 — BACKUP: exportar e importar o progresso (ida e volta)
d.querySelector("[data-home]").click();
prova("a tela inicial tem o cartão de backup com Exportar e Importar", !!d.querySelector('[data-backup="exportar"]') && !!d.querySelector('[data-backup="colar"]') && !!d.getElementById("bk-arq"));
w.localStorage.setItem("grifos:v1:/teste", "[1]");
const bk = w.gerarBackup(), qtd = Object.keys(JSON.parse(w.localStorage.getItem("revdelba:v1")).resp).length;
w.localStorage.clear(); w.st = { resp: {} };
const voltou = w.importarTexto(bk), depois = JSON.parse(w.localStorage.getItem("revdelba:v1") || "{}");
prova("o backup volta inteiro: respostas, filas e grifos", voltou && Object.keys(depois.resp || {}).length === qtd && qtd >= 3 && !!(depois.filas || {}).b10 && w.localStorage.getItem("grifos:v1:" + decodeURIComponent(w.location.pathname || "/")) === "[1]", `${qtd} → ${Object.keys(depois.resp || {}).length}`);
// 03/12/2026: o backup de outro aparelho traz os grifos com o caminho de lá; a importação os traz para o endereço atual.
prova("importar um código inválido é recusado sem apagar nada", w.importarTexto("{\"app\":\"outro\"}") === false && !!w.localStorage.getItem("revdelba:v1"));

// 02/12/2026 — JOGO DAS PEÇAS (botão em "Esqueletos por peça")
{ const hb = d.querySelector("[data-home]"); if (hb) hb.click(); } d.querySelector('[data-bloco="8"]').click();
prova("o bloco 9 tem o botão do Jogo das Peças dentro dos esqueletos", !!d.querySelector('details.esqueletos [data-jogo="abrir"]'));
d.querySelector('[data-jogo="abrir"]').click();
prova("o jogo abre com os 8 modos e a escolha da peça", d.querySelectorAll("[data-jtipo]").length === 8 && d.querySelectorAll("#j-peca option").length === B[8].esqueletos.length + 1);
// modo "Monte a peça", só a 1ª peça: tocar na ordem certa completa e dá acerto
d.querySelector('[data-jtipo="ordem"]').click(); d.getElementById("j-peca").value = "0"; d.querySelector('[data-jogo="iniciar"]').click();
const nPartes = B[8].esqueletos[0].partes.length;
const errada = d.querySelector(`[data-jord="${nPartes - 1}"]`); errada.click();
for (let k = 0; k < nPartes; k++) d.querySelector(`[data-jord="${k}"]`).click();
prova("Monte a peça: tocar fora de ordem conta erro, e na ordem certa monta a peça de cima para baixo", d.querySelectorAll("#j-ordem li").length === nPartes && !!d.querySelector("#j-fb .fb.no") && w.eval("J.fila.length") === 2);
// rodada mista: responder certo e errado; o errado volta 3 desafios depois
d.querySelector('[data-jogo="menu"]').click(); d.querySelector('[data-jtipo="peca"]').click(); d.getElementById("j-peca").value = "-1"; d.querySelector('[data-jogo="iniciar"]').click();
const certa = w.eval("J.fila[J.pos].ops.indexOf(J.fila[J.pos].certa)");
d.querySelector(`[data-jop="${certa}"]`).click();
prova("Qual é a peça?: a resposta certa marca acerto, soma pontos e mostra o esqueleto vertical", !!d.querySelector("#j-fb .fb.ok") && w.eval("J.pts") >= 10 && !!d.querySelector("#j-fb ol.vert li .rot"));
d.querySelector('[data-jogo="prox"]').click();
const certa2 = w.eval("J.fila[J.pos].ops.indexOf(J.fila[J.pos].certa)"), antes = w.eval("J.fila.length");
d.querySelector(`[data-jop="${(certa2 + 1) % 4}"]`).click();
prova("errar reinsere o desafio 3 posições adiante", !!d.querySelector("#j-fb .fb.no") && w.eval("J.fila.length") === antes + 1 && w.eval("J.fila[J.pos+4]===J.fila[J.pos]"));
// os desafios de fundamentação, parte e artigo existem e têm 4 opções com a certa entre elas
const tipos = ["fund", "parte", "art", "req", "caso"].map(t => { w.eval(`J.tipo='${t}';J.peca=-1;J.fila=jGerar();J.pos=0`); w.eval("jogoTela()"); return d.querySelectorAll("[data-jop]").length === 4 && w.eval("J.fila[0].ops.includes(J.fila[0].certa)"); });
prova("Fundamentação, O que vai nesta parte? e Complete o artigo geram 4 opções com a correta", tipos.every(Boolean), tipos.join());
const cobertura = w.eval(`(()=>{J.peca=-1;const E=jEsq();const tot=E.reduce((n,e)=>n+e.partes.reduce((m,p)=>m+jTokens(p[1]).length,0),0);J.tipo='art';J.peca=0;const um=jGerar().length;const esp=E[0].partes.reduce((m,p)=>m+jTokens(p[1]).length,0);J.tipo='fund';const f=jGerar().filter(x=>x.k!==undefined).length;J.tipo='mix';J.peca=-1;const mix=jGerar();const c={};mix.forEach(x=>c[x.t]=(c[x.t]||0)+1);return {tot,um,esp,f,mix:mix.length,c,casos:jCasos().length}})()`);
prova("Complete o artigo cobre TODOS os artigos da peça, Fundamentação pergunta cada parte, e a rodada mista prioriza montar, fundamentar, artigo, requisitos e casos", cobertura.um === cobertura.esp && cobertura.esp > 5 && cobertura.f >= 4 && cobertura.mix === 18 && cobertura.c.art === 4 && cobertura.c.ordem === 3 && cobertura.c.fund === 3 && cobertura.c.req === 3 && cobertura.c.caso === 3 && cobertura.casos >= 30, JSON.stringify(cobertura));
w.eval("J.tipo='caso';J.peca=-1;J.fila=jGerar();J.pos=0;jogoTela()");
const cc = w.eval("J.fila[0].ops.indexOf(J.fila[0].certa)"); d.querySelector(`[data-jop="${cc}"]`).click();
prova("Descubra a peça pelo caso: mostra o caso, e a resposta traz o porquê e o esqueleto", /Caso de prova/.test(d.body.textContent) && /Por quê:/.test(d.getElementById("j-fb").textContent) && !!d.querySelector("#j-fb ol.vert"));
w.eval("J.pos=J.fila.length"); w.eval("jogoTela()");
prova("o fim da rodada grava o recorde (entra no backup)", /Fim da rodada/.test(d.body.textContent) && !!JSON.parse(w.localStorage.getItem("revdelba:jogo") || "{}").partidas);

// 02/12/2026 — VERSÃO CORRETA (decorar) e REFAZER AS QUE ERREI
prova("toda assertiva de gabarito ERRADO tem a versão correta (campo v), diferente da original", B.every(b => b.itens.every(it => it.g !== "E" || (it.v && it.v !== it.a))));
w.eval("home()");
d.querySelector('[data-bloco="0"]').click();
const iE = B[0].itens.findIndex((x, k) => x.g === "E" && k > 1);
w.eval(`pos=ordem.indexOf(${iE});telaItem()`);
d.querySelector('[data-ce="C"]').click();
const vcor = d.querySelector(".versao .corrigida");
prova("ao responder uma ERRADA, a assertiva vira a versão correta, com o trecho trocado destacado e a original riscada", !!vcor && vcor.textContent.replace(/\s+/g, " ").trim() === B[0].itens[iE].v.replace(/\s+/g, " ").trim() && !!d.querySelector(".versao mark.corr") && !!d.querySelector(".versao .orig s"));
d.querySelector("[data-home]").click();
const nErr = w.eval("erradasRefs(null).length");
prova("a tela inicial mostra o botão Refazer as que errei, com a contagem", nErr >= 2 && !!d.querySelector('[data-erradas="all"]') && new RegExp("Refazer as " + nErr + " que errei").test(d.body.textContent), String(nErr));
d.querySelector('[data-erradas="all"]').click();
const itR = w.eval("bloco.itens[0]"), k0 = w.eval("bloco.keys[0]");
prova("o modo Refazer abre só as erradas, sem mostrar o gabarito antes", w.eval("bloco.refazer") === true && w.eval("bloco.itens.length") === nErr && !d.querySelector(".com"));
{ const bce = d.querySelector(`[data-ce="${itR.g}"]`); if (bce) bce.click(); }
const salvo2 = JSON.parse(w.localStorage.getItem("revdelba:v1") || "{}");
prova("acertar na refação grava no bloco de origem e tira a assertiva da lista de erradas", salvo2.resp[k0] && salvo2.resp[k0].ok === true && w.eval("erradasRefs(null).length") === nErr - 1);
w.eval("abrir(0)");
prova("dentro de um bloco aparece o botão Só as erradas deste bloco", !!d.querySelector('[data-erradas="0"]') || w.eval("erradasRefs(0).length") === 0);

if (AUTO) { console.log(falhas ? "AUTOTESTE OK: o defeito plantado foi acusado" : "AUTOTESTE FALHOU: o defeito passou"); process.exit(falhas ? 0 : 1); }
console.log(falhas ? `❌ ${falhas} falha(s)` : "✅ revisão Delegado-BA verde"); process.exit(falhas ? 1 : 0);
