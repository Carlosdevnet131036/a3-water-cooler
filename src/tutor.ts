// Tutor local do site: ensina o projeto inteiro em conversa, sem rede e sem IA.
// Cada assunto tem camadas (simples, analogia, números, mais fundo, erro comum, curiosidade);
// o tutor varia a forma de explicar, faz perguntas para o estudante pensar, dá pista antes
// de mostrar a resposta, conduz uma aula guiada pela trilha e lembra o que já foi visto.
// Puro (sem DOM), para poder ser testado em tests/run.mjs.

import { FLUIDS, GEO, solve } from "./model";
import { CHAPTERS, CONCEPTS, GLOSSARY, conceptById } from "./concepts";
import type { Concept, Think } from "./concepts";
import { QUESTIONS } from "./questions";
import type { Question } from "./questions";
import { SCRIPT } from "./roteiro";
import { KEY_NUMBERS } from "./carlos-content";

export { QUESTIONS };
export type { Question };

export interface Live {
  q: number; v: number; vChannel: number; re: number; regime: string;
  rho: number; mu: number; fluid: string; pump: number;
}
export interface Context {
  /** tela do modo apresentação aberta (área do Carlos) */
  screen?: number;
  /** "carlos" restringe o treino às telas 4 a 6 */
  scope?: "carlos" | "all";
  /** conceito aberto no modo Aprender */
  lesson?: string;
  live?: Live;
}
export interface Reply { text: string; chips?: string[] }

// ---------- texto ----------
export const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}.,=\-^/²³ ]+/gu, " ").replace(/\s+/g, " ").trim();
const words = (n: string) => n.split(/[\s.,=/^-]+/).filter(Boolean);
const padded = (n: string) => ` ${words(n).join(" ")} `;
/** a frase aparece com palavras inteiras (evita "e ai" dentro de "e ainda") */
const hasPhrase = (n: string, phrase: string) => padded(n).includes(` ${words(normalize(phrase)).join(" ")} `);

const nf = (d: number) => new Intl.NumberFormat("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
const fmt = (x: number, d = 2) => nf(d).format(x);
/** 2,5 × 10⁻⁵ */
export function sci(x: number, d = 2) {
  if (x === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= -2 && e <= 4) return fmt(x, Math.max(0, d - Math.max(0, e)));
  const sup = String(e).replace(/-/g, "⁻").replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]);
  return `${fmt(x / 10 ** e, d)} × 10${sup}`;
}

// ---------- números escritos de vários jeitos ----------
const SUP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

/**
 * Lê o primeiro número da frase e devolve as leituras possíveis.
 * "4.394" pode ser 4,394 ou 4394 (milhar com ponto): as duas voltam.
 * Aceita 2,5e-5 · 2,5x10^-5 · 2,5 × 10⁻⁵ · 0,000025.
 */
export function parseNumbers(raw: string): number[] {
  const s = raw.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, (c) => SUP[c]).replace(/[×·*]/g, "x").replace(/−/g, "-");
  const m = /(-?\d[\d.,]*)(?:\s*x\s*10\s*\^?\s*(-?\s*\d+)|\s*e\s*(-?\d+))?/i.exec(s);
  if (!m) return [];
  const mant = m[1].replace(/[.,]$/, "");
  const exp = m[2] ?? m[3];
  const pow = exp ? 10 ** Number(exp.replace(/\s/g, "")) : 1;
  const out: number[] = [];
  if (mant.includes(",") && mant.includes(".")) out.push(Number(mant.replace(/\./g, "").replace(",", ".")));
  else if (mant.includes(",")) out.push(Number(mant.replace(/,/g, ".")));
  else if (mant.includes(".")) {
    out.push(Number(mant));
    if (/^-?\d{1,3}(\.\d{3})+$/.test(mant)) out.push(Number(mant.replace(/\./g, "")));
  } else out.push(Number(mant));
  return out.filter(Number.isFinite).map((x) => x * pow);
}

/** Corrige uma resposta: número com tolerância, ou texto por grupos de palavras. */
export function checkAnswer(q: Question | Think, raw: string): "ok" | "partial" | "wrong" {
  if ("kind" in q && q.kind === "num") {
    let candidates = parseNumbers(raw);
    if (q.unit === "mPa·s") candidates = candidates.flatMap((x) => [x, x * 1000]); // aceita Pa·s
    if (q.unit === "%") candidates = candidates.flatMap((x) => [x, x * 100]); // aceita 0,77
    return candidates.some((x) => Math.abs(x - q.answer) <= Math.abs(q.answer) * q.tol) ? "ok" : "wrong";
  }
  const t = q as { groups: string[][]; need: number };
  const n = normalize(raw);
  const hits = t.groups.filter((g) => g.some((k) => n.includes(normalize(k)))).length;
  return hits >= t.need ? "ok" : hits > 0 ? "partial" : "wrong";
}

