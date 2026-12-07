// Tutor local da área do Carlos: responde por palavras-chave, faz perguntas de banca,
// corrige respostas numéricas e calcula Reynolds. Sem rede e sem IA: tudo é regra.
// Puro (sem DOM), para poder ser testado em tests/run.mjs.

import { FLUIDS, GEO, solve } from "./model";
import { CARLOS_SLIDES, KEY_NUMBERS, speechTarget } from "./carlos-content";
import type { CarlosScreen } from "./carlos-content";

export interface Live {
  q: number; v: number; vChannel: number; re: number; regime: string;
  rho: number; mu: number; fluid: string; pump: number;
}
export interface Context { screen: CarlosScreen; live?: Live }
export interface Reply { text: string; chips?: string[] }

// ---------- texto ----------
export const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}.,=\-^/ ]+/gu, " ").replace(/\s+/g, " ").trim();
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

// ---------- base de conhecimento ----------
interface Entry { keys: string[]; answer: string | ((c: Context) => string); chips?: string[]; screen?: CarlosScreen }

const water = FLUIDS[0], glycol = FLUIDS[1];
const ref = solve(1, water, "none");
const refGlycol = solve(1, glycol, "none");
const ref70 = solve(0.7, water, "none");
const DH = (4 * 0.5e-3 * 2e-3) / (2 * (0.5e-3 + 2e-3));
const reChannel = (h: { vChannel: number }, f = water) => (f.rho * h.vChannel * DH) / f.mu;

