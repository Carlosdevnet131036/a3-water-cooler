// Conteúdo de estudo do projeto inteiro, em linguagem simples.
// Uma fonte só para a trilha do modo Aprender e para o tutor do chat.
// Números: exemplo do relatório (1,5 L/min, Re ≈ 4.394, 2.086 Pa, 0,052 W, ΔT ≈ 2,4 K) e modelo do site.

export interface Think {
  /** pergunta para o estudante pensar antes da explicação seguinte */
  q: string;
  /** grupos de palavras: a resposta precisa tocar `need` grupos */
  groups: string[][];
  need: number;
  /** resposta esperada, dita depois */
  model: string;
}

export interface Concept {
  id: string;
  chapter: number;
  title: string;
  /** telas do modo apresentação onde o assunto aparece */
  screens: number[];
  /** palavras que fazem o tutor reconhecer o assunto */
  keys: string[];
  oneLiner: string;
  simple: string;
  analogy: string;
  example: string;
  deep: string;
  mistake?: string;
  curious?: string;
  think?: Think;
  /** onde ver no site */
  see: { label: string; href: string }[];
}

export const CHAPTERS = [
  "O problema e o circuito",
  "O fluido",
  "Como a água escoa",
  "Perdas de carga e a bomba",
  "Calor, sensores e controle",
  "Falhas e o exemplo completo",
];