// ---------- cálculo de Reynolds com os valores da mensagem ----------
interface Vars { V?: number; D?: number; rho?: number; mu?: number; Q?: number }
export function parseVars(raw: string): Vars {
  const s = raw.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, (c) => SUP[c]).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const out: Vars = {};
  const re = /(?:^|[\s,;(])(velocidade|vazao|diametro|viscosidade|densidade|v|d|q|ρ|rho|μ|mu)\s*(?:=|:|de|e)?\s*(-?\d[\d.,]*(?:\s*[x×*]\s*10\s*\^?\s*-?\d+|e-?\d+)?)\s*(mm|cm|m\/s|m³\/s|m3\/s|l\/min|mpa|pa)?/gi;
  const ALIAS: Record<string, string> = { velocidade: "v", vazao: "q", diametro: "d", viscosidade: "mu", densidade: "rho" };
  for (const m of s.matchAll(re)) {
    const key = ALIAS[m[1]] ?? m[1];
    const nums = parseNumbers(m[2]);
    if (!nums.length) continue;
    let x = nums[0];
    const unit = (m[3] ?? "").toLowerCase();
    if (key === "d") {
      if (unit === "mm" || (!unit && x >= 0.5)) x /= 1000;
      else if (unit === "cm") x /= 100;
      out.D = x;
    } else if (key === "q") {
      if (unit === "m³/s" || unit === "m3/s" || (!unit && x < 0.01)) out.Q = x * 60000; // guarda em L/min
      else out.Q = x;
    } else if (key === "v") out.V = x;
    else if (key === "ρ" || key === "rho") out.rho = x;
    else out.mu = unit === "pa" ? x : unit === "mpa" || x > 0.05 ? x / 1000 : x;
  }
  return out;
}

const water = FLUIDS[0];
const ref = solve(1, water, "none");
function reynoldsReply(v: Vars): string {
  const rho = v.rho ?? water.rho, mu = v.mu ?? water.mu, D = v.D ?? GEO.D;
  const A = (Math.PI * D ** 2) / 4;
  const lines: string[] = [];
  let V: number;
  if (v.V !== undefined) V = v.V;
  else if (v.Q !== undefined) {
    const qSI = v.Q / 60000;
    V = qSI / A;
    lines.push(`Q = ${fmt(v.Q)} L/min = ${sci(qSI)} m³/s`, `A = πD²/4 = ${sci(A, 3)} m²`, `V = Q/A = ${fmt(V, 3)} m/s`);
  } else V = ref.v;
  const Re = (rho * V * D) / mu;
  const regime = Re < 2300 ? "laminar" : Re < 4000 ? "transição" : "turbulento";
  const used = [
    `ρ = ${fmt(rho, 0)} kg/m³${v.rho === undefined ? " (água 35 °C)" : ""}`,
    `V = ${fmt(V, 3)} m/s${v.V === undefined && v.Q === undefined ? " (referência)" : ""}`,
    `D = ${fmt(D * 1000, 1)} mm`,
    `μ = ${fmt(mu * 1000, 2)} mPa·s${v.mu === undefined ? " (água 35 °C)" : ""}`,
  ];
  return `**Cálculo de Reynolds**\n${lines.length ? lines.join("\n") + "\n" : ""}${used.join(" · ")}\nRe = ρVD/μ = ${fmt(rho, 0)} × ${fmt(V, 3)} × ${fmt(D, 4)} / ${sci(mu)}\n**Re ≈ ${fmt(Re, 0)} → ${regime}**`;
}

// ---------- frases que variam ----------
const P = {
  open: ["Vamos lá!", "Boa pergunta.", "Pensa comigo:", "Bora entender isso.", "Esse é dos importantes.", "Deixa eu te mostrar.", "Ótimo assunto.", "Olha que legal:"],
  again: ["Vou explicar de outro jeito.", "Olha por outro ângulo:", "Tentando de novo, com outra cara:", "Outra forma de ver a mesma coisa:"],
  example: ["Com os números do nosso water cooler:", "Colocando números:", "No nosso projeto fica assim:", "Vamos para a conta:"],
  deep: ["Indo um pouco mais fundo:", "Agora a versão de banca:", "Para quem quer o detalhe:", "A parte técnica:"],
  mistake: ["Cuidado com esta pegadinha:", "Um erro que aparece muito:", "Atenção, banca adora isso:"],
  curious: ["Curiosidade:", "Sabia dessa?", "Um detalhe legal:"],
  think: ["🤔 Antes de eu continuar, pensa nisso:", "🤔 Me diz uma coisa:", "🤔 Rapidinho, uma pergunta para você:", "🤔 Teste de intuição:"],
  praise: ["Mandou bem!", "Isso mesmo!", "Exato!", "Perfeito.", "Certíssimo!", "É isso aí!"],
  partial: ["Tá no caminho!", "Quase lá, falta um pedaço.", "Metade certa!"],
  retry: ["Ainda não. Tenta de novo com uma pista:", "Hmm, não é bem isso. Uma dica:", "Quase! Pensa nisso e tenta outra vez:"],
  reveal: ["Sem problema, essa confunde muita gente.", "Tudo bem, vamos ver juntos.", "Normal errar essa, é para isso que serve o treino."],
  bridge: ["Isso puxa outro assunto:", "Agora dá para entender o próximo passo:", "Com isso na cabeça, o próximo é:"],
  unknown: ["Não achei isso na minha base.", "Essa eu não sei responder direito.", "Hmm, não reconheci o assunto."],
};