const KB: Entry[] = [
  {
    screen: 4,
    keys: ["massa especifica", "densidade", "rho", "ρ", "kg/m3", "994"],
    answer: "**Massa específica (ρ)** é a massa por unidade de volume: ρ = m/V, em kg/m³.\nÁgua a 35 °C: **ρ ≈ 994 kg/m³** (a 4 °C seria 1.000; ela diminui um pouco quando esquenta).\nNo trabalho, ρ entra no Reynolds (ρVD/μ) e na pressão dinâmica ρV²/2 das perdas de carga.\n\n**Como falar:** \"quanto de massa cabe em um metro cúbico de água\".",
    chips: ["O que é viscosidade?", "Me teste"],
  },
  {
    screen: 4,
    keys: ["viscosidade", "dinamica", "mu", "μ", "atrito interno", "pa s", "pascal segundo", "0,72"],
    answer: "**Viscosidade dinâmica (μ)** mede o atrito interno entre camadas do fluido que deslizam umas sobre as outras (resistência ao cisalhamento). Unidade: Pa·s.\nÁgua a 35 °C: **μ ≈ 0,72 mPa·s = 0,72 × 10⁻³ Pa·s**.\nμ maior → Re menor e perda de carga maior → a bomba entrega menos vazão.",
    chips: ["Por que μ cai com a temperatura?", "Viscosidade cinemática"],
  },
  {
    screen: 4,
    keys: ["temperatura", "esquenta", "quente", "aquece", "cai", "diminui", "grafico"],
    answer: "Em **líquidos**, μ cai quando a temperatura sobe: com mais agitação térmica as moléculas vencem mais fácil as forças de coesão entre elas, e as camadas deslizam com menos resistência.\nÁgua: **1,00 mPa·s a 20 °C → 0,47 mPa·s a 60 °C** (Çengel e Cimbala, 2015).\nEm **gases** é o contrário: μ sobe com a temperatura, porque ali a viscosidade vem da troca de quantidade de movimento entre moléculas. Boa pergunta de banca!",
    chips: ["E no circuito, μ muda muito?", "Me teste"],
  },
  {
    screen: 4,
    keys: ["circuito muda", "muda muito", "operacao", "2,4", "delta t"],
    answer: "Pouco. Entre a entrada e a saída dos blocos a água varia só **cerca de 2,4 K** (250 W a 1,5 L/min), então μ quase não muda durante a operação.\nO efeito grande aparece ao **trocar o fluido**: com 30 % de propilenoglicol μ vai de 0,72 para 1,6 mPa·s (mais que o dobro).",
    chips: ["E com glicol?"],
  },
  {
    screen: 4,
    keys: ["viscosidade cinematica", "cinematica", "nu", "ν", "m2/s", "stokes"],
    answer: () => `**Viscosidade cinemática** é ν = μ/ρ, em m²/s. Para a água a 35 °C:\nν = 0,72 × 10⁻³ / 994 ≈ **${sci(water.mu / water.rho)} m²/s**.\nCom ela o Reynolds fica Re = VD/ν. Dinâmica (μ) = \"quanto o fluido resiste\"; cinemática (ν) = essa resistência dividida pela inércia (ρ).`,
  },
  {
    keys: ["unidade", "poise", "centipoise", "cp", "mpa"],
    answer: "Unidades de viscosidade dinâmica:\n• SI: **Pa·s** (= N·s/m² = kg/(m·s))\n• 1 mPa·s = 10⁻³ Pa·s = **1 cP** (centipoise)\n• 1 P (poise) = 0,1 Pa·s\nA água a 20 °C tem quase exatamente 1 mPa·s = 1 cP, um bom número de referência.",
  },
  {
    keys: ["glicol", "propilenoglicol", "anticongelante", "troca o fluido", "outro fluido"],
    answer: () => `Com **água + 30 % propilenoglicol** (ρ = 1.025 kg/m³, μ = 1,6 mPa·s), o modelo dá, com a bomba a 100 %:\n• vazão ${fmt(refGlycol.q)} L/min (água: ${fmt(ref.q)})\n• V = ${fmt(refGlycol.v, 3)} m/s\n• **Re ≈ ${fmt(refGlycol.re, 0)}** → ${refGlycol.regime} (água: ${fmt(ref.re, 0)})\nA viscosidade mais que dobra, o Re cai bastante e a perda sobe. Dá para mostrar isso ao vivo trocando o fluido na bancada (modo Estudo).`,
  },
  {
    screen: 5,
    keys: ["vazao", "q = v", "q=va", "v a", "litro", "l/min", "volumetrica"],
    answer: () => `**Vazão volumétrica**: Q = V·A (m³/s).\n1,5 L/min ÷ 60.000 = **2,5 × 10⁻⁵ m³/s**.\nA = πD²/4 = π(0,010)²/4 = **${sci(Math.PI * GEO.D ** 2 / 4, 3)} m²**.\nV = Q/A = **${fmt(ref.v, 3)} m/s**.\nA vazão mássica é ṁ = ρQ = ${fmt(water.rho * ref.qSI, 4)} kg/s.`,
    chips: ["Calcular Re com Q = 1 L/min", "Continuidade"],
  },
  {
    screen: 5,
    keys: ["continuidade", "conservacao", "massa", "v1 a1", "area menor", "acelera"],
    answer: "**Continuidade** é a conservação da massa: em regime permanente, a massa que entra é a que sai.\nρV₁A₁ = ρV₂A₂ e, com ρ constante (incompressível), **V₁A₁ = V₂A₂**.\nOnde a área diminui, a velocidade aumenta. No circuito fechado a vazão é a mesma em todo ponto; nos microcanais a área total (4,0 × 10⁻⁵ m²) é cerca de metade da da mangueira, então a água corre quase **2×** mais rápido (0,318 → 0,625 m/s).",
    chips: ["Microcanais", "Me teste"],
  },
  {
    screen: 5,
    keys: ["reynolds", "re", "inercia", "numero de reynolds", "adimensional"],
    answer: (c) => `**Número de Reynolds**: Re = ρVD/μ (ou VD/ν). É adimensional e compara **forças de inércia** com **forças viscosas**.\nNa mangueira: Re = 994 × 0,318 × 0,010 / 0,72 × 10⁻³ ≈ **4.394** → turbulento.${c.live ? `\nAgora na bancada: Re ≈ ${fmt(c.live.re, 0)} (${c.live.regime}).` : ""}\nRe baixo: a viscosidade domina e as camadas andam organizadas. Re alto: a inércia domina e aparecem turbilhões.`,
    chips: ["Limites dos regimes", "Calcular Re com V = 0,2"],
  },
  {
    screen: 5,
    keys: ["laminar", "turbulento", "transicao", "regime", "limite", "2300", "2.300", "4000", "4.000", "critico"],
    answer: () => `Em tubos (Çengel e Cimbala):\n• **Laminar**: Re < 2.300\n• **Transição**: 2.300 a 4.000\n• **Turbulento**: Re > 4.000\nNa mangueira, Re ≈ 4.394: turbulento, mas **perto da transição**. Com a bomba a 70 % o Re cai para ≈ ${fmt(ref70.re, 0)} e entra na faixa de transição.`,
    chips: ["Por que o perfil é achatado?"],
  },
  {
    screen: 6,
    keys: ["perfil", "parabolico", "parabola", "achatado", "velocidade maxima", "setas"],
    answer: "**Perfil de velocidade** no diâmetro do tubo:\n• **Laminar**: parábola; o centro anda a **2× a velocidade média** e as camadas não se misturam.\n• **Turbulento**: achatado; os turbilhões trocam quantidade de movimento entre as camadas e uniformizam o miolo. O máximo fica em torno de 1,2× a média, com uma queda brusca perto da parede.\nNo 3D, o perfil acima da mangueira muda ao vivo com o Re.",
    chips: ["Não escorregamento", "Me teste"],
  },
  {
    screen: 6,
    keys: ["nao escorregamento", "escorregamento", "parede", "aderencia", "no slip", "velocidade zero"],
    answer: "**Condição de não escorregamento**: o fluido em contato com a parede tem a mesma velocidade da parede, ou seja, **zero** num tubo parado.\nÉ desse gradiente de velocidade junto à parede que nasce a tensão de cisalhamento (τ = μ·du/dy) e, portanto, a **perda de carga** por atrito. Gancho para a parte seguinte!",
  },
  {
    screen: 6,
    keys: ["microcanal", "microcanais", "bloco", "aletas", "canais", "0,6", "0,625"],
    answer: () => `**Microcanais do bloco da CPU** (no modelo): 40 canais de 0,5 × 2 mm.\nÁrea total = 40 × 0,5 mm × 2 mm = **4,0 × 10⁻⁵ m²** → V = Q/A ≈ **${fmt(ref.vChannel, 3)} m/s** (continuidade).\nMas cada canal é estreito: Dₕ = 4A/P = **0,8 mm**, então Re ≈ ${fmt(reChannel(ref), 0)} → **laminar** dentro do canal.\nA área de contato grande é o que melhora a troca de calor, e também o que concentra a maior perda de carga.`,
    chips: ["Diâmetro hidráulico"],
  },
  {
    keys: ["diametro hidraulico", "dh", "hidraulico", "nao circular", "retangular"],
    answer: "**Diâmetro hidráulico** serve para usar Reynolds em seções que não são circulares: Dₕ = 4A/P (área sobre perímetro molhado).\nCanal de 0,5 × 2 mm: Dₕ = 4 × 1,0 mm² / 5,0 mm = **0,8 mm**.\nNum tubo circular, Dₕ = D.",
  },
  {
    keys: ["calor", "troca de calor", "por que turbulento", "melhor", "vantagem"],
    answer: "Turbulência **mistura** o fluido: o calor sai da parede mais rápido, porque o coeficiente de convecção sobe. O preço é perda de carga maior (o fator de atrito cresce).\nNo bloco, o ganho vem principalmente da **área de contato** dos microcanais, mesmo em regime laminar.",
  },
  {
    keys: ["incompressivel", "compressivel", "densidade constante"],
    answer: "Líquidos como a água são tratados como **incompressíveis**: ρ praticamente não muda com a pressão (as pressões do circuito são de poucos kPa). Por isso a continuidade fica V₁A₁ = V₂A₂.",
  },
  {
    keys: ["perda", "perda de carga", "fator de atrito", "darcy", "proxima parte", "alexandre", "daniela"],
    answer: "A ligação com a próxima parte: Re define o **fator de atrito** f (no turbulento, f ≈ 0,0388 no exemplo) e a perda distribuída é Δp = f (L/D) ρV²/2.\nOu seja: **ρ, μ, V e Re**, que você apresenta, são as entradas do cálculo das perdas de carga.\nAtenção: confira com o grupo quem apresenta as perdas (o roteiro diz Alexandre; o site mostra Daniela nas telas 7–9).",
  },
  {
    keys: ["fonte", "referencia", "cengel", "cimbala", "bibliografia", "livro"],
    answer: "Os dados de viscosidade do gráfico vêm de **ÇENGEL, Y. A.; CIMBALA, J. M. Mecânica dos fluidos: fundamentos e aplicações. 3. ed. AMGH, 2015**, da tabela de propriedades da água no apêndice. Os limites 2.300 e 4.000 também são os do Çengel.",
  },
];