export const CONCEPTS: Concept[] = [
  // ---------------- 1. O problema e o circuito ----------------
  {
    id: "calor", chapter: 1, title: "Calor demais em pouco espaço", screens: [1, 2],
    keys: ["calor", "dissipar", "dissipa", "watt", "watts", "250 w", "throttling", "esquentar", "superaquec*", "problema", "temperatura do chip"],
    oneLiner: "O chip transforma quase toda a energia elétrica em calor, e esse calor precisa sair o tempo todo.",
    simple: "Uma CPU forte pode gerar **250 W** de calor e uma placa de vídeo topo de linha, **mais de 300 W**, saindo de uma área do tamanho de um selo. Se o calor não for retirado na mesma velocidade em que é gerado, a temperatura do chip sobe até ele se proteger, reduzindo a frequência (o famoso *thermal throttling*) e ficando mais lento.",
    analogy: "Pense numa panela no fogo: o fogo (o chip) não para de mandar energia. Se ninguém tira esse calor, a água da panela esquenta até ferver. O water cooler é quem fica tirando o calor da panela o tempo todo.",
    example: "No nosso exemplo, a CPU gera 250 W e o circuito a mantém em cerca de **51 °C**, com a água entre **30 °C** (saindo do radiador) e **32,4 °C** (saindo do bloco).",
    deep: "Watt é joule por segundo: é uma *taxa* de energia. Em regime permanente, o calor gerado é igual ao calor retirado, e as temperaturas param de subir. O caminho do calor é: chip → base de cobre (condução) → água (convecção) → radiador → ar. Cada etapa tem uma \"resistência térmica\"; quanto menor a soma, mais frio fica o chip para a mesma potência.",
    mistake: "Calor e temperatura não são a mesma coisa. Calor é energia em trânsito (aqui medido em W, uma taxa); temperatura é o \"estado\" do corpo. Um chip pode gerar muito calor e ficar frio, se o calor sair rápido.",
    curious: "Os chips modernos medem a própria temperatura com sensores internos e reduzem a frequência sozinhos quando passam de cerca de 95–100 °C. No simulador usamos 99 °C como limite didático.",
    think: { q: "Se o chip gera 250 W e o sistema só consegue retirar 200 W, o que acontece com a temperatura do chip?", groups: [["sobe", "aument", "esquent", "cresce"]], need: 1, model: "Ela sobe até um novo equilíbrio mais quente, ou até o chip reduzir a carga (throttling)." },
    see: [{ label: "Tela 2 do modo apresentação", href: "#apresentacao/2" }, { label: "Bancada (carga da CPU)", href: "#bancada" }],
  },
  {
    id: "agua-ar", chapter: 1, title: "Por que água e não ar", screens: [2],
    keys: ["agua e ar", "por que agua", "por que liquido", "ar", "3500", "3.500", "capacidade termica", "rho cp", "ρcp", "air cooler", "refrigeracao a ar"],
    oneLiner: "A água carrega cerca de 3.500 vezes mais calor por volume do que o ar.",
    simple: "Para levar calor embora, o fluido precisa \"guardar\" energia enquanto viaja. Isso depende de duas coisas: quanta massa cabe num volume (ρ) e quanta energia cada quilo guarda por grau (o calor específico, cp). Na água o produto **ρ·cp** é enorme comparado ao do ar.",
    analogy: "Carregar calor é como carregar areia: a água é um caminhão e o ar é um carrinho de mão. Para levar a mesma carga com o ar, você precisa de muito mais viagens, ou seja, muito mais vazão (e ventoinhas barulhentas).",
    example: "1 litro de água aquecendo 1 K guarda cerca de **4,2 kJ**; 1 litro de ar guarda cerca de **1,2 J**. Para tirar 250 W com ΔT de 2,4 K, a água precisa de 1,5 L/min; o ar precisaria de algo como **5.000 L/min**.",
    deep: "ρ·cp da água ≈ 994 × 4.178 ≈ 4,16 MJ/(m³·K); do ar ≈ 1,2 × 1.005 ≈ 1,2 kJ/(m³·K): razão ≈ 3.500. Pelo balanço de energia Q̇ = ρ·Q·cp·ΔT, para o mesmo calor e o mesmo ΔT, a vazão necessária é inversamente proporcional a ρ·cp. Além disso, líquidos têm coeficiente de convecção bem maior que gases.",
    mistake: "A água não é \"mais fria\" que o ar. A vantagem dela é a capacidade de carregar calor, não a temperatura.",
    curious: "Mesmo no water cooler o calor termina no ar: o radiador só move o ponto de troca para um lugar com mais área e ventoinhas maiores.",
    think: { q: "Para levar o mesmo calor com o mesmo aumento de temperatura, quem precisa de mais vazão: o ar ou a água?", groups: [["ar"]], need: 1, model: "O ar: ele guarda muito menos energia por volume, então precisa de muito mais vazão." },
    see: [{ label: "Tela 2 do modo apresentação", href: "#apresentacao/2" }],
  },
  {
    id: "circuito", chapter: 1, title: "O circuito fechado", screens: [3],
    keys: ["circuito", "componentes", "pecas", "como funciona", "bomba empurra", "reservatorio", "radiador", "bloco", "mangueira", "ventoinha", "ventoinhas", "fechado"],
    oneLiner: "A mesma água dá voltas: a bomba empurra, os blocos aquecem a água e o radiador a esfria.",
    simple: "São cinco passos em sequência: **1)** a bomba empurra a água; **2)** o bloco da CPU, com microcanais, recebe o calor; **3)** o bloco da GPU recebe mais calor; **4)** o radiador e as ventoinhas jogam o calor no ar; **5)** o reservatório devolve a água à bomba. E tudo recomeça.",
    analogy: "É o sistema circulatório: a bomba é o coração, a água é o sangue, os blocos são os músculos que esquentam e o radiador é a pele que solta o calor para o ambiente.",
    example: "Na bancada: a água sai do radiador a **30 °C**, ganha **2,4 K** no bloco da CPU (com GPU a 0 W) e chega a **32,4 °C** ao radiador, que a devolve a 30 °C. Mangueira de **10 mm** de diâmetro e **1,2 m** de comprimento.",
    deep: "Como os componentes estão em série, a vazão mássica é a mesma em todo o circuito (continuidade). A bomba precisa vencer a soma de todas as perdas. O reservatório ajuda a encher o circuito, a tirar o ar e a acomodar a dilatação da água. Os sensores ficam em pontos estratégicos: S1 (vazão) na saída da bomba, S2 (água quente) depois dos blocos, S3 (água fria) depois do radiador e S4 (rotação) na bomba.",
    mistake: "A bomba não \"gasta\" água: é sempre a mesma água girando. Ela só repõe a energia que a água perde por atrito no caminho.",
    curious: "No modelo 3D, a água muda de cor conforme esquenta, e dá para clicar em cada peça ou usar a vista explodida.",
    think: { q: "Num circuito em série, se a vazão na bomba é 1,5 L/min, qual é a vazão no radiador?", groups: [["1,5", "1.5", "mesma", "igual"]], need: 1, model: "A mesma, 1,5 L/min: a água que passa na bomba é a mesma que passa no radiador." },
    see: [{ label: "Tela 3 (circuito em 3D)", href: "#apresentacao/3" }, { label: "Modelo 3D no Estudo", href: "#modelo3d" }],
  },

  // ---------------- 2. O fluido ----------------
  {
    id: "massa-especifica", chapter: 2, title: "Massa específica (ρ)", screens: [4],
    keys: ["massa especifica", "densidade", "rho", "ρ", "kg/m3", "994"],
    oneLiner: "Massa específica é quanta massa cabe em um volume: ρ = m/V.",
    simple: "A massa específica diz o quanto um fluido é \"pesado\" para o seu tamanho. Água a 35 °C tem **ρ ≈ 994 kg/m³**: um metro cúbico (mil litros) pesa quase uma tonelada.",
    analogy: "Uma caixa cheia de algodão e a mesma caixa cheia de areia: o volume é igual, mas a areia tem muito mais massa. A areia tem massa específica maior.",
    example: "ρ aparece em quase todas as contas do trabalho: no Reynolds (ρVD/μ), na pressão dinâmica ρV²/2 das perdas, na vazão mássica ṁ = ρQ = 0,0249 kg/s e no calor transportado.",
    deep: "A água tem a maior massa específica perto de 4 °C (cerca de 1.000 kg/m³) e fica um pouco menos densa quando esquenta. Como a pressão no circuito é de poucos kPa, ρ praticamente não muda com a pressão: tratamos a água como **incompressível**.",
    mistake: "Massa específica não é peso específico: peso específico é γ = ρ·g, em N/m³.",
    think: { q: "Se você mistura glicol na água, a massa específica tende a subir ou descer?", groups: [["sobe", "aument", "maior"]], need: 1, model: "Sobe um pouco: a mistura com 30 % de propilenoglicol tem cerca de 1.025 kg/m³." },
    see: [{ label: "Tela 4 do modo apresentação", href: "#apresentacao/4" }, { label: "Conceitos no Estudo", href: "#escoamento" }],
  },
  {
    id: "viscosidade", chapter: 2, title: "Viscosidade (μ)", screens: [4],
    keys: ["viscosidade", "viscoso", "dinamica", "mu", "μ", "atrito interno", "pa s", "pascal segundo", "0,72", "cinematica", "ν"],
    oneLiner: "Viscosidade é o atrito interno do fluido: a resistência das camadas a deslizar umas sobre as outras.",
    simple: "Fluidos \"grossos\" como o mel têm viscosidade alta; fluidos \"finos\" como a água têm viscosidade baixa. Água a 35 °C: **μ ≈ 0,72 mPa·s**. Em líquidos, a viscosidade **cai quando a temperatura sobe**: de 1,00 mPa·s a 20 °C para 0,47 mPa·s a 60 °C.",
    analogy: "Tente puxar mel e água por um canudinho: com o mel você faz muito mais força. Essa força extra é a viscosidade trabalhando contra você, e a bomba sente a mesma coisa.",
    example: "Com água (0,72 mPa·s) o Reynolds na mangueira é 4.394. Com 30 % de glicol (1,6 mPa·s), a viscosidade mais que dobra, o Reynolds cai e a bomba entrega menos vazão.",
    deep: "Dinâmica (μ, em Pa·s) e cinemática (ν = μ/ρ, em m²/s) são duas formas de medir: água a 35 °C tem ν ≈ 7,24 × 10⁻⁷ m²/s. Em líquidos, μ cai com a temperatura porque a agitação térmica ajuda as moléculas a vencer as forças de coesão. Em gases é o contrário: μ sobe com a temperatura. 1 mPa·s = 1 cP (centipoise).",
    mistake: "No circuito a água varia só cerca de 2,4 K, então μ quase não muda durante a operação. O efeito grande aparece quando se troca o fluido.",
    curious: "A água a 20 °C tem quase exatamente 1 mPa·s, um bom número de referência para guardar.",
    think: { q: "Se a viscosidade aumenta, o Reynolds aumenta ou diminui?", groups: [["diminu", "cai", "menor", "reduz", "baixa"]], need: 1, model: "Diminui: μ está no denominador de Re = ρVD/μ." },
    see: [{ label: "Tela 4 (gráfico da viscosidade)", href: "#apresentacao/4" }, { label: "Bancada: trocar o fluido", href: "#bancada" }],
  },
  {
    id: "glicol", chapter: 2, title: "Água destilada × glicol", screens: [4],
    keys: ["glicol", "propilenoglicol", "anticongelante", "trocar o fluido", "outro fluido", "agua destilada", "destilada", "corrosao", "aditivo"],
    oneLiner: "Glicol protege o circuito, mas deixa o fluido mais viscoso e pior para carregar calor.",
    simple: "Muitos water coolers usam **água destilada** (sem minerais, para não formar depósitos) ou água com **glicol**, que evita congelamento e corrosão. O preço do glicol: a viscosidade mais que dobra e o calor específico cai.",
    analogy: "É como trocar um suco ralo por um suco grosso: protege mais (tem \"conservante\"), mas é mais difícil de puxar pelo canudo.",
    example: "Água + 30 % propilenoglicol no modelo: ρ = 1.025 kg/m³, **μ = 1,6 mPa·s** (contra 0,72) e **cp = 3.800 J/(kg·K)** (contra 4.178). Resultado: menos vazão, Reynolds menor, perda maior e a água esquenta mais nos blocos.",
    deep: "Três efeitos somados: μ maior → Re menor e fator de atrito maior; perdas maiores → o ponto de operação desce na curva da bomba (menos Q); cp menor e Q menor → ΔT = Q̇/(ṁ·cp) maior. No modelo, a perda dos componentes também cresce com μ^0,25.",
    mistake: "Água da torneira não é boa ideia: os minerais formam depósitos nos microcanais e aumentam a corrosão entre metais diferentes.",
    see: [{ label: "Bancada: escolha o fluido", href: "#bancada" }],
  },

  // ---------------- 3. Como a água escoa ----------------
  {
    id: "vazao", chapter: 3, title: "Vazão (Q)", screens: [5],
    keys: ["vazao", "q = v", "q=va", "v a", "litro", "litros", "l/min", "volumetrica", "massica", "ṁ"],
    oneLiner: "Vazão é quanto volume passa por um ponto a cada segundo: Q = V·A.",
    simple: "A vazão diz quantos litros de água passam por um ponto do circuito por unidade de tempo. No nosso exemplo, com a bomba a 100 %, são **1,5 L/min**. Ela depende da velocidade da água (V) e da área do tubo (A).",
    analogy: "É como contar carros passando por um pedágio: a vazão é quantos carros passam por minuto. Uma rua larga com carros lentos pode ter a mesma vazão de uma rua estreita com carros rápidos.",
    example: "1,5 L/min ÷ 60.000 = **2,5 × 10⁻⁵ m³/s**. A mangueira de 10 mm tem A = πD²/4 = 7,854 × 10⁻⁵ m². Então V = Q/A ≈ **0,318 m/s**. A vazão mássica é ṁ = ρQ ≈ 0,0249 kg/s.",
    deep: "Vazão volumétrica Q (m³/s) e mássica ṁ = ρQ (kg/s). Para conversões: 1 L = 10⁻³ m³ e 1 min = 60 s, então L/min ÷ 60.000 = m³/s. A vazão do circuito não é escolhida diretamente: ela resulta do encontro da curva da bomba com a curva do sistema.",
    mistake: "Vazão não é velocidade: a vazão é a mesma em todo o circuito, mas a velocidade muda conforme a área.",
    think: { q: "Se a área do tubo dobra e a vazão continua igual, o que acontece com a velocidade?", groups: [["metade", "cai", "diminu", "menor"]], need: 1, model: "Cai pela metade: V = Q/A." },
    see: [{ label: "Tela 5 do modo apresentação", href: "#apresentacao/5" }, { label: "Escoamento no Estudo", href: "#escoamento" }],
  },
  {
    id: "continuidade", chapter: 3, title: "Continuidade", screens: [5, 6],
    keys: ["continuidade", "conservacao da massa", "v1 a1", "area menor", "acelera", "estreita", "estreitamento"],
    oneLiner: "A massa que entra é a massa que sai: onde a área diminui, a água acelera.",
    simple: "A equação da continuidade é a conservação da massa: a água não aparece nem some no caminho. Com água (incompressível), **V₁A₁ = V₂A₂**: se o tubo afina, a água precisa andar mais rápido para passar a mesma quantidade.",
    analogy: "Apertar a ponta da mangueira do jardim: a área de saída diminui e o jato sai mais rápido. A quantidade de água por segundo é a mesma.",
    example: "Nos microcanais do bloco a área total é **4,0 × 10⁻⁵ m²**, cerca de metade da mangueira. Por isso a água acelera de **0,318** para cerca de **0,625 m/s**.",
    deep: "Forma geral: ρ₁V₁A₁ = ρ₂V₂A₂ (vazão mássica constante em regime permanente). Com ρ constante, vira Q constante. Num circuito fechado em série, isso garante a mesma vazão em todos os componentes.",
    mistake: "Continuidade não diz que a pressão aumenta onde a área diminui. Pelo contrário: onde a velocidade sobe, a pressão estática tende a cair (Bernoulli).",
    think: { q: "Se a área cai para um quarto, quantas vezes a velocidade aumenta?", groups: [["4", "quatro", "quadruplica"]], need: 1, model: "Quatro vezes: V₂ = V₁·A₁/A₂." },
    see: [{ label: "Tela 5 do modo apresentação", href: "#apresentacao/5" }],
  },
  {
    id: "reynolds", chapter: 3, title: "Número de Reynolds", screens: [5, 6],
    keys: ["reynolds", "re", "numero de reynolds", "inercia", "adimensional", "laminar", "turbulento", "transicao", "regime", "2300", "2.300", "4000", "4.000", "4394", "4.394"],
    oneLiner: "Reynolds compara inércia com viscosidade e diz se o escoamento é organizado ou agitado.",
    simple: "O número de Reynolds é Re = ρVD/μ. Ele não tem unidade. Quando é **baixo** (abaixo de 2.300), a viscosidade manda e a água escoa em camadas organizadas: **laminar**. Quando é **alto** (acima de 4.000), a inércia manda e aparecem redemoinhos: **turbulento**. Entre os dois fica a **transição**.",
    analogy: "Pense numa multidão saindo de um estádio. Andando devagar, todo mundo segue em filas organizadas (laminar). Correndo, as pessoas se esbarram e trocam de lugar o tempo todo (turbulento).",
    example: "Na mangueira: Re = 994 × 0,318 × 0,010 / 0,72 × 10⁻³ ≈ **4.394**, turbulento, mas perto da transição. Com a bomba a 70 %, o Re cai para cerca de **3.100**, na transição.",
    deep: "Re = forças de inércia / forças viscosas = ρVD/μ = VD/ν. Os limites 2.300 e 4.000 valem para tubos (Çengel e Cimbala). O regime define o fator de atrito: f = 64/Re no laminar; Blasius (f = 0,316/Re^0,25) no turbulento liso. No exemplo, f ≈ 0,0388.",
    mistake: "Turbulento não quer dizer \"bagunçado e ruim\": ele mistura melhor e troca mais calor, mas custa mais perda de carga.",
    curious: "Num microcanal do bloco (Dₕ = 0,8 mm) o Re fica perto de 690, ou seja, laminar, mesmo com a água mais rápida.",
    think: { q: "Se a bomba gira mais devagar e a velocidade cai, o Reynolds sobe ou desce?", groups: [["desce", "cai", "diminu", "menor", "baixa"]], need: 1, model: "Desce: V está no numerador. A 70 %, vai de 4.394 para cerca de 3.100." },
    see: [{ label: "Tela 5 (painel de Reynolds)", href: "#apresentacao/5" }, { label: "Escoamento no Estudo", href: "#escoamento" }],
  },
  {
    id: "perfil", chapter: 3, title: "Perfil de velocidade e parede", screens: [6],
    keys: ["perfil", "parabolico", "parabola", "achatado", "nao escorregamento", "escorregamento", "parede", "aderencia", "camada limite"],
    oneLiner: "A água para na parede e corre mais no centro; o formato dessa diferença depende do regime.",
    simple: "Dentro do tubo, a água não anda toda na mesma velocidade. Encostada na parede ela fica **parada** (condição de não escorregamento) e no centro anda mais rápido. No **laminar** o perfil é uma **parábola**; no **turbulento** ele é **achatado**, porque os redemoinhos misturam as camadas.",
    analogy: "Um rio: perto das margens a água quase não anda; no meio a correnteza é forte. Num rio calmo essa diferença é suave; numa corredeira, a água do meio se mistura e quase toda a seção anda junto.",
    example: "No laminar, o centro anda a **2×** a velocidade média. No turbulento, só cerca de **1,2×**. Na nossa mangueira (Re ≈ 4.394) o perfil é achatado. No modelo 3D, o perfil acima da mangueira muda ao vivo com o Re.",
    deep: "Não escorregamento: o fluido junto à parede tem a velocidade da parede (zero num tubo parado). O gradiente de velocidade ali gera a tensão de cisalhamento τ = μ·du/dy, que é a origem física da perda de carga por atrito.",
    mistake: "Velocidade média não é velocidade máxima: o V = Q/A é a média na seção.",
    think: { q: "Na parede do tubo, qual é a velocidade da água?", groups: [["zero", "parad", "nula", "nenhuma"]], need: 1, model: "Zero: é a condição de não escorregamento." },
    see: [{ label: "Tela 6 (corte do bloco em 3D)", href: "#apresentacao/6" }],
  },
  {
    id: "microcanais", chapter: 3, title: "Microcanais do bloco", screens: [6],
    keys: ["microcanal", "microcanais", "bloco da cpu", "aletas", "canais", "0,625", "diametro hidraulico", "dh"],
    oneLiner: "Muitos canais finos dão muita área de contato para o calor passar para a água.",
    simple: "O bloco da CPU tem uma base de cobre cheia de canais estreitos. A água passa por eles encostando numa área enorme de metal, e é essa área que faz o calor passar bem. Como a área de passagem é menor, a água acelera.",
    analogy: "É como secar a louça: um pano dobrado seca pouco; o mesmo pano aberto, com mais área encostando, seca muito mais rápido.",
    example: "No modelo: **40 canais de 0,5 × 2 mm**, área total 4,0 × 10⁻⁵ m² → V ≈ **0,625 m/s**. Cada canal tem Dₕ = 4A/P = **0,8 mm**, então Re ≈ **690**: laminar dentro do canal.",
    deep: "Diâmetro hidráulico Dₕ = 4A/P (área sobre perímetro molhado) permite usar Reynolds e fator de atrito em seções não circulares. Canais finos aumentam a área de troca e o coeficiente de convecção, mas concentram a maior perda de carga do circuito: o bloco sozinho tem 1.200 Pa dos 2.086 Pa.",
    mistake: "O perfil achatado da tela 6 é o da mangueira; dentro de um microcanal o escoamento é laminar.",
    see: [{ label: "Tela 6 (corte do bloco)", href: "#apresentacao/6" }, { label: "Falha: microcanais entupidos", href: "#falhas" }],
  },

  // ---------------- 4. Perdas de carga e a bomba ----------------
  {
    id: "perda-distribuida", chapter: 4, title: "Perda distribuída (atrito na mangueira)", screens: [7],
    keys: ["perda de carga", "perdas de carga", "perda", "perdas", "perda distribuida", "distribuida", "darcy", "fator de atrito", "f l/d", "atrito na mangueira", "blasius", "234", "235"],
    oneLiner: "É a pressão que a água perde por atrito ao longo dos trechos retos.",
    simple: "Enquanto a água percorre a mangueira, o atrito com a parede vai \"comendo\" um pouco da pressão. Essa perda cresce com o **comprimento**, com a **velocidade** e quando o tubo é mais **fino**. Fórmula: **Δp = f · (L/D) · ρV²/2**.",
    analogy: "Arrastar a mão na parede de um corredor enquanto anda: quanto mais comprido o corredor e mais rápido você anda, mais atrito você sente. Num corredor estreito, pior ainda.",
    example: "ρV²/2 = 994 × 0,318² / 2 ≈ 50,4 Pa. Com f = 0,0388 e L/D = 1,2/0,010 = 120: Δp ≈ 0,0388 × 120 × 50,4 ≈ **234,5 Pa**.",
    deep: "Equação de Darcy-Weisbach. O fator de atrito f depende do regime: 64/Re no laminar; no turbulento liso, Blasius f = 0,316/Re^0,25 (vale até Re ≈ 10⁵). No site, a transição é interpolada entre os dois. Como Δp ∝ V², dobrar a vazão quase quadruplica a perda.",
    mistake: "Não confundir f (fator de atrito de Darcy) com o fator de Fanning, que é 4 vezes menor.",
    think: { q: "Se você dobrar o comprimento da mangueira, o que acontece com a perda distribuída?", groups: [["dobra", "dobro", "2x", "duas vezes", "2 vezes"]], need: 1, model: "Dobra: Δp é proporcional a L." },
    see: [{ label: "Tela 7 do modo apresentação", href: "#apresentacao/7" }, { label: "Escoamento no Estudo", href: "#escoamento" }],
  },
  {
    id: "perda-localizada", chapter: 4, title: "Perda localizada e nos componentes", screens: [7],
    keys: ["perda localizada", "localizada", "singular", "coeficiente k", "soma dos k", "σk", "curvas", "conexoes", "componentes", "bloco e radiador", "1600", "1.600", "77", "onde perde", "maior perda"],
    oneLiner: "Curvas, conexões e componentes \"roubam\" pressão em pontos específicos, e é ali que está a maior parte da perda.",
    simple: "Além do atrito nos trechos retos, cada curva, conexão e componente atrapalha o escoamento num ponto. Isso é a perda **localizada**: **Δp = ΣK · ρV²/2**. E os componentes (bloco e radiador) são os grandes vilões: concentram cerca de **77 %** da perda total.",
    analogy: "Numa viagem de carro, a estrada reta gasta um pouco de combustível o tempo todo (distribuída), mas cada lombada, curva fechada e pedágio faz você frear e acelerar (localizada). E o centro da cidade (o bloco) é o trecho mais lento de todos.",
    example: "Conexões e curvas: ΣK = 5,0 → 5 × 50,4 ≈ **251,8 Pa**. Componentes: bloco **1.200 Pa** + radiador **400 Pa** = **1.600 Pa**. Total: 234,5 + 251,8 + 1.600 ≈ **2.086 Pa**.",
    deep: "K é um coeficiente adimensional de catálogo para cada acessório. A perda dos componentes no modelo é proporcional a Q² (comportamento turbulento típico), corrigida por μ^0,25 quando muda o fluido, e multiplicada por 5 na falha de entupimento. 1.600/2.086 ≈ 0,77.",
    mistake: "Encurtar a mangueira ajuda pouco: o que mais pesa é o bloco e o radiador.",
    think: { q: "Para diminuir a perda total do nosso circuito, o que adianta mais: trocar a mangueira ou escolher um bloco com menos perda?", groups: [["bloco", "componente"]], need: 1, model: "O bloco: os componentes têm cerca de 77 % da perda; a mangueira, só uns 11 %." },
    see: [{ label: "Curvas e divisão da perda", href: "#curvas" }, { label: "Tela 7", href: "#apresentacao/7" }],
  },
  {
    id: "bomba", chapter: 4, title: "A bomba e o ponto de operação", screens: [7, 12],
    keys: ["bomba", "curva da bomba", "curva do sistema", "ponto de operacao", "shutoff", "intersecao", "cruzam", "2086", "2.086", "pressao da bomba"],
    oneLiner: "A vazão do circuito é onde a pressão que a bomba dá empata com a pressão que o circuito perde.",
    simple: "A bomba tem uma **curva**: quanto mais vazão ela entrega, menos pressão consegue dar. O circuito tem outra **curva**: quanto mais vazão passa, mais pressão ele perde. As duas se cruzam num único ponto, o **ponto de operação**. É ali que o sistema \"decide\" sozinho a vazão.",
    analogy: "Alguém empurrando um carrinho morro acima: quanto mais rápido quer ir, menos força sobra. O morro (o circuito) exige mais força quanto mais rápido se vai. A velocidade final é onde a força de quem empurra empata com o que o morro pede.",
    example: "Bomba a 100 %: no máximo **2.781 Pa** com a saída fechada e **3,0 L/min** sem nenhuma resistência. Cruzando com o circuito: **1,5 L/min e 2.086 Pa**. Confira: 2.781 − 309 × 1,5² ≈ 2.086.",
    deep: "No modelo, Δp_bomba = A·n² − B·Q² (A = 2.781 Pa, B = A/3,0²), com n a rotação relativa. A curva do sistema é Δp_sis(Q) = distribuída + localizada + componentes, quase ∝ Q². O ponto é achado numericamente (bisseção). Reduzir n abaixa a curva da bomba, e o ponto desce pela curva do sistema.",
    mistake: "A bomba não \"escolhe\" a vazão nem a pressão sozinha: quem decide é o encontro das duas curvas.",
    think: { q: "Se o circuito ficar mais \"apertado\" (por exemplo, entupimento), a vazão no ponto de operação sobe ou desce?", groups: [["desce", "cai", "diminu", "menor", "baixa"]], need: 1, model: "Desce: a curva do sistema fica mais inclinada e cruza a da bomba numa vazão menor." },
    see: [{ label: "Curvas no Estudo", href: "#curvas" }, { label: "Tela 7", href: "#apresentacao/7" }],
  },
  {
    id: "semelhanca", chapter: 4, title: "Leis de semelhança e a bomba a 70 %", screens: [12],
    keys: ["semelhanca", "afinidade", "leis de semelhanca", "n ao cubo", "70", "70 %", "bomba a 70", "rotacao menor", "economia"],
    oneLiner: "Girando a bomba mais devagar: vazão ∝ n, pressão ∝ n², potência ∝ n³.",
    simple: "Quando a rotação da bomba muda, três coisas mudam em proporções diferentes: a **vazão** cai na mesma proporção, a **pressão** cai com o quadrado e a **potência** cai com o cubo. Por isso girar um pouco mais devagar economiza muita energia.",
    analogy: "Andar de bicicleta: pedalar 30 % mais devagar não cansa só 30 % menos; cansa muito menos, porque o esforço contra o vento cresce rápido com a velocidade.",
    example: "Com n = 0,7: vazão ×0,7 → **≈1,05 L/min**; pressão ×0,49 → **≈1.020 Pa**; potência ×0,343 → **≈0,018 W**. O ΔT da água sobe de 2,4 para **≈3,4 K** e a CPU esquenta só cerca de **+1 K**.",
    deep: "Leis de semelhança (afinidade) para a mesma bomba e fluido: Q₂/Q₁ = n₂/n₁; Δp₂/Δp₁ = (n₂/n₁)²; P₂/P₁ = (n₂/n₁)³. Valem bem quando a curva do sistema é ∝ Q² (atrito turbulento). No site o ponto exato vem do cruzamento das curvas, e o fator de atrito muda com o Re, então os números diferem um pouco (Re ≈ 3.094 em vez de 3.076).",
    mistake: "−30 % de rotação não significa −30 % de potência: é −65 %.",
    think: { q: "Se a rotação cai para metade, a potência hidráulica cai para quanto?", groups: [["1/8", "oitavo", "12,5", "0,125", "8 vezes"]], need: 1, model: "Para 1/8 (0,5³ = 0,125)." },
    see: [{ label: "Tela 12 (botões 100 % e 70 %)", href: "#apresentacao/12" }, { label: "Comparar ensaios no Controle", href: "#controle" }],
  },
  {
    id: "potencia", chapter: 4, title: "Potência hidráulica e altura manométrica", screens: [7, 11],
    keys: ["potencia", "potencia hidraulica", "0,052", "altura manometrica", "head", "rendimento", "consumo", "eletrica", "watts da bomba"],
    oneLiner: "A bomba entrega Pₕ = Δp·Q à água: no nosso caso, só 0,052 W.",
    simple: "A potência hidráulica é a energia por segundo que a bomba realmente passa para a água: **Pₕ = Δp · Q**. No exemplo é só **0,052 W**. A bomba consome bem mais energia elétrica do que isso, porque o motor e o rotor têm perdas.",
    analogy: "Para encher um balde de água no alto da escada, o trabalho útil é só subir a água. Mas você gasta muito mais energia, porque também carrega o próprio corpo. A bomba é parecida: a parte útil é pequena perto do consumo total.",
    example: "Pₕ = 2.086 Pa × 2,5 × 10⁻⁵ m³/s ≈ **0,052 W**. Altura manométrica: H = Δp/(ρg) = 2.086 / (994 × 9,81) ≈ **0,214 m**: é como se a bomba levantasse a água 21 cm.",
    deep: "Rendimento η = Pₕ / P_elétrica. Em bombas pequenas de PC o rendimento é baixo, e quase toda a energia elétrica vira calor no motor (que acaba na própria água). Altura manométrica H = Δp/(ρg) expressa a pressão como \"metros de coluna de fluido\".",
    mistake: "0,052 W não é o consumo da bomba: é só a parte que vira energia de pressão na água.",
    think: { q: "Se a vazão e a perda dobrarem ao mesmo tempo, a potência hidráulica fica quantas vezes maior?", groups: [["4", "quatro", "quadruplica"]], need: 1, model: "Quatro vezes: Pₕ = Δp·Q, e os dois dobraram." },
    see: [{ label: "Tela 11 (resolução, item c)", href: "#apresentacao/11" }, { label: "Memória de cálculo", href: "#bancada" }],
  },

  // ---------------- 5. Calor, sensores e controle ----------------
  {
    id: "calor-agua", chapter: 5, title: "Quanto calor a água leva (ΔT)", screens: [11, 14],
    keys: ["delta t", "δt", "ΔT", "2,4", "m cp", "ṁ cp", "calor especifico", "cp", "balanco de energia", "aquecimento da agua", "quanto esquenta"],
    oneLiner: "Q̇ = ṁ·cp·ΔT: quanto mais vazão, menos a água esquenta para levar o mesmo calor.",
    simple: "A água entra no bloco fria e sai mais quente. Esse aumento, o **ΔT**, depende do calor recebido e de quanta água passa. Com muita vazão, cada pedacinho de água esquenta pouco; com pouca vazão, esquenta muito.",
    analogy: "Dividir uma pizza: se 2 pessoas comem uma pizza inteira, cada uma come muito; se 10 pessoas dividem, cada uma come pouco. O calor é a pizza; os quilos de água que passam são as pessoas.",
    example: "ṁ = 994 × 2,5 × 10⁻⁵ ≈ 0,0249 kg/s. ΔT = Q̇/(ṁ·cp) = 250 / (0,0249 × 4.178) ≈ **2,4 K**. Com a bomba a 70 % (≈1,05 L/min), ΔT ≈ **3,4 K**.",
    deep: "Balanço de energia num volume de controle em regime permanente: Q̇ = ṁ·cp·(T_saída − T_entrada). ΔT é inversamente proporcional à vazão, então aumentar a vazão tem retorno decrescente: dobrar Q só corta o ΔT pela metade, e a temperatura do chip depende mais do radiador e da base de cobre do que de ΔT tão pequenos.",
    mistake: "ΔT pequeno não quer dizer chip frio: é só quanto a água esquenta ao passar. A temperatura do chip depende também da água fria, que é definida pelo radiador.",
    think: { q: "Se a vazão cai pela metade e o calor é o mesmo, o ΔT da água dobra, cai pela metade ou fica igual?", groups: [["dobra", "dobro", "2x", "duas vezes"]], need: 1, model: "Dobra: ΔT = Q̇/(ṁ·cp), e ṁ caiu pela metade." },
    see: [{ label: "Tela 11 (item d)", href: "#apresentacao/11" }, { label: "Bancada", href: "#bancada" }],
  },
  {
    id: "radiador", chapter: 5, title: "Radiador e ventoinhas", screens: [3, 9],
    keys: ["radiador", "ventoinha", "ventoinhas", "ar ambiente", "fan", "fans", "trocador de calor", "temperatura da agua fria", "30 °c", "25 °c"],
    oneLiner: "O radiador passa o calor da água para o ar; as ventoinhas aumentam essa troca.",
    simple: "O radiador é um trocador de calor: a água quente passa por tubos finos cheios de aletas e o ar atravessa as aletas, levando o calor embora. As ventoinhas forçam mais ar a passar. Quanto melhor o radiador, mais perto da temperatura do ambiente a água volta.",
    analogy: "É o radiador do carro, ou soprar uma sopa quente: o vento leva o calor da superfície embora, e quanto mais forte o sopro, mais rápido esfria.",
    example: "No modelo, com ventoinhas a 100 % o radiador troca cerca de **50 W por kelvin** de diferença. Com 250 W e ar a **25 °C**: 250/50 = 5 K, então a água fria fica em **30 °C**.",
    deep: "Modelo didático: Q̇ = G·(T_água − T_amb), com condutância G = 12 + 38·(ventoinha)^0,7 W/K. É a temperatura da água fria (definida pelo radiador) mais o ΔT dos blocos e a resistência do bloco que definem a temperatura do chip. Por isso as ventoinhas pesam muito na temperatura final.",
    mistake: "A água nunca volta mais fria que o ar ambiente num water cooler comum: o limite é a temperatura do ar.",
    think: { q: "Se o ar do ambiente esquentar de 25 para 30 °C, a água fria esquenta, esfria ou fica igual?", groups: [["esquent", "sobe", "aument", "mais quente"]], need: 1, model: "Esquenta: a água volta sempre alguns kelvins acima do ar ambiente." },
    see: [{ label: "Bancada: PWM das ventoinhas", href: "#bancada" }],
  },
  {
    id: "sensores", chapter: 5, title: "Sensores S1 a S4", screens: [8, 9],
    keys: ["sensor", "sensores", "s1", "s2", "s3", "s4", "ntc", "termistor", "hall", "turbina", "tacometro", "rpm", "fluxometro", "medidor de vazao"],
    oneLiner: "Medir vazão, temperaturas e rotação é o que permite controlar o sistema e perceber falhas.",
    simple: "**S1** mede a vazão (uma turbina com sensor Hall gera pulsos proporcionais à vazão). **S2** e **S3** medem a temperatura da água quente e da fria (termistores NTC de 10 kΩ). **S4** mede a rotação da bomba (tacômetro, 2 pulsos por volta). A CPU e a GPU têm sensores internos lidos pela placa-mãe.",
    analogy: "São os sinais vitais de um paciente: pulso (rotação), pressão (vazão) e temperatura. Um médico não confia em um só; olha o conjunto.",
    example: "Leituras de referência: S1 = **1,50 L/min**, S2 = **32,4 °C**, S3 = **30,0 °C**, S4 = **4.800 rpm**. ΔT = S2 − S3 = 2,4 K.",
    deep: "NTC: resistência cai quando a temperatura sobe; lido por divisor resistivo + ADC do microcontrolador e convertido pela equação Beta ou de Steinhart-Hart. Sensor de fluxo: a frequência dos pulsos é f = K·Q (K da ficha técnica), contada por interrupção. Tacômetro: rpm = pulsos por minuto ÷ 2.",
    mistake: "RPM normal não garante circulação: com ar no circuito a bomba pode girar (até mais rápido) sem empurrar água. Por isso o sensor de vazão é importante.",
    think: { q: "Por que só o tacômetro (RPM) não basta para saber se a água está circulando?", groups: [["ar", "bolha", "entup", "obstru", "girar sem", "gira sem", "vazao"]], need: 1, model: "Porque a bomba pode girar sem mover água (ar ou obstrução). Só o sensor de vazão mede a circulação." },
    see: [{ label: "Tela 8 do modo apresentação", href: "#apresentacao/8" }, { label: "Controle no Estudo", href: "#controle" }],
  },
  {
    id: "pwm", chapter: 5, title: "PWM e duty cycle", screens: [8],
    keys: ["pwm", "duty", "duty cycle", "ciclo de trabalho", "25 khz", "25 quilohertz", "4 fios", "quatro fios", "modulacao", "largura de pulso"],
    oneLiner: "PWM liga e desliga o sinal muito rápido; a fração do tempo ligado comanda a rotação.",
    simple: "PWM é um sinal que fica alternando entre ligado e desligado muito rápido, **25 mil vezes por segundo**. O **duty cycle** é a porcentagem do tempo em que ele fica ligado. 70 % de duty pede cerca de 70 % da rotação (no nosso modelo, por hipótese).",
    analogy: "Acender e apagar a luz tão rápido que o olho não percebe: se ela fica acesa 70 % do tempo, o quarto parece 70 % iluminado.",
    example: "Na bancada, bomba e ventoinhas começam em **100 %**. A tela 12 mostra o que muda com a bomba a 70 %, e o painel Controle desenha a forma de onda de cada uma.",
    deep: "Padrão Intel para ventoinhas de 4 fios: terra, 12 V, tacômetro e PWM; frequência de 25 kHz (aceitável de 21 a 28 kHz), acima do que o ouvido percebe, para não chiar. O motor continua alimentado com 12 V; o PWM é só o comando. A relação real duty × rotação vem da ficha técnica e nem sempre é linear.",
    mistake: "Comando não é rotação: mandar 100 % não garante que a bomba gira. Quem confirma é o tacômetro.",
    curious: "25 kHz foi escolhido justamente por estar acima de ~20 kHz, o limite da audição humana.",
    think: { q: "Num PWM de 25 kHz com duty de 40 %, em que fração de cada período o sinal fica em nível alto?", groups: [["40", "0,4", "0.4", "2/5"]], need: 1, model: "40 % do período (16 µs de cada 40 µs)." },
    see: [{ label: "Tela 8", href: "#apresentacao/8" }, { label: "Sinal PWM no Controle", href: "#controle" }],
  },
  {
    id: "controle", chapter: 5, title: "Medir, decidir, agir", screens: [9],
    keys: ["controle", "ciclo", "malha", "medir decidir agir", "microcontrolador", "automatico", "modo automatico", "curva de controle", "realimentacao", "feedback", "controlador"],
    oneLiner: "Um controlador lê os sensores, decide e ajusta o PWM, de novo e de novo, a cada segundo.",
    simple: "O ciclo tem cinco etapas: **1)** ler os sensores; **2)** processar (média, ΔT); **3)** verificar falhas; **4)** calcular o PWM; **5)** enviar o PWM para a bomba e as ventoinhas. No modo automático, o PWM sobe quando a água esquenta.",
    analogy: "É o piloto de um carro com controle de velocidade: olha o velocímetro (mede), compara com o que quer (decide) e mexe no acelerador (age), sem parar.",
    example: "No modo automático do site: bomba = 40 % + 6 % por grau acima de 30 °C e ventoinhas = 30 % + 5 % por grau, com limites de 40–100 % e 30–100 %. A referência é a temperatura da **água**, não a da CPU.",
    deep: "É uma malha fechada (realimentação): a saída medida volta para corrigir o comando. A água muda de temperatura devagar (tem muita inércia térmica), então usar ela como referência evita que a bomba e as ventoinhas fiquem oscilando a cada pico de carga da CPU. Em controladores reais também se usa média móvel e histerese.",
    mistake: "Controlar pela temperatura da CPU, que muda em milissegundos, faria as ventoinhas subir e descer o tempo todo (barulho e desgaste).",
    think: { q: "Por que é melhor controlar a bomba pela temperatura da água do que pela da CPU?", groups: [["devagar", "lent", "oscil", "estavel", "inercia", "pico", "varia"]], need: 1, model: "Porque a água muda devagar: o controle fica estável e não oscila a cada pico de carga." },
    see: [{ label: "Tela 9 (ciclo ao vivo)", href: "#apresentacao/9" }, { label: "Controle no Estudo", href: "#controle" }],
  },

  // ---------------- 6. Falhas e o exemplo completo ----------------
  {
    id: "falhas", chapter: 6, title: "As três falhas", screens: [13],
    keys: ["falha", "falhas", "bomba parada", "parou", "ar no circuito", "bolha", "bolhas", "entupimento", "entupido", "obstrucao", "vazamento", "defeito"],
    oneLiner: "Bomba parada, ar no circuito e entupimento atrapalham a circulação de jeitos diferentes.",
    simple: "**Bomba parada:** rotação zero, vazão zero, a água para e o chip esquenta rápido. **Ar no circuito:** a bomba gira, mas \"bate\" no ar e quase não empurra água. **Entupimento:** sujeira nos microcanais aumenta muito a resistência, a vazão cai e a água esquenta mais.",
    analogy: "Bomba parada é o coração parar; ar é uma bolha no encanamento de casa (a torneira chia e sai pouca água); entupimento é a veia entupida.",
    example: "No modelo: bomba parada → 0 rpm e 0 L/min; ar → a pressão da bomba cai para **7 %** e o RPM até **sobe 6 %** (o rotor gira \"em falso\"); entupimento → a perda dos componentes fica **5×** maior.",
    deep: "Cada falha deixa uma \"assinatura\" diferente nos sensores: parada = S4 = 0 e S1 = 0; ar = S4 normal ou alto com S1 baixo; entupimento = S4 normal, S1 menor e ΔT maior. Combinar os sensores é o que permite distinguir as causas.",
    mistake: "Aumentar o PWM não conserta uma bomba parada, nem tira o ar do circuito.",
    think: { q: "Com ar no circuito, o RPM da bomba cai, sobe ou fica parecido?", groups: [["sobe", "aument", "parecid", "normal", "igual", "mesmo"]], need: 1, model: "Fica normal ou até sobe: o rotor gira no ar com menos carga, mesmo sem empurrar água." },
    see: [{ label: "Falhas no Estudo", href: "#falhas" }, { label: "Tela 13", href: "#apresentacao/13" }],
  },
  {
    id: "diagnostico", chapter: 6, title: "Diagnóstico e proteção", screens: [13, 14],
    keys: ["diagnostico", "protecao", "alerta", "alarme", "limiar", "0,5 l/min", "35 %", "reduzir carga", "reducao de carga", "falha silenciosa", "recuperacao"],
    oneLiner: "Vazão abaixo de 0,5 L/min ou RPM zero disparam alerta, PWM em 100 % e redução da carga.",
    simple: "A proposta do grupo: se a **vazão cair abaixo de 0,5 L/min** ou a **rotação for zero**, o sistema avisa, coloca bomba e ventoinhas em 100 % e **reduz a carga** do processador. Assim a falha é percebida antes do chip chegar ao limite térmico.",
    analogy: "É o alarme de fumaça: não apaga o fogo, mas avisa cedo e dá tempo de agir antes do estrago.",
    example: "Na simulação, a proteção reduz a carga para **35 %**. Depois que a falha é retirada, há **40 s** de observação térmica. Um ΔT alto isolado gera só um aviso de atenção, não um diagnóstico de entupimento.",
    deep: "Regras do site (didáticas): RPM < 1 → falha de rotação; Q < 0,5 L/min → falha de vazão; ΔT maior que max(4 K; 1,5 × esperado + 1) → atenção. A proteção térmica do chip (99 °C no modelo) continua existindo mesmo com o diagnóstico desligado. Os limiares precisariam ser validados num equipamento real.",
    mistake: "ΔT alto sozinho não confirma entupimento: pode ser só o sistema ainda se estabilizando depois de uma mudança.",
    think: { q: "Por que colocar o PWM em 100 % não resolve uma bomba parada?", groups: [["parad", "nao gira", "rotor", "quebr", "defeito", "nao responde", "comando"]], need: 1, model: "Porque o rotor não gira: o comando chega, mas a bomba não responde. A proteção só ganha tempo reduzindo a carga." },
    see: [{ label: "Tela 13 (com e sem diagnóstico)", href: "#apresentacao/13" }, { label: "Comparar ensaios", href: "#controle" }],
  },
  {
    id: "exemplo", chapter: 6, title: "O exemplo numérico completo", screens: [10, 11],
    keys: ["exemplo numerico", "resolucao", "passo a passo", "dados", "hipoteses", "conta toda", "calculo completo"],
    oneLiner: "Com os dados do relatório: Re ≈ 4.394, Δp ≈ 2.086 Pa, Pₕ ≈ 0,052 W e ΔT ≈ 2,4 K.",
    simple: "O exemplo junta tudo em quatro passos: **a)** o regime (Reynolds), **b)** as perdas, **c)** a bomba e **d)** o aquecimento da água. Os dados são hipotéticos, com valores típicos de catálogos.",
    analogy: "É como montar uma receita conferindo cada ingrediente: primeiro o tipo de escoamento, depois quanto ele \"custa\" em pressão, depois quem paga essa conta (a bomba) e por fim o que a gente ganhou (calor levado).",
    example: "**a)** V = 0,318 m/s; Re ≈ 4.394 (turbulento). **b)** 234,5 + 251,8 + 1.600 ≈ 2.086 Pa. **c)** H ≈ 0,214 m; Pₕ ≈ 0,052 W. **d)** ṁ ≈ 0,0249 kg/s; ΔT ≈ 2,4 K.",
    deep: "Dados: CPU 250 W; Q = 1,5 L/min; D = 0,010 m; L = 1,2 m; ΣK = 5,0; bloco + radiador = 1.600 Pa; água a 35 °C: ρ = 994 kg/m³, μ = 0,72 mPa·s, cp = 4.178 J/(kg·K). Hipóteses: regime permanente, fluido incompressível, tubos lisos e perdas dos componentes proporcionais a Q².",
    mistake: "Os dados do bloco e do radiador são adotados, não medidos: a apresentação deve deixar isso claro.",
    see: [{ label: "Telas 10 e 11", href: "#apresentacao/10" }, { label: "Memória de cálculo", href: "#bancada" }],
  },
  {
    id: "conclusao", chapter: 6, title: "Conclusão em quatro frases", screens: [14, 15],
    keys: ["conclusao", "concluir", "resumo geral", "o que aprendemos", "principais resultados", "mensagem final"],
    oneLiner: "Vazão leva o calor, as perdas estão nos componentes, o PWM economiza e o sensor de vazão evita falhas silenciosas.",
    simple: "**1)** A vazão define quanto calor a água transporta: 1,5 L/min mantém ΔT ≈ 2,4 K com 250 W. **2)** As perdas se concentram nos componentes: ≈ 77 % no bloco e no radiador. **3)** O PWM economiza com pouco impacto térmico: 70 % de rotação → −65 % de potência e só +1 K. **4)** O sensor de vazão evita falhas silenciosas, com diagnóstico antes do throttling.",
    analogy: "É a \"moral da história\": cada frase responde a pergunta do trabalho por um lado: transportar o calor, com pouca energia, sem barulho e com segurança.",
    example: "A pergunta do trabalho era: como garantir vazão suficiente sem desperdiçar energia na bomba nem gerar ruído? Resposta: vazão moderada, controlada por PWM e vigiada por sensor de vazão.",
    deep: "Limites do trabalho: modelo térmico simplificado, dados hipotéticos, PWM proporcional à rotação por hipótese, sem cavitação, ebulição ou desligamento real. Um próximo passo seria medir num equipamento real.",
    see: [{ label: "Tela 14", href: "#apresentacao/14" }],
  },
];