// ---------- números e dicas ----------
const KEY_ALL: [string, string][] = [
  ["Calor da CPU", "250 W"],
  ["ρ e μ da água (35 °C)", "994 kg/m³ · 0,72 mPa·s"],
  ["Vazão (bomba 100 %)", "1,5 L/min = 2,5 × 10⁻⁵ m³/s"],
  ["Mangueira", "D = 10 mm · L = 1,2 m · V ≈ 0,318 m/s"],
  ["Reynolds", "≈ 4.394 (turbulento, perto da transição)"],
  ["Perdas", "234,5 + 251,8 + 1.600 ≈ 2.086 Pa"],
  ["Componentes", "≈ 77 % da perda"],
  ["Bomba", "H ≈ 0,214 m · Pₕ ≈ 0,052 W"],
  ["Aquecimento da água", "ṁ ≈ 0,0249 kg/s · ΔT ≈ 2,4 K"],
  ["Bomba a 70 %", "≈ 1,05 L/min · Re ≈ 3.100 · ≈ 0,018 W · ΔT ≈ 3,4 K"],
  ["Sensores", "S1 vazão · S2/S3 NTC 10 kΩ · S4 2 pulsos/volta"],
  ["PWM", "25 kHz · duty = fração em nível alto"],
  ["Diagnóstico", "Q < 0,5 L/min ou RPM = 0 → alerta, PWM 100 %, carga 35 %"],
];
const TIPS = [
  "Fale para a turma, não para o slide: olhe a tela só para apontar.",
  "Diga primeiro a ideia e depois o número: \"a água fica mais fina quando esquenta: de 1,00 para 0,47 mPa·s\".",
  "Nas fórmulas, diga o que cada letra é na primeira vez: \"rô, a massa específica; mi, a viscosidade\".",
  "Use os componentes vivos: aponte o marcador de Reynolds, clique nos botões de cenário, gire o 3D devagar.",
  "Se travar, volte para a frase-resumo da sua tela e siga dali.",
  "Ensaiem a passagem de bastão: é o momento que mais \"quebra\" uma apresentação em grupo.",
  "Na banca, se não souber, diga o que sabe e onde o modelo tem limite: \"o dado é hipotético, mas a tendência é…\".",
  "Treine em voz alta com o cronômetro: falar sempre leva mais tempo do que ler.",
];

const SCREENS_CARLOS = [4, 5, 6];
const LAYERS = ["base", "example", "deep", "mistake", "curious"] as const;
type Layer = (typeof LAYERS)[number] | "alt";

type Pending =
  | { type: "quiz"; q: Question; tries: number; guided: boolean }
  | { type: "think"; c: Concept; t: Think; tries: number; guided: boolean };

const HELP = "Eu sou o tutor do water cooler e ensino o projeto inteiro. Dá para:\n• **aprender do zero**: \"me ensine do começo\" (aula guiada, eu explico e te pergunto)\n• **perguntar qualquer coisa**: \"o que é Reynolds?\", \"por que a água e não o ar?\"\n• pedir **outro jeito**, **com números**, **mais fundo**, **erro comum** sobre o mesmo assunto\n• **treinar**: \"me teste\", \"me teste de bomba\", \"me teste da tela 13\", \"revisar o que errei\"\n• **calcular**: \"Re com Q = 1 L/min\", \"converta 2 L/min\"\n• ver a **bancada ao vivo**, a **fala da tela N**, os **números-chave**, **dicas** e os **assuntos**\n• guardar **anotações**: \"/nota texto\" e \"/notas\"";

export class Tutor {
  private pending: Pending | null = null;
  private current: Concept | null = null;
  private layerIdx = new Map<string, number>();
  private shownLayers = new Map<string, Set<string>>();
  private seen = new Set<string>();
  private thought = new Set<string>();
  private asked = new Set<Question>();
  private missed: string[] = [];
  private last = new Map<string, number>();
  private guided: { active: boolean; idx: number; stage: "explained" | "asked" | "done" } = { active: false, idx: 0, stage: "done" };
  private tip = 0;
  score = { ok: 0, total: 0 };

  constructor(private rng: () => number = Math.random) {}

  /** escolhe uma frase sem repetir a última do mesmo grupo */
  private pick(key: keyof typeof P): string {
    const arr = P[key];
    let i = Math.floor(this.rng() * arr.length);
    if (arr.length > 1 && i === this.last.get(key)) i = (i + 1) % arr.length;
    this.last.set(key, i);
    return arr[i];
  }

  get waiting() { return this.pending !== null; }
  get studied() { return [...this.seen]; }

  greet(c: Context): Reply {
    if (c.scope === "carlos" && c.screen) {
      const s = SCRIPT[c.screen - 1];
      return { text: `Oi, Carlos! Estamos na **tela ${c.screen}: ${s.title}**.\nPosso te ensinar os conceitos dessa parte, te testar como a banca ou explicar de outros jeitos. Por onde começamos?`, chips: ["Me ensine esta tela", "Me teste", "Minha fala", "Números-chave"] };
    }
    if (c.lesson) {
      const k = conceptById(c.lesson);
      if (k) return { text: `Oi! Vi que você está estudando **${k.title}**. Quer que eu explique de outro jeito, mostre com números ou te faça umas perguntas sobre isso?`, chips: ["Me ensine isso", "Com números", "Me teste disso", "Ajuda"] };
    }
    return { text: "Oi! Eu sou o tutor do water cooler. Posso te ensinar o assunto do zero, em passos curtos, ou responder o que você quiser.\nPor onde a gente começa?", chips: ["Me ensine do começo", "O que é Reynolds?", "Por que água e não ar?", "Me teste"] };
  }

