// Conteúdo da área do Carlos (telas 4 a 6, "Conceitos de fluidos").
// Só dados: a interface fica em carlos.ts e o tutor em tutor.ts.

export type CarlosScreen = 4 | 5 | 6;
export const CARLOS_SCREENS: CarlosScreen[] = [4, 5, 6];

export interface CarlosSlide {
  screen: CarlosScreen;
  title: string;
  /** Fala do roteiro narrado do grupo (texto original, sem correções). */
  speech: string;
  /** O que a tela precisa deixar claro, em poucas linhas. */
  summary: string[];
}

export const CARLOS_SLIDES: CarlosSlide[] = [
  {
    screen: 4,
    title: "Massa específica e viscosidade",
    speech:
      "Obrigada, Daniela. A massa específica é a massa por unidade de volume: para a água a 35 graus, cerca de 994 quilogramas por metro cúbico. A viscosidade dinâmica é o atrito interno entre as camadas do fluido e cai quando a temperatura sobe: usamos 0,72 vezes dez elevado a menos três pascal-segundo a 35 graus. O gráfico mostra a viscosidade da água em milipascal-segundo, de 1,00 a 20 graus até 0,47 a 60 graus, com dados de Çengel e Cimbala, de 2015. Água mais quente escoa com menos atrito.",
    summary: [
      "ρ = m/V: quanto de massa cabe num volume. Água a 35 °C: 994 kg/m³.",
      "μ: atrito interno entre camadas. Água a 35 °C: 0,72 mPa·s = 0,72 × 10⁻³ Pa·s.",
      "Em líquidos, μ cai quando a temperatura sobe (1,00 → 0,47 mPa·s de 20 a 60 °C).",
      "ρ e μ entram direto no Reynolds e nas perdas de carga das próximas telas.",
    ],
  },
  {
    screen: 5,
    title: "Vazão, continuidade e Reynolds",
    speech:
      "Agora, vazão, continuidade e Reynolds. A vazão é Q igual a V vezes A. A continuidade diz que rô V1 A1 é igual a rô V2 A2: onde a área diminui, a velocidade aumenta. O número de Reynolds é rô V D sobre mi e compara inércia e viscosidade. A animação mostra o escoamento na mangueira de 10 milímetros, com velocidade de 0,32 metro por segundo e Reynolds de 4.394, turbulento. A escala embaixo mostra laminar, transição e turbulento, e o marcador está na faixa turbulenta.",
    summary: [
      "Q = V·A: 1,5 L/min = 2,5 × 10⁻⁵ m³/s numa mangueira de A = 7,854 × 10⁻⁵ m² dá V ≈ 0,318 m/s.",
      "Continuidade (ρV₁A₁ = ρV₂A₂): a mesma massa passa em todo ponto do circuito fechado.",
      "Re = ρVD/μ compara forças de inércia com forças viscosas.",
      "Re ≈ 4.394: turbulento, mas perto do limite de 4.000.",
    ],
  },
  {
    screen: 6,
    title: "Por dentro do bloco e da mangueira",
    speech:
      "Esta tela mostra o escoamento por dentro do bloco e da mangueira. Em regime laminar, abaixo de 2.300, o perfil de velocidade é parabólico. Em regime turbulento, acima de 4.000, o perfil é achatado, que é o caso da mangueira, com Reynolds de 4.394. Nos microcanais a área é menor, então a velocidade é maior: cerca de 0,6 metro por segundo no modelo. As setas mostram a velocidade em cada ponto do diâmetro, e na parede a água fica parada, pela condição de não escorregamento. Agora o Alexandre explica as perdas de carga e a bomba.",
    summary: [
      "Laminar (Re < 2.300): perfil parabólico, velocidade máxima = 2 × a média.",
      "Turbulento (Re > 4.000): perfil achatado, porque os turbilhões misturam as camadas.",
      "Microcanais: 40 canais de 0,5 × 2 mm, área total 4,0 × 10⁻⁵ m² → V ≈ 0,625 m/s.",
      "Na parede a velocidade é zero (não escorregamento): é ali que nasce o atrito.",
    ],
  },
];

