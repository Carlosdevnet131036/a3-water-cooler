// Perguntas de banca e de fixação, por conceito (ids de concepts.ts).

interface QBase { concept: string; q: string; why: string; hint?: string }
export interface QNum extends QBase { kind: "num"; answer: number; tol: number; unit: string }
export interface QText extends QBase { kind: "text"; groups: string[][]; need: number; model: string }
export type Question = QNum | QText;

const A_HOSE = (Math.PI * 0.01 ** 2) / 4;
const V_REF = 2.5e-5 / A_HOSE;
const RE_REF = (994 * V_REF * 0.01) / 0.72e-3;

export const QUESTIONS: Question[] = [
  // calor
  { concept: "calor", kind: "text", q: "O que acontece com um processador quando o calor não é retirado na mesma velocidade em que é gerado?", groups: [["esquent", "sobe", "aument", "temperatura"], ["throttl", "reduz", "frequencia", "lento", "protec", "deslig"]], need: 1, model: "A temperatura sobe até o chip se proteger, reduzindo a frequência (thermal throttling).", why: "Em regime permanente, calor gerado = calor retirado. Se a retirada é menor, a temperatura sobe." },
  { concept: "calor", kind: "text", q: "Calor e temperatura são a mesma coisa? Explique a diferença em uma frase.", groups: [["energia", "transit", "taxa", "fluxo"], ["estado", "grau", "agitacao", "quente"]], need: 1, model: "Não: calor é energia em trânsito (em W, uma taxa); temperatura é o estado do corpo.", why: "Um chip pode gerar muito calor e ficar frio, se o calor sair rápido." },
  { concept: "calor", kind: "num", q: "Quanto calor a CPU do exemplo precisa dissipar, em W?", answer: 250, tol: 0.01, unit: "W", why: "250 W de uma CPU de alto desempenho." },
  // água × ar
  { concept: "agua-ar", kind: "num", q: "Por volume, a água carrega cerca de quantas vezes mais calor que o ar?", answer: 3500, tol: 0.12, unit: "vezes", why: "ρcp da água ≈ 4,16 MJ/(m³·K) contra ≈ 1,2 kJ/(m³·K) do ar: razão ≈ 3.500." },
  { concept: "agua-ar", kind: "text", q: "Quais duas propriedades, multiplicadas, dizem quanto calor um fluido carrega por volume?", groups: [["massa especifica", "densidade", "rho", "ρ"], ["calor especifico", "cp"]], need: 2, model: "A massa específica (ρ) e o calor específico (cp): ρ·cp.", why: "ρ·cp é a energia guardada por metro cúbico por kelvin." },
  // circuito
  { concept: "circuito", kind: "text", q: "Cite, em ordem, o caminho da água no circuito a partir da bomba.", groups: [["bloco", "cpu"], ["gpu", "placa de video"], ["radiador"], ["reservatorio"]], need: 3, model: "Bomba → bloco da CPU → bloco da GPU → radiador (com ventoinhas) → reservatório → bomba.", why: "São cinco passos em série, e a mesma água dá voltas." },
  { concept: "circuito", kind: "text", q: "Para que serve o reservatório?", groups: [["encher", "abastec", "ar", "bolha", "dilata", "expans", "volume", "nivel"]], need: 1, model: "Ajuda a encher o circuito, a separar o ar e a acomodar a dilatação da água.", why: "Ele também garante que a bomba nunca puxe ar." },
  { concept: "circuito", kind: "text", q: "A bomba gasta água ao funcionar?", groups: [["nao", "mesma agua", "fechado", "circula"]], need: 1, model: "Não: o circuito é fechado; a bomba só repõe a energia perdida por atrito.", why: "É sempre a mesma água girando." },
  // massa específica
  { concept: "massa-especifica", kind: "num", q: "Qual a massa específica da água a 35 °C, em kg/m³?", answer: 994, tol: 0.005, unit: "kg/m³", why: "ρ ≈ 994 kg/m³ (diminui um pouco quando a água esquenta)." },
  { concept: "massa-especifica", kind: "text", q: "Por que podemos tratar a água do circuito como incompressível?", groups: [["pressao", "kpa", "pouco", "baixa", "quase nao muda", "constante"]], need: 1, model: "Porque as pressões do circuito são de poucos kPa e ρ da água praticamente não muda com isso.", why: "Com ρ constante, a continuidade fica V₁A₁ = V₂A₂." },
  // viscosidade
  { concept: "viscosidade", kind: "num", q: "Qual a viscosidade dinâmica da água a 35 °C, em mPa·s?", answer: 0.72, tol: 0.04, unit: "mPa·s", why: "μ ≈ 0,72 mPa·s = 0,72 × 10⁻³ Pa·s." },
  { concept: "viscosidade", kind: "text", q: "Por que a viscosidade da água cai quando a temperatura sobe?", groups: [["coes", "intermolecular", "atracao", "ligac", "forca"], ["agita", "energia", "movimento", "vibra", "temperatura", "calor"]], need: 1, model: "Mais agitação térmica enfraquece as forças de coesão entre as moléculas; as camadas deslizam com menos resistência.", why: "Em líquidos μ vem da coesão; em gases é o contrário (μ sobe com T)." },
  { concept: "viscosidade", kind: "num", q: "Calcule a viscosidade cinemática ν = μ/ρ da água a 35 °C, em m²/s.", answer: 0.72e-3 / 994, tol: 0.03, unit: "m²/s", why: "ν = 0,72 × 10⁻³ / 994 ≈ 7,24 × 10⁻⁷ m²/s." },
  { concept: "viscosidade", kind: "text", q: "Em gases, a viscosidade sobe ou desce com a temperatura?", groups: [["sobe", "aument", "maior"]], need: 1, model: "Sobe: nos gases a viscosidade vem da troca de quantidade de movimento entre moléculas.", why: "É o comportamento oposto ao dos líquidos." },
  // glicol
  { concept: "glicol", kind: "text", q: "Trocando água por água + glicol, o que acontece com o Reynolds? Por quê?", groups: [["cai", "diminui", "menor", "reduz", "baixa"], ["visc", "μ", "mu"]], need: 1, model: "Cai: a viscosidade mais que dobra (0,72 → 1,6 mPa·s) e a vazão também diminui.", why: "Re = ρVD/μ: μ maior e V menor puxam o Re para baixo." },
  { concept: "glicol", kind: "text", q: "Por que se usa água destilada e não da torneira?", groups: [["mineral", "deposit", "calcario", "corros", "condut", "sujeira", "impureza"]], need: 1, model: "Para evitar minerais que formam depósitos nos microcanais e aumentam a corrosão.", why: "Depósitos funcionam como um entupimento lento." },
  { concept: "glicol", kind: "text", q: "Com glicol, a água esquenta mais ou menos ao passar pelos blocos?", groups: [["mais"]], need: 1, model: "Mais: cp menor e vazão menor aumentam o ΔT.", why: "ΔT = Q̇/(ṁ·cp)." },
  // vazão
  { concept: "vazao", kind: "num", q: "Converta 1,5 L/min para m³/s.", answer: 2.5e-5, tol: 0.02, unit: "m³/s", why: "1,5 L/min ÷ 1.000 ÷ 60 = 2,5 × 10⁻⁵ m³/s." },
  { concept: "vazao", kind: "num", q: "Qual a área interna da mangueira de D = 10 mm, em m²?", answer: A_HOSE, tol: 0.02, unit: "m²", why: "A = πD²/4 = π × 0,010² / 4 ≈ 7,854 × 10⁻⁵ m²." },
  { concept: "vazao", kind: "num", q: "Com Q = 2,5 × 10⁻⁵ m³/s, qual a velocidade média na mangueira, em m/s?", answer: V_REF, tol: 0.03, unit: "m/s", why: "V = Q/A = 2,5 × 10⁻⁵ / 7,854 × 10⁻⁵ ≈ 0,318 m/s." },
  { concept: "vazao", kind: "num", q: "Qual a vazão mássica do exemplo, em kg/s?", answer: 994 * 2.5e-5, tol: 0.03, unit: "kg/s", why: "ṁ = ρQ = 994 × 2,5 × 10⁻⁵ ≈ 0,0249 kg/s." },
  // continuidade
  { concept: "continuidade", kind: "text", q: "O que diz a equação da continuidade, e o que acontece quando a área diminui?", groups: [["massa", "vazao", "conserv"], ["aument", "maior", "acelera", "sobe"]], need: 2, model: "Conservação da massa: ρV₁A₁ = ρV₂A₂. Se a área diminui, a velocidade aumenta.", why: "No circuito fechado a mesma massa passa em todo ponto." },
  { concept: "continuidade", kind: "num", q: "Área total dos microcanais 4,0 × 10⁻⁵ m² e Q = 2,5 × 10⁻⁵ m³/s: qual a velocidade nos microcanais, em m/s?", answer: 0.625, tol: 0.03, unit: "m/s", why: "V = Q/A = 2,5 × 10⁻⁵ / 4,0 × 10⁻⁵ = 0,625 m/s." },
  // Reynolds
  { concept: "reynolds", kind: "num", q: "Calcule o Reynolds na mangueira (ρ = 994, V = 0,318 m/s, D = 0,010 m, μ = 0,72 × 10⁻³ Pa·s).", answer: RE_REF, tol: 0.02, unit: "", why: "Re = 994 × 0,318 × 0,010 / 0,72 × 10⁻³ ≈ 4.394." },
  { concept: "reynolds", kind: "text", q: "O número de Reynolds compara quais forças?", groups: [["inerc"], ["visc"]], need: 2, model: "Forças de inércia com forças viscosas.", why: "Re alto: inércia domina (turbilhões). Re baixo: viscosidade domina (camadas organizadas)." },
  { concept: "reynolds", kind: "text", q: "Com Re ≈ 4.394, o escoamento é laminar, de transição ou turbulento?", groups: [["turbul"]], need: 1, model: "Turbulento (Re > 4.000), mas perto da transição.", why: "Laminar < 2.300 < transição < 4.000 < turbulento." },
  { concept: "reynolds", kind: "num", q: "Abaixo de qual Reynolds o escoamento em tubo é laminar?", answer: 2300, tol: 0.01, unit: "", why: "Re < 2.300: laminar (Çengel e Cimbala)." },
  { concept: "reynolds", kind: "text", q: "Com a bomba a 70 % (Re ≈ 3.100), qual é o regime na mangueira?", groups: [["transic"]], need: 1, model: "Transição: entre 2.300 e 4.000.", why: "A velocidade cai, o Re cai e sai da faixa turbulenta." },
  // perfil
  { concept: "perfil", kind: "text", q: "Por que o perfil de velocidade turbulento é mais achatado que o laminar?", groups: [["mistur", "turbilh", "vortic", "redemoinh", "flutua", "agita", "troca"]], need: 1, model: "Os turbilhões misturam as camadas e trocam quantidade de movimento, uniformizando a velocidade no miolo do tubo.", why: "Laminar: parábola (máx. = 2× a média). Turbulento: achatado (máx. ≈ 1,2× a média)." },
  { concept: "perfil", kind: "text", q: "O que é a condição de não escorregamento?", groups: [["parede", "superficie", "contato"], ["zero", "parad", "nula", "mesma velocidade"]], need: 2, model: "O fluido em contato com a parede tem a velocidade da parede: zero num tubo parado.", why: "Esse gradiente junto à parede gera o cisalhamento e a perda por atrito." },
  { concept: "perfil", kind: "num", q: "No escoamento laminar, a velocidade no centro do tubo é quantas vezes a velocidade média?", answer: 2, tol: 0.01, unit: "vezes", why: "Perfil parabólico: u_máx = 2·V_média." },
  // microcanais
  { concept: "microcanais", kind: "text", q: "Dentro de um microcanal (Dₕ = 0,8 mm, V ≈ 0,625 m/s), qual é o regime?", groups: [["laminar"]], need: 1, model: "Laminar: Re ≈ 690.", why: "O canal é tão estreito que, mesmo com V maior, o Re fica bem abaixo de 2.300." },
  { concept: "microcanais", kind: "num", q: "Qual o diâmetro hidráulico de um canal de 0,5 × 2 mm, em mm?", answer: 0.8, tol: 0.02, unit: "mm", why: "Dₕ = 4A/P = 4 × 1,0 / 5,0 = 0,8 mm." },
  { concept: "microcanais", kind: "text", q: "Por que o bloco tem canais tão finos, se eles aumentam a perda de carga?", groups: [["area", "contato", "superficie", "troca"]], need: 1, model: "Para ter muita área de contato e trocar mais calor com a água.", why: "É uma troca: mais área de troca térmica, mais perda de pressão." },
  // perdas
  { concept: "perda-distribuida", kind: "num", q: "Calcule a pressão dinâmica ρV²/2 na mangueira (ρ = 994, V = 0,318 m/s), em Pa.", answer: (994 * V_REF ** 2) / 2, tol: 0.03, unit: "Pa", why: "994 × 0,318² / 2 ≈ 50,4 Pa." },
  { concept: "perda-distribuida", kind: "num", q: "Qual a perda distribuída no exemplo, em Pa?", answer: 234.5, tol: 0.03, unit: "Pa", why: "Δp = 0,0388 × 120 × 50,4 ≈ 234,5 Pa." },
  { concept: "perda-distribuida", kind: "text", q: "Se dobrar a vazão em regime turbulento, a perda distribuída dobra ou cresce mais que isso?", groups: [["mais", "quadru", "4", "quatro", "quadrado"]], need: 1, model: "Cresce mais: aproximadamente com V², quase quadruplica.", why: "Δp = f(L/D)ρV²/2, e f muda pouco no turbulento." },
  { concept: "perda-localizada", kind: "num", q: "Qual a perda localizada (ΣK = 5,0) no exemplo, em Pa?", answer: 251.8, tol: 0.03, unit: "Pa", why: "Δp = ΣK·ρV²/2 = 5 × 50,4 ≈ 251,8 Pa." },
  { concept: "perda-localizada", kind: "num", q: "Qual a perda total do circuito no exemplo, em Pa?", answer: 2086, tol: 0.01, unit: "Pa", why: "234,5 + 251,8 + 1.600 ≈ 2.086 Pa." },
  { concept: "perda-localizada", kind: "num", q: "Que porcentagem da perda total está no bloco e no radiador?", answer: 77, tol: 0.04, unit: "%", why: "1.600 / 2.086 ≈ 77 %." },
  // bomba
  { concept: "bomba", kind: "text", q: "O que é o ponto de operação?", groups: [["curva"], ["bomba"], ["sistema", "circuito", "perda"]], need: 2, model: "O cruzamento da curva da bomba com a curva do sistema: onde a pressão da bomba iguala a perda do circuito.", why: "No exemplo: 1,5 L/min e 2.086 Pa." },
  { concept: "bomba", kind: "text", q: "Se o circuito entupir, o ponto de operação vai para mais ou menos vazão?", groups: [["menos", "menor", "cai", "diminu"]], need: 1, model: "Menos vazão: a curva do sistema fica mais íngreme e cruza a da bomba mais à esquerda.", why: "O sistema exige mais pressão para a mesma vazão." },
  { concept: "bomba", kind: "num", q: "Qual a pressão máxima da bomba a 100 % com a saída fechada (shutoff), em Pa?", answer: 2781, tol: 0.01, unit: "Pa", why: "Pressão de shutoff do modelo: 2.781 Pa." },
  // semelhança
  { concept: "semelhanca", kind: "num", q: "Pelas leis de semelhança, com a bomba a 70 %, a potência cai para que fração da original?", answer: 0.343, tol: 0.03, unit: "", why: "0,7³ = 0,343: queda de cerca de 65 %." },
  { concept: "semelhanca", kind: "num", q: "Com a bomba a 70 %, qual a vazão estimada pelas leis de semelhança, em L/min?", answer: 1.05, tol: 0.03, unit: "L/min", why: "Q × 0,7 = 1,5 × 0,7 = 1,05 L/min." },
  { concept: "semelhanca", kind: "text", q: "Como variam vazão, pressão e potência com a rotação n?", groups: [["n²", "n2", "quadrado"], ["n³", "n3", "cubo"]], need: 2, model: "Q ∝ n, Δp ∝ n², P ∝ n³.", why: "Leis de semelhança (afinidade) da bomba." },
  // potência
  { concept: "potencia", kind: "num", q: "Qual a potência hidráulica da bomba no exemplo, em W?", answer: 0.052, tol: 0.04, unit: "W", why: "Pₕ = Δp·Q = 2.086 × 2,5 × 10⁻⁵ ≈ 0,052 W." },
  { concept: "potencia", kind: "num", q: "Qual a altura manométrica da bomba no exemplo, em metros?", answer: 0.214, tol: 0.03, unit: "m", why: "H = Δp/(ρg) = 2.086 / (994 × 9,81) ≈ 0,214 m." },
  { concept: "potencia", kind: "text", q: "A bomba consome só 0,052 W de energia elétrica?", groups: [["nao", "mais", "rendimento", "perda", "motor"]], need: 1, model: "Não: 0,052 W é a potência hidráulica. O consumo elétrico é bem maior, por causa das perdas do motor e do rotor.", why: "η = Pₕ / P_elétrica é baixo em bombas pequenas." },
  // calor na água
  { concept: "calor-agua", kind: "num", q: "Com 250 W e ṁ = 0,0249 kg/s (cp = 4.178), quanto a água esquenta, em K?", answer: 250 / (994 * 2.5e-5 * 4178), tol: 0.03, unit: "K", why: "ΔT = Q̇/(ṁ·cp) = 250 / (0,0249 × 4.178) ≈ 2,4 K." },
  { concept: "calor-agua", kind: "text", q: "Se a vazão cai, o ΔT da água aumenta ou diminui?", groups: [["aument", "sobe", "maior", "cresce"]], need: 1, model: "Aumenta: menos água para levar o mesmo calor.", why: "ΔT = Q̇/(ṁ·cp)." },
  // radiador
  { concept: "radiador", kind: "text", q: "A água pode voltar do radiador mais fria que o ar ambiente?", groups: [["nao"]], need: 1, model: "Não: o limite é a temperatura do ar; a água volta sempre alguns kelvins acima.", why: "O radiador só troca calor se a água estiver mais quente que o ar." },
  { concept: "radiador", kind: "num", q: "Com 250 W, ar a 25 °C e radiador trocando 50 W/K, a água fria fica a quantos °C?", answer: 30, tol: 0.02, unit: "°C", why: "25 + 250/50 = 30 °C." },
  // sensores
  { concept: "sensores", kind: "text", q: "O que mede cada sensor: S1, S2/S3 e S4?", groups: [["vazao", "fluxo"], ["temperatura", "ntc"], ["rotacao", "rpm", "tacometro"]], need: 3, model: "S1: vazão (turbina Hall). S2 e S3: temperatura da água quente e fria (NTC). S4: rotação da bomba (tacômetro).", why: "Juntos, eles mostram circulação, calor e estado da bomba." },
  { concept: "sensores", kind: "text", q: "Num NTC, a resistência sobe ou cai quando a temperatura aumenta?", groups: [["cai", "diminu", "menor", "baixa"]], need: 1, model: "Cai: NTC = coeficiente de temperatura negativo.", why: "O microcontrolador lê isso por um divisor resistivo e um ADC." },
  { concept: "sensores", kind: "num", q: "O tacômetro dá 2 pulsos por volta. Contando 160 pulsos por segundo, qual a rotação em rpm?", answer: 4800, tol: 0.01, unit: "rpm", why: "160 pulsos/s ÷ 2 = 80 voltas/s × 60 = 4.800 rpm." },
  // PWM
  { concept: "pwm", kind: "num", q: "Qual a frequência do PWM no padrão de ventoinhas de 4 fios, em kHz?", answer: 25, tol: 0.01, unit: "kHz", why: "25 kHz, acima do que o ouvido humano percebe." },
  { concept: "pwm", kind: "text", q: "O que é o duty cycle?", groups: [["fracao", "porcent", "tempo", "parte"], ["alto", "ligado", "nivel"]], need: 2, model: "A fração do período em que o sinal fica em nível alto (ligado).", why: "70 % de duty ≈ 70 % da rotação, por hipótese do modelo." },
  { concept: "pwm", kind: "text", q: "Por que o PWM usa 25 kHz e não, por exemplo, 1 kHz?", groups: [["audi", "ouvido", "ruido", "chiad", "barulho", "som"]], need: 1, model: "Para ficar acima da faixa audível e não fazer o motor chiar.", why: "O ouvido humano vai até cerca de 20 kHz." },
  // controle
  { concept: "controle", kind: "text", q: "Quais são as etapas do ciclo de controle?", groups: [["ler", "medir", "sensor"], ["process", "calcul", "media"], ["falha", "verific"], ["pwm", "enviar", "agir"]], need: 3, model: "Ler sensores → processar → verificar falha → calcular o PWM → enviar o PWM.", why: "Medir, decidir, agir, a cada segundo." },
  { concept: "controle", kind: "text", q: "Por que controlar pela temperatura da água e não pela da CPU?", groups: [["devagar", "lent", "oscil", "estavel", "inercia", "pico", "varia"]], need: 1, model: "A água muda devagar; o controle fica estável e não oscila a cada pico de carga.", why: "A CPU muda de temperatura em milissegundos." },
  { concept: "controle", kind: "num", q: "No modo automático, com a água a 35 °C, qual o PWM da bomba (40 % + 6 % por grau acima de 30 °C)?", answer: 70, tol: 0.01, unit: "%", why: "40 + 6 × (35 − 30) = 70 %." },
  // falhas e diagnóstico
  { concept: "falhas", kind: "text", q: "Como diferenciar bomba parada de ar no circuito olhando os sensores?", groups: [["rpm", "rotacao", "tacometro", "s4"]], need: 1, model: "Bomba parada: RPM = 0. Ar: RPM normal (ou maior), mas vazão baixa.", why: "Cada falha deixa uma assinatura diferente nos sensores." },
  { concept: "falhas", kind: "text", q: "Com os microcanais entupidos, o que acontece com a vazão e com o ΔT da água?", groups: [["vazao cai", "vazao diminu", "menos vazao", "cai", "diminu"], ["delta", "δt", "dt", "esquenta mais", "aument", "sobe"]], need: 2, model: "A vazão cai e o ΔT aumenta.", why: "A resistência do circuito sobe (5× nos componentes, no modelo)." },
  { concept: "diagnostico", kind: "num", q: "Abaixo de qual vazão (em L/min) o diagnóstico dispara o alerta?", answer: 0.5, tol: 0.01, unit: "L/min", why: "Q < 0,5 L/min ou RPM = 0 → alerta, PWM 100 % e redução de carga." },
  { concept: "diagnostico", kind: "text", q: "Por que aumentar o PWM não resolve uma bomba parada?", groups: [["parad", "nao gira", "rotor", "quebr", "defeito", "nao responde", "comando"]], need: 1, model: "Porque o rotor não gira; o comando chega, mas a bomba não responde. A proteção reduz a carga para ganhar tempo.", why: "Comando não é rotação." },
  { concept: "diagnostico", kind: "text", q: "Um ΔT alto sozinho confirma entupimento?", groups: [["nao"]], need: 1, model: "Não: pode ser transição térmica; é preciso olhar vazão e evolução.", why: "Por isso o site mostra só \"atenção\" nesse caso." },
  // exemplo e conclusão
  { concept: "exemplo", kind: "text", q: "Quais são as hipóteses do exemplo numérico?", groups: [["permanente"], ["incompress"], ["liso"], ["q²", "q2", "quadrado"]], need: 2, model: "Regime permanente, fluido incompressível, tubos lisos e perdas dos componentes proporcionais a Q².", why: "E os dados de bloco e radiador são adotados (hipotéticos)." },
  { concept: "conclusao", kind: "text", q: "Diga as quatro conclusões do trabalho.", groups: [["vazao", "calor"], ["perda", "componente"], ["pwm", "econom", "potencia"], ["sensor", "falha", "diagnost"]], need: 3, model: "Vazão leva o calor; perdas nos componentes (77 %); PWM economiza com pouco impacto térmico; sensor de vazão evita falhas silenciosas.", why: "São as quatro frases da tela 14." },
];