  reply(raw: string, c: Context): Reply {
    const n = normalize(raw);
    const w = words(n);
    const has = (...k: string[]) => k.some((x) => (x.includes(" ") ? hasPhrase(n, x) : w.some((t) => t === x || (x.endsWith("*") && t.startsWith(x.slice(0, -1))))));
    if (!n) return { text: "Escreva uma pergunta ou toque numa sugestão.", chips: ["Me ensine do começo", "Me teste", "Ajuda"] };

    // ----- resposta a uma pergunta em aberto -----
    if (this.pending) {
      if (has("parar", "sair", "chega", "cancelar", "parar aula")) return this.stop();
      if (has("pular", "outra", "proxima pergunta")) {
        const ans = this.answerOf(this.pending);
        const g = this.pending.guided; this.pending = null;
        if (g) return this.guidedNext(c, `Pulei. A resposta era: ${ans}\n\n`);
        return this.quiz(c, undefined, `Pulei. A resposta era: ${ans}\n\n`);
      }
      // pedido novo no meio de uma pergunta: deixa a pergunta de lado sem contar como erro
      if (has("o que e", "o que sao", "como funciona", "me teste", "me ensine", "me ensina", "com numeros", "outro jeito", "mais fundo", "assuntos", "fala da tela", "numeros chave", "por que", "qual a diferenca")) {
        const g = this.pending.guided;
        this.pending = null;
        if (g) this.guided.stage = "explained";
        return this.reply(raw, c);
      }
      if (has("dica", "pista", "ajuda")) return { text: `💡 ${this.hintOf(this.pending)}`, chips: ["Mostrar resposta", "Pular"] };
      if (has("nao sei", "resposta", "mostrar resposta", "desisto", "nao faco ideia", "nao entendi", "explica", "explique")) return this.reveal(c, has("nao entendi", "explica", "explique"));
      return this.grade(raw);
    }

    // ----- conversa -----
    if (has("ajuda", "help", "comandos", "o que voce faz", "o que voce sabe", "como funciona voce")) return { text: HELP, chips: ["Me ensine do começo", "Assuntos", "Me teste"] };
    if (has("oi", "ola", "bom dia", "boa tarde", "boa noite", "e ai", "opa", "salve")) return this.greet(c);
    if (has("obrigado", "valeu", "obrigada", "brigado", "vlw")) return { text: this.pickOf(["Tamo junto! Quer seguir para o próximo assunto?", "De nada! Bora mais uma rodada?", "Imagina! Quer revisar alguma coisa?"]), chips: ["Próximo assunto", "Me teste", "Revisar o que errei"] };
    if (has("assuntos", "temas", "topicos", "o que posso aprender", "menu", "trilha", "conteudo", "conteudos", "sumario")) return this.topics();
    if (has("progresso", "o que ja estudei", "o que eu ja vi", "placar", "pontuacao", "acertos")) return this.progress();

    // ----- aula guiada -----
    if (has("parar aula", "sair da aula", "encerrar aula", "parar", "chega por hoje")) return this.stop();
    if (!has("voltar") && has("me ensine", "me ensina", "aula", "do zero", "do comeco", "desde o comeco", "comecar", "começar", "aprender", "quero aprender", "ensina", "ensine")) {
      const target = this.match(n, w, c);
      const screen = /tela\s*(\d{1,2})/.exec(n);
      let start: Concept | undefined = target ?? undefined;
      if (!start && has("esta tela", "essa tela") && c.screen) start = CONCEPTS.find((k) => k.screens.includes(c.screen!));
      if (!start && screen) start = CONCEPTS.find((k) => k.screens.includes(+screen[1]));
      if (!start && has("isso", "disso", "esse assunto") && (this.current || c.lesson)) start = this.current ?? conceptById(c.lesson!);
      if (!start && !has("do zero", "do comeco", "desde o comeco") && c.lesson) start = conceptById(c.lesson);
      if (!start && c.scope === "carlos") start = CONCEPTS.find((k) => k.screens.some((s) => SCREENS_CARLOS.includes(s)));
      return this.startGuided(start ?? CONCEPTS[0], c);
    }
    if (this.guided.active && !has("nao", "confuso", "outro jeito") && has("voltar a aula", "voltar", "continuar", "continua", "continue", "seguir", "segue", "proximo", "entendi", "sim", "ok", "beleza", "claro", "pode", "bora", "vamos", "entendido", "manda")) {
      if (this.guided.stage === "explained") return this.guidedAsk(c);
      return this.guidedNext(c, "");
    }

    // ----- treino -----
    if (has("revisar o que errei", "o que errei", "meus erros", "revisar erros", "revisar")) return this.review(c);
    if (has("me teste", "teste", "testa", "quiz", "treinar", "treino", "sabatina", "me pergunte", "pergunte", "me faca uma pergunta", "faz uma pergunta", "proxima pergunta", "perguntas de banca", "como a banca")) {
      const screen = /tela\s*(\d{1,2})/.exec(n);
      const here = this.current ?? (c.lesson ? conceptById(c.lesson) : undefined);
      if (has("disso", "isso", "desse", "deste", "sobre isso") && here) return this.quiz(c, [here.id]);
      if (screen) return this.quiz(c, CONCEPTS.filter((k) => k.screens.includes(+screen[1])).map((k) => k.id));
      const quizWords = new Set(["me", "teste", "testa", "quiz", "pergunta", "perguntas", "treinar", "treino", "banca", "de", "da", "do", "sobre", "pergunte"]);
      const topic = this.match(w.filter((x) => !quizWords.has(x)).join(" "), w.filter((x) => !quizWords.has(x)), c, false);
      if (topic) return this.quiz(c, CONCEPTS.filter((k) => k.chapter === topic.chapter).map((k) => k.id), "", topic.id);
      return this.quiz(c);
    }

    // ----- contas -----
    if (has("convert*", "converta", "converter", "transformar", "transforme") && /l\/?min|litro/.test(n)) {
      const q = parseNumbers(raw)[0];
      if (q !== undefined) return { text: `${fmt(q)} L/min = ${fmt(q)} / 1.000 / 60 = **${sci(q / 60000)} m³/s**` };
    }
    const vars = parseVars(raw);
    const nVars = Object.keys(vars).length;
    if (nVars && (has("reynolds", "re", "calcul*", "calcule", "e se", "se") || nVars >= 2)) {
      this.current = conceptById("reynolds")!;
      return { text: reynoldsReply(vars), chips: ["O que é Reynolds?", "Me teste disso"] };
    }

    // ----- camadas sobre o assunto atual (ou sobre o assunto citado na frase) -----
    const cur = this.match(n, w, c, false) ?? this.current ?? (c.lesson ? conceptById(c.lesson) ?? null : null);
    if (cur) {
      if (has("outro jeito", "nao entendi", "explica melhor", "explique melhor", "simplifica", "mais simples", "de novo", "repete", "como assim", "nao ficou claro", "confuso")) return this.explain(cur, c, "alt");
      if (has("com numeros", "exemplo", "exemplos", "na pratica", "no projeto", "conta", "calculo")) return this.explain(cur, c, "example");
      if (has("mais fundo", "aprofunda", "detalhe", "detalhes", "tecnico", "formula", "formal", "versao de banca")) return this.explain(cur, c, "deep");
      if (has("erro comum", "pegadinha", "cuidado", "armadilha")) return this.explain(cur, c, "mistake");
      if (has("curiosidade", "curioso", "algo legal")) return this.explain(cur, c, "curious");
      if (has("onde vejo", "onde ver", "no site", "mostrar no site")) return { text: `Para ver **${cur.title}** funcionando:\n${cur.see.map((s) => `• ${s.label}`).join("\n")}`, chips: ["Me teste disso", "Próximo assunto"] };
    }
    if (has("proximo assunto", "proximo tema", "seguir", "proximo")) {
      const next = cur ? CONCEPTS[CONCEPTS.indexOf(cur) + 1] : CONCEPTS[0];
      return next ? this.explain(next, c, "base", `${this.pick("bridge")}\n`) : { text: "Você chegou ao fim da trilha! 🎉 Quer um treino geral?", chips: ["Me teste", "Revisar o que errei"] };
    }

    // ----- bancada ao vivo -----
    if (c.live && has("agora", "ao vivo", "bancada", "atual", "simulador")) {
      const l = c.live;
      return { text: `**Bancada agora** (${l.fluid}, bomba ${fmt(l.pump, 0)} %):\n• Q = ${fmt(l.q)} L/min\n• V = ${fmt(l.v, 3)} m/s na mangueira · ${fmt(l.vChannel, 3)} m/s nos microcanais\n• ρ = ${fmt(l.rho, 0)} kg/m³ · μ = ${fmt(l.mu * 1000, 2)} mPa·s\n• **Re ≈ ${fmt(l.re, 0)} → ${l.regime}**`, chips: ["Calcular Re com Q = 1 L/min", "O que é Reynolds?"] };
    }

    // ----- roteiro, telas, números, dicas -----
    const telaN = /tela\s*(\d{1,2})/.exec(n);
    if (has("fala", "roteiro", "o que eu falo", "o que falar", "script", "narracao")) {
      const sn = telaN ? +telaN[1] : c.screen;
      const s = sn ? SCRIPT[sn - 1] : undefined;
      if (!s) return { text: "De qual tela? Diga, por exemplo, \"fala da tela 7\". São 15 telas.", chips: ["Fala da tela 1", "Fala da tela 7", "Fala da tela 13"] };
      return { text: `**Fala da tela ${s.screen}: ${s.title}** (roteiro narrado do grupo)\n${s.text}`, chips: [`Me ensine a tela ${s.screen}`, `Me teste da tela ${s.screen}`] };
    }
    if (telaN || has("resumo", "resuma", "esta tela", "essa tela", "tela atual")) {
      const sn = telaN ? +telaN[1] : c.screen;
      if (sn && sn >= 1 && sn <= 15) {
        const ks = CONCEPTS.filter((k) => k.screens.includes(sn));
        return { text: `**Tela ${sn}: ${SCRIPT[sn - 1].title}**\n${ks.length ? ks.map((k) => `• **${k.title}**: ${k.oneLiner}`).join("\n") : "Tela de abertura ou encerramento."}`, chips: [`Me ensine a tela ${sn}`, `Me teste da tela ${sn}`, `Fala da tela ${sn}`] };
      }
    }
    if (has("numeros chave", "numeros", "valores", "decorar", "cola")) {
      const list = c.scope === "carlos" ? KEY_NUMBERS : KEY_ALL;
      return { text: `**Números para saber de cor**\n${list.map(([k, v]) => `• ${k}: ${v}`).join("\n")}`, chips: ["Me teste", "Me ensine do começo"] };
    }
    if (has("dica", "dicas", "nervoso", "nervosa", "ansioso", "ansiosa", "postura", "como falar", "como apresentar", "apresentacao")) {
      return { text: `💡 ${TIPS[this.tip++ % TIPS.length]}`, chips: ["Outra dica", "Me teste"] };
    }

    // ----- assunto -----
    const k = this.match(n, w, c);
    if (k) {
      const again = this.seen.has(k.id) && this.current === k;
      return this.explain(k, c, again ? "alt" : "base");
    }
    const term = GLOSSARY.find((t) => [t.term.replace(/\s*\(.*\)$/, ""), ...(t.aliases ?? [])].some((a) => hasPhrase(n, a)));
    if (term) {
      const kc = term.concept ? conceptById(term.concept) : undefined;
      if (kc) this.current = kc;
      return { text: `📖 **${term.term}**: ${term.def}${kc ? `\n\nIsso faz parte de **${kc.title}**. Quer que eu explique o assunto todo?` : ""}`, chips: kc ? ["Me ensine isso", "Com números", "Me teste disso"] : ["Assuntos", "Me teste"] };
    }
    return {
      text: `${this.pick("unknown")} Sou um tutor local (sem IA): conheço o projeto do water cooler, do calor no chip até as falhas.\nTente com outras palavras, ou escolha um assunto.`,
      chips: ["Assuntos", "Me ensine do começo", "O que é perda de carga?", "Ajuda"],
    };
  }