/** Números que o Carlos precisa saber de cor. */
export const KEY_NUMBERS: [string, string][] = [
  ["Massa específica da água (35 °C)", "ρ = 994 kg/m³"],
  ["Viscosidade dinâmica (35 °C)", "μ = 0,72 mPa·s = 0,72 × 10⁻³ Pa·s"],
  ["Viscosidade cinemática", "ν = μ/ρ ≈ 7,24 × 10⁻⁷ m²/s"],
  ["Viscosidade a 20 °C e a 60 °C", "1,00 e 0,47 mPa·s"],
  ["Vazão com a bomba a 100 %", "1,5 L/min = 2,5 × 10⁻⁵ m³/s"],
  ["Mangueira", "D = 10 mm · A = πD²/4 = 7,854 × 10⁻⁵ m²"],
  ["Velocidade média na mangueira", "V = Q/A ≈ 0,318 m/s"],
  ["Reynolds na mangueira", "Re = ρVD/μ ≈ 4.394 (turbulento)"],
  ["Limites de regime em tubos", "laminar < 2.300 · transição · turbulento > 4.000"],
  ["Microcanais", "40 × (0,5 × 2 mm) · A = 4,0 × 10⁻⁵ m² · V ≈ 0,625 m/s"],
  ["Reynolds num microcanal", "Dₕ = 0,8 mm → Re ≈ 690 (laminar)"],
  ["Água + 30 % propilenoglicol", "ρ = 1.025 kg/m³ · μ = 1,6 mPa·s"],
];

export type ReviewKind = "fix" | "tip";
export interface ReviewPoint { kind: ReviewKind; title: string; text: string }

/** Pontos encontrados ao comparar a fala com o site e com o modelo. */
export const REVIEW_POINTS: ReviewPoint[] = [
  {
    kind: "fix",
    title: "Passagem de bastão não bate com o site",
    text: "A fala começa com \"Obrigada, Daniela\" e termina com \"Agora o Alexandre explica as perdas de carga\". No modo apresentação do site, as telas 1–3 são do Alexandre e as 7–9 da Daniela. Combinar com o grupo qual ordem vale e ajustar a fala ou o site. E, falando você, é \"Obrigado\".",
  },
  {
    kind: "tip",
    title: "Dizer que o Re está perto da transição",
    text: "4.394 é turbulento, mas só cerca de 10 % acima de 4.000. A nota do site menciona isso e a fala não. Uma frase (\"turbulento, mas perto da transição\") antecipa a pergunta \"e se a bomba girar mais devagar?\". A 70 % o Re cai para cerca de 3.100 (lei de semelhança: 4.394 × 0,7 ≈ 3.076; o modelo do site dá ≈ 3.094), ou seja, transição.",
  },
  {
    kind: "tip",
    title: "Microcanais: velocidade maior, mas regime laminar",
    text: "Na tela 6 o perfil achatado é o da mangueira. Dentro de um microcanal (Dₕ = 0,8 mm) o Re fica perto de 690, então o escoamento é laminar, mesmo com V ≈ 0,625 m/s. Vale ter isso pronto caso perguntem \"então no bloco também é turbulento?\".",
  },
  {
    kind: "tip",
    title: "Falar as duas unidades da viscosidade",
    text: "A fala diz \"0,72 vezes dez elevado a menos três pascal-segundo\" e o gráfico está em mPa·s. Dizer \"0,72 milipascal-segundo, ou seja, 0,72 vezes 10⁻³ Pa·s\" liga a fala ao gráfico.",
  },
  {
    kind: "tip",
    title: "Efeito da temperatura no circuito real",
    text: "\"Água mais quente escoa com menos atrito\" está certo, mas no circuito a água varia só cerca de 2,4 K entre entrada e saída, então μ quase não muda durante a operação. O efeito que pesa é trocar o fluido (glicol: μ mais que dobra).",
  },
];

/** Itens de preparação; o estado fica salvo no navegador. */
export const CHECKLIST: string[] = [
  "Explico ρ e μ sem ler o slide",
  "Sei 994 kg/m³ e 0,72 mPa·s de cor",
  "Sei por que μ cai quando a temperatura sobe",
  "Calculo V = Q/A partindo de 1,5 L/min",
  "Calculo Re ≈ 4.394 passo a passo",
  "Sei os limites 2.300 e 4.000",
  "Explico perfil parabólico × achatado",
  "Explico a condição de não escorregamento",
  "Explico por que V é maior nos microcanais",
  "Combinei a passagem de bastão com o grupo",
  "Testei o painel de Reynolds e o corte 3D",
  "Ensaiei as três telas dentro do tempo",
];

export const CARLOS_STORAGE = {
  check: "a3-carlos-check",
  notes: "a3-carlos-notas",
  chat: "a3-carlos-chat",
  times: "a3-carlos-tempos",
  score: "a3-carlos-placar",
} as const;

/** Tempo-alvo de fala (s), a ~140 palavras por minuto. */
export const speechTarget = (text: string) => Math.round((text.split(/\s+/).filter(Boolean).length / 140) * 60);