// ---------- perguntas de banca ----------
interface QBase { q: string; why: string; screen: CarlosScreen; hint?: string }
interface QNum extends QBase { kind: "num"; answer: number; tol: number; unit: string }
interface QText extends QBase { kind: "text"; groups: string[][]; need: number; model: string }
export type Question = QNum | QText;

export const QUESTIONS: Question[] = [
  { screen: 4, kind: "num", q: "Qual a massa específica da água a 35 °C, em kg/m³?", answer: 994, tol: 0.005, unit: "kg/m³", why: "ρ ≈ 994 kg/m³ (diminui um pouco quando a água esquenta)." },
  { screen: 4, kind: "num", q: "Qual a viscosidade dinâmica da água a 35 °C, em mPa·s?", answer: 0.72, tol: 0.04, unit: "mPa·s", why: "μ ≈ 0,72 mPa·s = 0,72 × 10⁻³ Pa·s." },
  { screen: 4, kind: "text", q: "Por que a viscosidade da água cai quando a temperatura sobe?", groups: [["coes", "intermolecular", "atracao", "ligac", "forca"], ["agita", "energia", "movimento", "vibra", "temperatura", "calor"]], need: 1, model: "Mais agitação térmica enfraquece as forças de coesão entre as moléculas; as camadas deslizam com menos resistência.", why: "Em líquidos μ vem da coesão; em gases é o contrário (μ sobe com T)." },
  { screen: 4, kind: "num", q: "Calcule a viscosidade cinemática ν = μ/ρ da água a 35 °C, em m²/s.", answer: 0.72e-3 / 994, tol: 0.03, unit: "m²/s", why: "ν = 0,72 × 10⁻³ / 994 ≈ 7,24 × 10⁻⁷ m²/s." },
  { screen: 4, kind: "text", q: "Trocando água por água + glicol, o que acontece com o Reynolds? Por quê?", groups: [["cai", "diminui", "menor", "reduz", "baixa"], ["visc", "μ", "mu"]], need: 1, model: "Cai: a viscosidade mais que dobra (0,72 → 1,6 mPa·s) e a vazão também diminui.", why: "Re = ρVD/μ: μ maior e V menor puxam o Re para baixo." },
  { screen: 5, kind: "num", q: "Converta 1,5 L/min para m³/s.", answer: 2.5e-5, tol: 0.02, unit: "m³/s", why: "1,5 L/min ÷ 1.000 ÷ 60 = 2,5 × 10⁻⁵ m³/s." },
  { screen: 5, kind: "num", q: "Qual a área interna da mangueira de D = 10 mm, em m²?", answer: Math.PI * 0.01 ** 2 / 4, tol: 0.02, unit: "m²", why: "A = πD²/4 = π × 0,010² / 4 ≈ 7,854 × 10⁻⁵ m²." },
  { screen: 5, kind: "num", q: "Com Q = 2,5 × 10⁻⁵ m³/s, qual a velocidade média na mangueira, em m/s?", answer: ref.v, tol: 0.03, unit: "m/s", why: "V = Q/A = 2,5 × 10⁻⁵ / 7,854 × 10⁻⁵ ≈ 0,318 m/s." },
  { screen: 5, kind: "num", q: "Calcule o Reynolds na mangueira (ρ = 994, V = 0,318 m/s, D = 0,010 m, μ = 0,72 × 10⁻³ Pa·s).", answer: ref.re, tol: 0.02, unit: "", why: "Re = 994 × 0,318 × 0,010 / 0,72 × 10⁻³ ≈ 4.394." },
  { screen: 5, kind: "text", q: "O número de Reynolds compara quais forças?", groups: [["inerc"], ["visc"]], need: 2, model: "Forças de inércia com forças viscosas.", why: "Re alto: inércia domina (turbilhões). Re baixo: viscosidade domina (camadas organizadas)." },
  { screen: 5, kind: "text", q: "Com Re ≈ 4.394, o escoamento é laminar, de transição ou turbulento?", groups: [["turbul"]], need: 1, model: "Turbulento (Re > 4.000), mas perto da transição.", why: "Laminar < 2.300 < transição < 4.000 < turbulento." },
  { screen: 5, kind: "text", q: "O que diz a equação da continuidade, e o que acontece quando a área diminui?", groups: [["massa", "vazao", "conserv"], ["aument", "maior", "acelera", "sobe"]], need: 2, model: "Conservação da massa: ρV₁A₁ = ρV₂A₂. Se a área diminui, a velocidade aumenta.", why: "No circuito fechado a mesma massa passa em todo ponto." },
  { screen: 5, kind: "num", q: "Abaixo de qual Reynolds o escoamento em tubo é laminar?", answer: 2300, tol: 0.01, unit: "", why: "Re < 2.300: laminar (Çengel e Cimbala)." },
  { screen: 6, kind: "text", q: "Por que o perfil de velocidade turbulento é mais achatado que o laminar?", groups: [["mistur", "turbilh", "vortic", "flutua", "agita", "troca"]], need: 1, model: "Os turbilhões misturam as camadas e trocam quantidade de movimento, uniformizando a velocidade no miolo do tubo.", why: "Laminar: parábola (máx. = 2× a média). Turbulento: achatado (máx. ≈ 1,2× a média)." },
  { screen: 6, kind: "text", q: "O que é a condição de não escorregamento?", groups: [["parede", "superficie", "contato"], ["zero", "parad", "nula", "mesma velocidade"]], need: 2, model: "O fluido em contato com a parede tem a velocidade da parede: zero num tubo parado.", why: "Esse gradiente junto à parede gera o cisalhamento e a perda por atrito." },
  { screen: 6, kind: "num", q: "Área total dos microcanais 4,0 × 10⁻⁵ m² e Q = 2,5 × 10⁻⁵ m³/s: qual a velocidade nos microcanais, em m/s?", answer: 0.625, tol: 0.03, unit: "m/s", why: "V = Q/A = 2,5 × 10⁻⁵ / 4,0 × 10⁻⁵ = 0,625 m/s." },
  { screen: 6, kind: "text", q: "Dentro de um microcanal (Dₕ = 0,8 mm, V ≈ 0,625 m/s), qual o regime?", groups: [["laminar"]], need: 1, model: `Laminar: Re ≈ ${fmt(reChannel(ref), 0)}.`, why: "O canal é tão estreito que, mesmo com V maior, o Re fica bem abaixo de 2.300." },
];