  // ---------- reconhecer o assunto ----------
  private match(n: string, w: string[], c: Context, bonus = true): Concept | null {
    let best: Concept | null = null, bestScore = 0;
    for (const k of CONCEPTS) {
      let s = 0;
      for (const key of k.keys) {
        const nk = normalize(key);
        const phrase = words(nk).length > 1;
        if (phrase ? hasPhrase(n, nk) : w.includes(nk)) s += phrase ? 3 : 2;
        else if (!phrase && nk.length >= 5 && w.some((t) => t.length >= 5 && t.startsWith(nk.slice(0, 5)))) s += 1;
      }
      if (s && bonus) {
        if (c.lesson === k.id) s += 0.7;
        if (c.screen && k.screens.includes(c.screen)) s += 0.5;
        if (this.current === k) s += 0.3;
      }
      if (s > bestScore) { bestScore = s; best = k; }
    }
    return bestScore >= 2 ? best : null;
  }

  // ---------- explicar em camadas ----------
  private explain(k: Concept, c: Context, layer: Layer, prefix = ""): Reply {
    const first = !this.seen.has(k.id);
    this.seen.add(k.id);
    this.current = k;
    let text = "";
    let chips = ["Outro jeito", "Com números", "Mais fundo", "Me teste disso"];
    if (layer !== "alt") {
      const shown = this.shownLayers.get(k.id) ?? new Set<string>();
      shown.add(layer);
      this.shownLayers.set(k.id, shown);
    }
    if (layer === "base") {
      text = `${prefix}${prefix ? "" : `${first ? this.pick("open") : this.pick("again")}\n`}**${k.title}**: ${k.oneLiner}\n\n${k.simple}\n\n💭 ${/^pense\b/i.test(k.analogy) ? "" : "**Pense assim:** "}${k.analogy}`;
    } else if (layer === "alt") {
      // escolhe uma camada que ainda não apareceu para este assunto
      const shown = this.shownLayers.get(k.id) ?? new Set<string>();
      const order = (["example", "mistake", "deep", "curious"] as Layer[]).filter((l) => (l !== "mistake" || k.mistake) && (l !== "curious" || k.curious));
      const n = this.layerIdx.get(k.id) ?? 0;
      this.layerIdx.set(k.id, n + 1);
      const pickLayer = order.find((l) => !shown.has(l)) ?? order[n % order.length];
      return this.explain(k, c, pickLayer); // cada camada já abre com uma frase própria e variada
    } else if (layer === "example") {
      text = `${prefix}${this.pick("example")}\n${k.example}`;
      chips = ["Mais fundo", "Outro jeito", "Me teste disso", "Próximo assunto"];
    } else if (layer === "deep") {
      text = `${prefix}${this.pick("deep")}\n${k.deep}`;
      chips = ["Com números", k.mistake ? "Erro comum" : "Outro jeito", "Me teste disso", "Próximo assunto"];
    } else if (layer === "mistake") {
      text = `${prefix}⚠️ ${this.pick("mistake")}\n${k.mistake ?? k.deep}`;
      chips = ["Me teste disso", "Mais fundo", "Próximo assunto"];
    } else if (layer === "curious") {
      text = `${prefix}✨ ${this.pick("curious")}\n${k.curious ?? k.example}`;
      chips = ["Me teste disso", "Próximo assunto"];
    }
    // às vezes, depois da primeira explicação, uma pergunta para pensar
    if (layer === "base" && k.think && !this.thought.has(k.id) && !this.guided.active && this.rng() < 0.55) {
      this.thought.add(k.id);
      this.pending = { type: "think", c: k, t: k.think, tries: 0, guided: false };
      return { text: `${text}\n\n${this.pick("think")}\n**${k.think.q}**`, chips: ["Não sei", "Dica", "Pular"] };
    }
    if (this.guided.active) {
      if (CONCEPTS[this.guided.idx] === k) {
        this.guided.stage = "explained";
        if (layer === "base") return { text: `${text}\n\nFicou claro? Quando quiser, eu te faço uma pergunta para conferir.`, chips: ["Entendi, continua", "Outro jeito", "Com números", "Parar aula"] };
        return { text, chips: ["Entendi, continua", ...chips.filter((x) => x !== "Me teste disso").slice(0, 2), "Parar aula"] };
      }
      // pergunta paralela durante a aula: responde e oferece a volta
      return { text: `${text}\n\n(Estamos na aula de **${CONCEPTS[this.guided.idx].title}**: quando quiser, é só voltar.)`, chips: ["Voltar à aula", ...chips.slice(0, 3)] };
    }
    return { text, chips };
  }

