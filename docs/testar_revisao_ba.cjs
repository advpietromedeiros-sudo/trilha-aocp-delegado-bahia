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
prova("os blocos têm 50, 50, 50, 50, 100, 50, 110, 54, 58, 53 e 33 assertivas", JSON.stringify(tamanhos) === JSON.stringify([50, 50, 50, 50, 100, 50, 110, 54, 58, 53, 33]), tamanhos.join(","));
const total = B.reduce((n, b) => n + b.itens.length, 0);
prova("o total é de 658 assertivas", total === 658, String(total));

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
prova("o backup volta inteiro: respostas, filas e grifos", voltou && Object.keys(depois.resp || {}).length === qtd && qtd >= 3 && !!(depois.filas || {}).b10 && w.localStorage.getItem("grifos:v1:/teste") === "[1]", `${qtd} → ${Object.keys(depois.resp || {}).length}`);
prova("importar um código inválido é recusado sem apagar nada", w.importarTexto("{\"app\":\"outro\"}") === false && !!w.localStorage.getItem("revdelba:v1"));

if (AUTO) { console.log(falhas ? "AUTOTESTE OK: o defeito plantado foi acusado" : "AUTOTESTE FALHOU: o defeito passou"); process.exit(falhas ? 0 : 1); }
console.log(falhas ? `❌ ${falhas} falha(s)` : "✅ revisão Delegado-BA verde"); process.exit(falhas ? 1 : 0);