export function checkAnswer(q: Question, raw: string): "ok" | "partial" | "wrong" {
  if (q.kind === "num") {
    let candidates = parseNumbers(raw);
    // aceita a mesma resposta em outra unidade comum (mPa·s × Pa·s)
    if (q.unit === "mPa·s") candidates = candidates.flatMap((x) => [x, x * 1000]);
    return candidates.some((x) => Math.abs(x - q.answer) <= Math.abs(q.answer) * q.tol) ? "ok" : "wrong";
  }
  const n = normalize(raw);
  const hits = q.groups.filter((g) => g.some((k) => n.includes(normalize(k)))).length;
  return hits >= q.need ? "ok" : hits > 0 ? "partial" : "wrong";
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
    else {
      if (unit === "pa") out.mu = x;
      else out.mu = unit === "mpa" || x > 0.05 ? x / 1000 : x;
    }
  }
  return out;
}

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

// ---------- dicas de apresentação ----------
const TIPS = [
  "Fale para a turma, não para o slide: olhe a tela só para apontar o gráfico ou a escala.",
  "Diga primeiro a ideia e depois o número: \"a água fica mais fina quando esquenta: de 1,00 para 0,47 mPa·s\".",
  "Nas fórmulas, diga o que cada letra é na primeira vez: \"rô, a massa específica; mi, a viscosidade\".",
  "Aponte o marcador na escala de Reynolds quando disser \"turbulento\": a tela confirma o que você fala.",
  "Na tela 6, gire o corte 3D devagar e espere a turma ver o perfil antes de explicar.",
  "Se travar, volte para a frase-resumo: \"ρ e μ definem o Reynolds, e o Reynolds define o regime\".",
  "Ensaie a passagem de bastão: é o momento que mais \"quebra\" uma apresentação em grupo.",
];