  // ---------- aula guiada ----------
  private startGuided(k: Concept, c: Context): Reply {
    this.guided = { active: true, idx: CONCEPTS.indexOf(k), stage: "explained" };
    const chapter = CHAPTERS[k.chapter - 1];
    const intro = `📚 **Aula guiada**, começando por **${k.title}** (capítulo ${k.chapter}: ${chapter}).\nEu explico, você me diz se entendeu, eu pergunto e a gente segue. Diga **parar aula** quando quiser.\n\n`;
    return this.explain(k, c, "base", intro);
  }
  private guidedAsk(c: Context): Reply {
    const k = CONCEPTS[this.guided.idx];
    this.guided.stage = "asked";
    if (k.think && !this.thought.has(k.id)) {
      this.thought.add(k.id);
      this.pending = { type: "think", c: k, t: k.think, tries: 0, guided: true };
      return { text: `${this.pick("think")}\n**${k.think.q}**`, chips: ["Dica", "Não sei"] };
    }
    const qs = QUESTIONS.filter((q) => q.concept === k.id);
    const fresh = qs.filter((q) => !this.asked.has(q));
    const q = (fresh.length ? fresh : qs)[Math.floor(this.rng() * (fresh.length || qs.length))];
    if (!q) return this.guidedNext(c, "");
    this.asked.add(q);
    this.pending = { type: "quiz", q, tries: 0, guided: true };
    return { text: `❓ ${q.q}${unitHint(q)}`, chips: ["Dica", "Não sei"] };
  }
  private guidedNext(c: Context, prefix: string): Reply {
    const next = CONCEPTS[this.guided.idx + 1];
    if (!next) {
      this.guided.active = false;
      return { text: `${prefix}🎉 Você terminou a trilha inteira! Placar da aula: **${this.score.ok} de ${this.score.total}**.\nQuer revisar o que errou ou fazer um treino geral?`, chips: ["Revisar o que errei", "Me teste"] };
    }
    this.guided.idx++;
    const chapterChange = next.chapter !== CONCEPTS[this.guided.idx - 1].chapter;
    const head = chapterChange ? `📘 **Capítulo ${next.chapter}: ${CHAPTERS[next.chapter - 1]}**\n` : "";
    return this.explain(next, c, "base", `${prefix}${head}${this.pick("bridge")}\n`);
  }
  private stop(): Reply {
    const was = this.guided.active || this.pending;
    this.pending = null;
    this.guided.active = false;
    return { text: was ? `Combinado, paramos aqui. Placar: **${this.score.ok} de ${this.score.total}**. Quando quiser, é só pedir para continuar.` : "Tudo bem! Estou por aqui.", chips: ["Me ensine do começo", "Me teste", "Revisar o que errei"] };
  }