/** Glossário: termos curtos que o tutor e a página de glossário usam. */
export interface Term { term: string; def: string; concept?: string; aliases?: string[] }
export const GLOSSARY: Term[] = [
  { term: "Altura manométrica (H)", def: "Pressão da bomba expressa em metros de coluna de fluido: H = Δp/(ρg). No exemplo, ≈ 0,214 m.", concept: "potencia", aliases: ["altura manometrica"] },
  { term: "Bernoulli", def: "Conservação de energia ao longo do escoamento: p + ρV²/2 + ρgz se conserva sem perdas. As perdas de carga são justamente a energia \"perdida\" por atrito.", aliases: ["equacao de bernoulli"] },
  { term: "Calor específico (cp)", def: "Energia para aquecer 1 kg em 1 K. Água: 4.178 J/(kg·K).", concept: "calor-agua", aliases: ["calor especifico"] },
  { term: "Cavitação", def: "Formação de bolhas de vapor quando a pressão local cai abaixo da pressão de vapor; danifica rotores. O modelo do site não simula.", aliases: ["cavitacao"] },
  { term: "Condução", def: "Calor passando por um sólido, do mais quente para o mais frio: do chip para a base de cobre do bloco.", aliases: ["conducao"] },
  { term: "Continuidade", def: "Conservação da massa: ρ₁V₁A₁ = ρ₂V₂A₂.", concept: "continuidade" },
  { term: "Convecção", def: "Calor levado por um fluido em movimento: da base de cobre para a água, e do radiador para o ar.", aliases: ["conveccao"] },
  { term: "Curva da bomba", def: "Pressão que a bomba fornece para cada vazão: cai à medida que a vazão aumenta.", concept: "bomba" },
  { term: "Curva do sistema", def: "Pressão que o circuito perde para cada vazão: cresce aproximadamente com Q².", concept: "bomba" },
  { term: "Diâmetro hidráulico (Dₕ)", def: "Dₕ = 4A/P; permite usar Reynolds em seções não circulares. Microcanal 0,5 × 2 mm: 0,8 mm.", concept: "microcanais", aliases: ["diametro hidraulico"] },
  { term: "Duty cycle", def: "Fração do período em que o sinal PWM fica em nível alto.", concept: "pwm", aliases: ["ciclo de trabalho"] },
  { term: "Fator de atrito (f)", def: "Número que mede o atrito na parede: 64/Re no laminar, Blasius no turbulento. No exemplo, 0,0388.", concept: "perda-distribuida", aliases: ["fator de atrito"] },
  { term: "Incompressível", def: "Fluido cuja massa específica praticamente não muda com a pressão: hipótese válida para a água no circuito.", aliases: ["incompressivel"] },
  { term: "Laminar", def: "Escoamento em camadas organizadas, Re < 2.300; perfil parabólico.", concept: "reynolds" },
  { term: "Leis de semelhança", def: "Q ∝ n, Δp ∝ n², P ∝ n³ para a mesma bomba girando em outra rotação.", concept: "semelhanca", aliases: ["leis de afinidade"] },
  { term: "Massa específica (ρ)", def: "Massa por volume. Água a 35 °C: 994 kg/m³.", concept: "massa-especifica" },
  { term: "Microcanais", def: "Canais finos na base do bloco que aumentam a área de troca de calor.", concept: "microcanais" },
  { term: "NTC", def: "Termistor cuja resistência cai quando a temperatura sobe; usado em S2 e S3 (10 kΩ).", concept: "sensores", aliases: ["termistor"] },
  { term: "Não escorregamento", def: "Na parede, o fluido tem a velocidade da parede (zero num tubo parado).", concept: "perfil", aliases: ["nao escorregamento"] },
  { term: "Perda de carga", def: "Pressão perdida por atrito e por acessórios ao longo do circuito; a bomba precisa repor.", concept: "perda-localizada" },
  { term: "Perda distribuída", def: "Atrito nos trechos retos: Δp = f(L/D)ρV²/2.", concept: "perda-distribuida" },
  { term: "Perda localizada", def: "Perda em curvas, conexões e entradas: Δp = ΣK·ρV²/2.", concept: "perda-localizada" },
  { term: "Ponto de operação", def: "Cruzamento das curvas da bomba e do sistema: 1,5 L/min e 2.086 Pa no exemplo.", concept: "bomba" },
  { term: "Potência hidráulica", def: "Pₕ = Δp·Q, a energia por segundo entregue à água: 0,052 W no exemplo.", concept: "potencia" },
  { term: "Pressão dinâmica", def: "ρV²/2, a \"energia de movimento\" por volume; base das perdas. ≈ 50,4 Pa na mangueira.", aliases: ["pressao dinamica"] },
  { term: "PWM", def: "Modulação por largura de pulso: liga e desliga rápido para comandar a rotação. 25 kHz no padrão de 4 fios.", concept: "pwm" },
  { term: "Regime permanente", def: "Situação em que as grandezas não mudam mais com o tempo: o calor que entra é igual ao que sai.", aliases: ["regime permanente"] },
  { term: "Reynolds (Re)", def: "ρVD/μ: compara inércia e viscosidade e define o regime. 4.394 na mangueira.", concept: "reynolds" },
  { term: "Sensor Hall", def: "Sensor que detecta campo magnético; numa turbina de vazão, conta os ímãs passando e gera pulsos.", concept: "sensores", aliases: ["efeito hall"] },
  { term: "Tacômetro", def: "Saída da bomba que gera pulsos por volta (2 por volta aqui) para medir a rotação.", concept: "sensores" },
  { term: "Throttling", def: "Redução automática de frequência do chip quando ele esquenta demais.", concept: "calor", aliases: ["thermal throttling", "estrangulamento termico"] },
  { term: "Transição", def: "Faixa entre laminar e turbulento: 2.300 < Re < 4.000.", concept: "reynolds" },
  { term: "Turbulento", def: "Escoamento com redemoinhos, Re > 4.000; perfil achatado, mais mistura e mais perda.", concept: "reynolds" },
  { term: "Vazão (Q)", def: "Volume por tempo: Q = V·A. 1,5 L/min = 2,5 × 10⁻⁵ m³/s.", concept: "vazao" },
  { term: "Vazão mássica (ṁ)", def: "Massa por tempo: ṁ = ρQ ≈ 0,0249 kg/s.", concept: "vazao", aliases: ["vazao massica"] },
  { term: "Viscosidade (μ)", def: "Atrito interno do fluido. Água a 35 °C: 0,72 mPa·s.", concept: "viscosidade" },
  { term: "Viscosidade cinemática (ν)", def: "ν = μ/ρ, em m²/s. Água a 35 °C: 7,24 × 10⁻⁷ m²/s.", concept: "viscosidade", aliases: ["viscosidade cinematica"] },
];

export const conceptById = (id: string) => CONCEPTS.find((c) => c.id === id);