// ---------- o tutor ----------
const HELP = "Sou o tutor da sua parte (telas 4 a 6). Posso:\n• **explicar** um conceito: \"o que é Reynolds?\", \"por que μ cai com a temperatura?\"\n• **te testar** com perguntas de banca: \"me teste\" (ou \"me teste da tela 5\")\n• **calcular** Re: \"calcule Re com Q = 1 L/min\", \"Re com V = 0,2 e D = 8 mm\"\n• ler a **bancada ao vivo**: \"qual o Re agora?\"\n• mostrar sua **fala**, o **resumo** da tela, os **números** e **dicas**\n• guardar **anotações**: \"/nota texto\" e \"/notas\"";
const START_CHIPS = ["Me teste", "Resumo desta tela", "Minha fala", "Números-chave"];

export class Tutor {
  private pending: Question | null = null;
  private asked = new Set<number>();
  private tip = 0;
  score = { ok: 0, total: 0 };

  greet(c: Context): Reply {
    return { text: `Oi, Carlos! Estamos na **tela ${c.screen}: ${slideOf(c).title}**.\nPergunte qualquer coisa da sua parte ou peça \"me teste\" para treinar como na banca.`, chips: START_CHIPS };
  }

  reply(raw: string, c: Context): Reply {
    const n = normalize(raw);
    const w = words(n);
    const has = (...k: string[]) => k.some((x) => (x.includes(" ") ? hasPhrase(n, x) : w.some((t) => t === x || (x.endsWith("*") && t.startsWith(x.slice(0, -1))))));

    if (!n) return { text: "Escreva uma pergunta ou toque numa sugestão.", chips: START_CHIPS };

    // pergunta de banca em andamento: a mensagem é a resposta (salvo comandos)
    if (this.pending) {
      if (has("parar", "sair", "chega", "cancelar")) { this.pending = null; return { text: `Treino encerrado. Placar: **${this.score.ok} de ${this.score.total}**.`, chips: START_CHIPS }; }
      if (has("pular", "proxima", "outra")) { const p = this.pending; this.pending = null; return this.ask(c, `Pulei. A resposta era: ${answerText(p)}\n\n`); }
      if (has("dica")) return { text: `Dica: ${hint(this.pending)}`, chips: ["Pular", "Parar"] };
      if (has("resposta", "nao sei", "desisto")) { const p = this.pending; this.pending = null; this.score.total++; return { text: `Resposta: ${answerText(p)}\n${p.why}`, chips: ["Próxima pergunta", "Parar"] }; }
      return this.grade(raw);
    }

    if (has("ajuda", "help", "comandos", "o que voce faz", "o que voce sabe")) return { text: HELP, chips: START_CHIPS };
    if (has("oi", "ola", "bom dia", "boa tarde", "boa noite", "e ai")) return this.greet(c);
    if (has("obrigado", "valeu", "obrigada", "brigado")) return { text: "Tamo junto! Quer mais uma rodada de perguntas?", chips: ["Me teste", "Dicas de apresentação"] };

    // treino
    if (has("me teste", "teste", "quiz", "pergunta", "perguntas", "treinar", "treino", "banca", "proxima pergunta", "sabatina")) {
      const m = /tela\s*([456])/.exec(n);
      return this.ask(c, "", m ? (Number(m[1]) as CarlosScreen) : undefined);
    }
    if (has("placar", "pontuacao", "acertos")) return { text: `Placar: **${this.score.ok} de ${this.score.total}** nesta sessão.`, chips: ["Me teste"] };

    // bancada ao vivo
    if (c.live && has("agora", "ao vivo", "bancada", "atual", "simulador")) {
      const l = c.live;
      return { text: `**Bancada agora** (${l.fluid}, bomba ${fmt(l.pump, 0)} %):\n• Q = ${fmt(l.q)} L/min\n• V = ${fmt(l.v, 3)} m/s na mangueira · ${fmt(l.vChannel, 3)} m/s nos microcanais\n• ρ = ${fmt(l.rho, 0)} kg/m³ · μ = ${fmt(l.mu * 1000, 2)} mPa·s\n• **Re ≈ ${fmt(l.re, 0)} → ${l.regime}**`, chips: ["Calcular Re com Q = 1 L/min"] };
    }

    // conversão de vazão
    if (has("convert*", "converta", "converter", "transformar", "transforme") && /l\/?min|litro/.test(n)) {
      const q = parseNumbers(raw)[0];
      if (q !== undefined) return { text: `${fmt(q)} L/min = ${fmt(q)} / 1.000 / 60 = **${sci(q / 60000)} m³/s**` };
    }

    // cálculo de Reynolds
    const vars = parseVars(raw);
    const nVars = Object.keys(vars).length;
    if (nVars && (has("reynolds", "re", "calcul*", "calcule", "e se", "se") || nVars >= 2)) return { text: reynoldsReply(vars), chips: ["Limites dos regimes", "Me teste"] };

    // material da tela
    if (has("fala", "roteiro", "texto", "o que eu falo", "o que falar", "script")) {
      const s = slideOf(c);
      return { text: `**Sua fala na tela ${s.screen}** (≈ ${speechTarget(s.speech)} s):\n${s.speech}\n\nVeja a aba **Revisão** para os pontos a ajustar.`, chips: ["Resumo desta tela", "Me teste"] };
    }
    if (has("resumo", "resuma", "slide", "esta tela", "essa tela", "tela atual", "explica a tela", "explique a tela")) {
      const s = slideOf(c);
      return { text: `**Tela ${s.screen}: ${s.title}**\n${s.summary.map((x) => "• " + x).join("\n")}`, chips: ["Me teste", "Minha fala"] };
    }
    if (has("numeros", "numero chave", "numeros chave", "valores", "decorar", "cola")) {
      return { text: `**Números para saber de cor**\n${KEY_NUMBERS.map(([k, v]) => `• ${k}: ${v}`).join("\n")}`, chips: ["Me teste"] };
    }
    if (has("dica", "dicas", "nervoso", "nervosa", "ansioso", "postura", "como falar", "como apresentar", "tempo")) {
      const t = TIPS[this.tip++ % TIPS.length];
      return { text: `💡 ${t}`, chips: ["Outra dica", "Me teste"] };
    }

    // base de conhecimento
    let best: Entry | null = null, bestScore = 0;
    for (const e of KB) {
      let s = 0;
      for (const k of e.keys) {
        const nk = normalize(k);
        const phrase = words(nk).length > 1;
        if (phrase ? hasPhrase(n, nk) : w.includes(nk)) s += phrase ? 3 : 2;
        else if (nk.length >= 5 && w.some((t) => t.startsWith(nk.slice(0, 5)))) s += 1;
      }
      if (s && e.screen === c.screen) s += 0.5; // desempate pela tela aberta
      if (s > bestScore) { bestScore = s; best = e; }
    }
    if (best && bestScore >= 2) {
      const text = typeof best.answer === "function" ? best.answer(c) : best.answer;
      return { text, chips: best.chips ?? ["Me teste"] };
    }
    return {
      text: "Não achei isso na minha base. Sou um tutor local (sem IA) e conheço a sua parte: ρ, μ, vazão, continuidade, Reynolds, regimes, perfis de velocidade, não escorregamento e microcanais.\nTente reformular ou escolha uma sugestão.",
      chips: ["O que é Reynolds?", "Por que μ cai com a temperatura?", "Me teste", "Ajuda"],
    };
  }