  // ---------- treino ----------
  private quiz(c: Context, only?: string[], prefix = "", focus?: string): Reply {
    let pool = QUESTIONS.filter((q) => !only || only.includes(q.concept));
    if (!only && c.scope === "carlos") pool = pool.filter((q) => conceptById(q.concept)!.screens.some((s) => SCREENS_CARLOS.includes(s)));
    if (!pool.length) pool = QUESTIONS;
    let fresh = pool.filter((q) => !this.asked.has(q));
    if (!fresh.length) { pool.forEach((q) => this.asked.delete(q)); fresh = pool; }
    // prefere o assunto em foco, o da lição aberta ou o que foi errado
    const prefer = focus ?? c.lesson ?? this.current?.id;
    const here = fresh.filter((q) => q.concept === prefer || this.missed.includes(q.concept));
    const from = here.length && this.rng() < 0.6 ? here : fresh;
    const q = from[Math.floor(this.rng() * from.length)];
    this.asked.add(q);
    this.pending = { type: "quiz", q, tries: 0, guided: false };
    const k = conceptById(q.concept)!;
    return { text: `${prefix}❓ **${k.title}** · ${q.q}${unitHint(q)}`, chips: ["Dica", "Mostrar resposta", "Pular", "Parar"] };
  }

  private grade(raw: string): Reply {
    const p = this.pending!;
    const r = p.type === "quiz" ? checkAnswer(p.q, raw) : checkAnswer(p.t, raw);
    const k = p.type === "quiz" ? conceptById(p.q.concept)! : p.c;
    if (r !== "ok" && p.tries === 0) {
      p.tries++;
      return { text: `${r === "partial" ? this.pick("partial") : this.pick("retry")}\n💡 ${this.hintOf(p)}`, chips: ["Mostrar resposta", "Pular"] };
    }
    this.pending = null;
    if (p.type === "quiz") {
      this.score.total++;
      if (r === "ok") { this.score.ok++; this.missed = this.missed.filter((m) => m !== k.id); }
      else if (!this.missed.includes(k.id)) this.missed.push(k.id);
    }
    const why = p.type === "quiz" ? p.q.why : "";
    const body = r === "ok"
      ? `✅ ${this.pick("praise")} ${p.type === "quiz" ? why : p.t.model}`
      : `${r === "partial" ? "🟡" : "❌"} ${this.pick("reveal")}\nResposta: ${this.answerOf(p)}${why ? `\n${why}` : ""}`;
    const score = p.type === "quiz" ? `\nPlacar: ${this.score.ok}/${this.score.total}` : "";
    if (p.guided) return this.guidedNextPrompt(`${body}${score}`);
    if (p.type === "think") return { text: `${body}\n\nQuer ir além nesse assunto?`, chips: ["Com números", "Mais fundo", "Me teste disso", "Próximo assunto"] };
    return { text: `${body}${score}`, chips: r === "ok" ? ["Próxima pergunta", "Parar"] : ["Me ensine isso", "Próxima pergunta", "Parar"] };
  }
  private guidedNextPrompt(body: string): Reply {
    this.guided.stage = "done";
    const next = CONCEPTS[this.guided.idx + 1];
    return { text: `${body}\n\n${next ? `Próximo assunto: **${next.title}**. Bora?` : "Esse era o último assunto da trilha!"}`, chips: next ? ["Continuar", "Outro jeito", "Parar aula"] : ["Continuar"] };
  }
  private reveal(c: Context, explain: boolean): Reply {
    const p = this.pending!;
    this.pending = null;
    const k = p.type === "quiz" ? conceptById(p.q.concept)! : p.c;
    if (p.type === "quiz") {
      this.score.total++;
      if (!this.missed.includes(k.id)) this.missed.push(k.id);
    }
    const base = `${this.pick("reveal")}\nResposta: ${this.answerOf(p)}${p.type === "quiz" ? `\n${p.q.why}` : ""}`;
    if (explain) { const e = this.explain(k, c, "alt"); return { text: `${base}\n\n${e.text}`, chips: e.chips }; }
    if (p.guided) return this.guidedNextPrompt(base);
    return { text: base, chips: ["Me ensine isso", "Próxima pergunta", "Parar"] };
  }
  private review(c: Context): Reply {
    if (!this.missed.length) return { text: "Você ainda não errou nada nesta conversa! 👏 Quer um treino para achar os pontos fracos?", chips: ["Me teste", "Me ensine do começo"] };
    const id = this.missed[0];
    const k = conceptById(id)!;
    return this.explain(k, c, this.seen.has(id) ? "alt" : "base", `Vamos revisar **${k.title}**, que ficou pendente. `);
  }