  private ask(c: Context, prefix: string, only?: CarlosScreen): Reply {
    const pool = QUESTIONS.map((q, i) => [q, i] as const).filter(([q]) => !only || q.screen === only);
    let fresh = pool.filter(([, i]) => !this.asked.has(i));
    if (!fresh.length) { pool.forEach(([, i]) => this.asked.delete(i)); fresh = pool; }
    // prioriza a tela aberta quando não foi pedida uma tela específica
    const here = fresh.filter(([q]) => q.screen === c.screen);
    const from = !only && here.length && Math.random() < 0.6 ? here : fresh;
    const [q, i] = from[Math.floor(Math.random() * from.length)];
    this.asked.add(i);
    this.pending = q;
    return { text: `${prefix}❓ **Tela ${q.screen}** · ${q.q}${q.kind === "num" && q.unit ? `\n(responda com o número${q.unit ? `, em ${q.unit}` : ""})` : ""}`, chips: ["Dica", "Mostrar resposta", "Pular", "Parar"] };
  }

  private grade(raw: string): Reply {
    const q = this.pending!;
    const r = checkAnswer(q, raw);
    this.pending = null;
    this.score.total++;
    if (r === "ok") this.score.ok++;
    const head = r === "ok" ? "✅ **Certo!**" : r === "partial" ? "🟡 **Quase.**" : "❌ **Ainda não.**";
    const body = r === "ok" ? q.why : `Resposta: ${answerText(q)}\n${q.why}`;
    return { text: `${head} ${body}\nPlacar: ${this.score.ok}/${this.score.total}`, chips: ["Próxima pergunta", "Parar"] };
  }

  /** true se há uma pergunta esperando resposta */
  get waiting() { return this.pending !== null; }
}

const slideOf = (c: Context) => CARLOS_SLIDES.find((s) => s.screen === c.screen)!;
function answerText(q: Question) {
  if (q.kind === "text") return q.model;
  const v = Math.abs(q.answer) < 0.01 ? sci(q.answer) : q.answer >= 1000 ? fmt(q.answer, 0) : fmt(q.answer, q.answer < 1 ? 3 : 2);
  return `**${v}${q.unit ? " " + q.unit : ""}**`;
}
function hint(q: Question) {
  if (q.hint) return q.hint;
  if (q.kind === "text") return `pense em: ${q.groups.map((g) => g[0] + "…").join(" + ")}`;
  const e = Math.floor(Math.log10(Math.abs(q.answer)));
  return `o resultado tem ordem de grandeza de ${sci(10 ** e, 0)}${q.unit ? " " + q.unit : ""}.`;
}