  // ---------- listas ----------
  private topics(): Reply {
    const text = CHAPTERS.map((ch, i) => `**${i + 1}. ${ch}**\n${CONCEPTS.filter((k) => k.chapter === i + 1).map((k) => `${this.seen.has(k.id) ? "✔" : "•"} ${k.title}`).join("\n")}`).join("\n\n");
    return { text: `${text}\n\nPeça \"me ensine\" + o assunto, ou \"me ensine do começo\".`, chips: ["Me ensine do começo", "Me teste"] };
  }
  private progress(): Reply {
    const pct = Math.round((this.seen.size / CONCEPTS.length) * 100);
    const missed = this.missed.map((id) => conceptById(id)!.title);
    return { text: `📈 Nesta conversa você viu **${this.seen.size} de ${CONCEPTS.length}** assuntos (${pct} %).\nPlacar do treino: **${this.score.ok} de ${this.score.total}**.${missed.length ? `\nPara revisar: ${missed.join(", ")}.` : ""}`, chips: missed.length ? ["Revisar o que errei", "Me teste"] : ["Me teste", "Assuntos"] };
  }

  // ---------- ajudas ----------
  private pickOf(arr: string[]) { return arr[Math.floor(this.rng() * arr.length)]; }
  private answerOf(p: Pending) {
    if (p.type === "think") return p.t.model;
    const q = p.q;
    if (q.kind === "text") return q.model;
    const v = Math.abs(q.answer) < 0.01 ? sci(q.answer) : q.answer >= 1000 ? fmt(q.answer, 0) : fmt(q.answer, q.answer < 1 ? 3 : q.answer < 10 ? 2 : 1);
    return `**${v}${q.unit ? " " + q.unit : ""}**`;
  }
  private hintOf(p: Pending) {
    if (p.type === "think") return `pense em: ${p.c.oneLiner}`;
    const q = p.q;
    if (q.hint) return q.hint;
    if (q.kind === "text") return `lembre: ${conceptById(q.concept)!.oneLiner}`;
    const e = Math.floor(Math.log10(Math.abs(q.answer)));
    return `o resultado tem ordem de grandeza de ${sci(10 ** e, 0)}${q.unit ? " " + q.unit : ""}. Lembre: ${conceptById(q.concept)!.oneLiner}`;
  }
}

function unitHint(q: Question) {
  return q.kind === "num" && q.unit ? `\n(responda com o número, em ${q.unit})` : q.kind === "num" ? "\n(responda com o número)" : "";
}
