// Modo apresentação: telas 16:9 no roteiro dos cinco integrantes.
// As telas não copiam os componentes da página de estudo: elas os "emprestam"
// (movem o elemento vivo para a tela e devolvem ao sair), então o 3D, o circuito,
// os medidores e os gráficos continuam ligados ao mesmo simulador.

import type { Scene3dApi, View3d } from "./scene3d";

export type Scenario = "ref" | "pwm70" | "stoppedNoDiag" | "stoppedDiag";

interface Api {
  applyScenario(name: Scenario): void;
  scene3d: Scene3dApi;
}

type Speaker = "Alexandre" | "Carlos" | "Daniela" | "Raffael" | "Victor" | "Todos";

export interface Slide {
  speaker: Speaker;
  title: string;
  html: string;
  notes: string;
  scenario?: Scenario; // aplicado ao entrar na tela
  view3d?: { view: View3d; cut?: boolean; pressure?: boolean; heat?: boolean; showcase?: boolean };
}

// Componentes da página que podem ser emprestados pelas telas.
const MOUNTS: Record<string, string[]> = {
  model3d: [".stage3d"],
  loop: [".loop-panel"],
  gauges: ["#gauges"],
  reynolds: [".re-panel"],
  chart: [".chart-wrap"],
  losses: ["#stack", ".stack-legend"],
  cycle: ["#cycle"],
  pwm: [".pwm-row"],
  alert: ["#alert"],
};

const mount = (name: string) => `<div class="mount mount-${name}" data-mount="${name}"></div>`;
const scenarioButtons = (items: [Scenario, string][]) =>
  `<div class="deck-actions">${items.map(([s, l]) => `<button type="button" data-scenario="${s}">${l}</button>`).join("")}</div>`;

function viscosityChart() {
  const pts: [number, number][] = [[20, 1.002], [30, 0.798], [40, 0.653], [50, 0.547], [60, 0.467]];
  const x = (t: number) => 60 + ((t - 20) / 40) * 420;
  const y = (m: number) => 250 - (m / 1.2) * 220;
  const grid = [0, 0.3, 0.6, 0.9, 1.2].map((m) =>
    `<line x1="60" x2="480" y1="${y(m)}" y2="${y(m)}" class="v-grid"/><text x="50" y="${y(m) + 4}" text-anchor="end">${m.toFixed(1).replace(".", ",")}</text>`).join("");
  const path = pts.map(([t, m], i) => `${i ? "L" : "M"}${x(t)} ${y(m)}`).join(" ");
  const dots = pts.map(([t, m]) =>
    `<circle cx="${x(t)}" cy="${y(m)}" r="6" class="v-dot"/><text x="${x(t)}" y="${y(m) - 14}" text-anchor="middle" class="v-val">${m.toFixed(2).replace(".", ",")}</text><text x="${x(t)}" y="274" text-anchor="middle">${t} °C</text>`).join("");
  return `<svg class="visc" viewBox="0 0 500 290" role="img" aria-label="Viscosidade da água em função da temperatura">${grid}<path d="${path}" class="v-line"/>${dots}</svg>`;
}

export const SLIDES: Slide[] = [
  {
    speaker: "Alexandre",
    title: "Capa",
    view3d: { view: "home", showcase: true },
    html: `<div class="slide slide-cover">
      <div class="cover-3d">${mount("model3d")}</div>
      <p class="s-eyebrow">A3 · Sistemas Fluidomecânicos · Grupo 3</p>
      <h1 class="s-hero">Water cooler para processadores e placas de vídeo</h1>
      <p class="s-lede">Escoamento em circuito fechado, perdas de carga e controle por PWM</p>
      <ul class="s-team">
        <li>Alexandre Pinho do Rosario Filho</li><li>Carlos Henrique Pereira da Silva</li>
        <li>Daniela Brito da Silva</li><li>Raffael Morais Dutra</li><li>Victor Hugo Paiva dos Santos</li>
      </ul>
      <p class="s-foot">Prof. Dr. Ronyclei Raimundo da Silva · Universidade Potiguar · 2026</p>
    </div>`,
    notes: "Atalhos: → e ← trocam de tela; segure Z para ampliar onde está o mouse; N mostra estas notas; F põe em tela cheia; 0 a 5 levam a câmera do 3D às peças. Apresentar o grupo, o tema 01 e o roteiro: problema, conceitos de fluidos, sistema, integração com a Computação, exemplo numérico, falha e melhoria, conclusão.",
  },
  {
    speaker: "Alexandre",
    title: "O problema",
    html: `<div class="slide">
      <h2 class="s-title">O problema: calor demais em pouco espaço</h2>
      <div class="s-body">
        <div class="s-stats">
          <div><b class="hot">250 W</b><span>de calor numa CPU de alto desempenho, saindo de uma área do tamanho de um selo</span></div>
          <div><b>&gt; 300 W</b><span>numa placa de vídeo topo de linha: o computador vira um aquecedor</span></div>
          <div><b>Água</b><span>leva muito mais calor que o ar: cada litro de água "guarda" milhares de vezes mais energia</span></div>
        </div>
        <p class="s-text">Se o calor não sai na mesma velocidade em que é gerado, o chip esquenta até se proteger sozinho, diminuindo a velocidade (o <i>thermal throttling</i>). O water cooler existe para tirar esse calor o tempo todo.</p>
        <p class="s-callout"><b>Pergunta do trabalho:</b> como garantir vazão suficiente para retirar o calor da CPU e da GPU sem desperdiçar energia na bomba nem gerar ruído excessivo?</p>
      </div>
    </div>`,
    notes: "Comparar com uma panela no fogo: o fogo (o chip) não para de mandar energia; alguém precisa tirar esse calor o tempo todo. A água é escolhida porque carrega muito mais calor que o ar no mesmo espaço. Fechar com a pergunta do trabalho, que será respondida na conclusão.",
  },
  {
    speaker: "Alexandre",
    title: "O circuito",
    scenario: "ref",
    html: `<div class="slide">
      <h2 class="s-title">Como funciona o circuito fechado</h2>
      <div class="s-body s-media">${mount("model3d")}
        <ol class="s-steps s-steps-3d">
          <li><button type="button" data-view="pump"><b>Bomba</b> empurra a água pelo circuito</button></li>
          <li><button type="button" data-view="cpu"><b>Bloco da CPU</b>: a água passa por canais finos e recolhe o calor</button></li>
          <li><button type="button" data-view="gpu"><b>Bloco da GPU</b>: a mesma água recolhe mais calor</button></li>
          <li><button type="button" data-view="rad"><b>Radiador</b> e ventoinhas jogam o calor no ar</button></li>
          <li><button type="button" data-view="res"><b>Reservatório</b> guarda a água e a devolve à bomba</button></li>
          <li class="s-step-all"><button type="button" data-view="home">Ver o circuito inteiro</button></li>
        </ol>
      </div>
    </div>`,
    view3d: { view: "home" },
    notes: "A mesma água dá voltas sem parar: pega calor nos blocos e entrega no radiador. Clicar em cada passo (ou teclas 1 a 5) para a câmera ir até a peça; 0 volta ao circuito inteiro. A água muda de cor conforme esquenta. Pergunta possível: o que cada sensor (S1 a S4) mede?",
  },
  {
    speaker: "Carlos",
    title: "Propriedades do fluido",
    html: `<div class="slide">
      <h2 class="s-title">Massa específica e viscosidade</h2>
      <div class="s-body s-split">
        <div class="s-cards">
          <div class="s-card"><h3>Massa específica ρ</h3><p>É quanto de massa cabe num volume: diz quão "pesado" é o fluido. Quanto mais massa a água leva em cada litro, mais calor ela consegue carregar.</p></div>
          <div class="s-card"><h3>Viscosidade μ</h3><p>É o "grosso" do fluido, o atrito entre as camadas. O mel é muito viscoso; a água, pouco. Quanto mais viscoso, mais força a bomba precisa fazer.</p></div>
          <div class="s-card"><h3>A temperatura muda tudo</h3><p>Água quente fica mais "fina", como o mel quando esquenta. Por isso o mesmo circuito escoa de um jeito diferente frio e quente.</p></div>
        </div>
        <figure class="s-figure">${viscosityChart()}<figcaption>Viscosidade da água (mPa·s) × temperatura: cai pela metade entre 20 °C e 60 °C. Fonte: Çengel e Cimbala (2015).</figcaption></figure>
      </div>
    </div>`,
    notes: "Explicar as duas propriedades com exemplos do dia a dia: um litro de água pesa muito mais que um litro de ar; mel escorre devagar porque é viscoso. Mostrar no gráfico que a viscosidade cai com a temperatura. Se trocar a água por uma mistura com glicol (mais viscosa), a bomba consegue empurrar menos água e o chip esquenta mais.",
  },
  {
    speaker: "Carlos",
    title: "Vazão e Reynolds",
    html: `<div class="slide">
      <h2 class="s-title">Vazão, continuidade e Reynolds</h2>
      <div class="s-body s-media-top">
        <div class="s-ideas">
          <div><span>Vazão</span><b>Quanta água passa por segundo</b><p>Como contar carros num pedágio: depende da velocidade e da largura da pista.</p></div>
          <div><span>Continuidade</span><b>A água que entra é a que sai</b><p>No circuito fechado nada se perde: onde o caminho estreita, a água acelera, como ao apertar a ponta da mangueira.</p></div>
          <div><span>Reynolds</span><b>Organizado ou agitado?</b><p>Compara o "embalo" da água com o "grude" da viscosidade. Baixo: camadas organizadas. Alto: redemoinhos.</p></div>
        </div>
        ${mount("reynolds")}
      </div>
    </div>`,
    notes: "Vazão é a quantidade de água que passa por segundo. Como o circuito é fechado, a mesma quantidade passa em todos os pontos: nos microcanais do bloco o caminho é mais estreito e a água corre mais rápido. Reynolds diz se a água escoa em camadas (laminar) ou com redemoinhos (turbulento). No nosso circuito ela está turbulenta, mas perto do limite. As partículas mostram o escoamento na velocidade real.",
  },
  {
    speaker: "Carlos",
    title: "Por dentro",
    scenario: "ref",
    view3d: { view: "cut", cut: true },
    html: `<div class="slide">
      <h2 class="s-title">Por dentro do bloco e da mangueira</h2>
      <div class="s-body s-media">${mount("model3d")}
        <div class="s-side">
          <div class="s-ideas s-ideas-col">
            <div><span>Laminar</span><b>Devagar, em camadas</b><p>A água do meio corre mais que a da borda: o perfil tem forma de bala.</p></div>
            <div><span>Turbulento</span><b>Rápido, com redemoinhos</b><p>A mistura deixa a velocidade quase igual no tubo todo: o perfil fica achatado.</p></div>
            <div><span>Microcanais</span><b>Canais finos, água mais rápida</b><p>O bloco divide a água em dezenas de canais estreitos: mais superfície para tirar calor.</p></div>
          </div>
          <p class="s-text">As setas mostram a velocidade em cada ponto. Encostada na parede, a água fica parada.</p>
        </div>
      </div>
    </div>`,
    notes: "No corte, a tampa do bloco some e aparece a água entre as aletas, mais rápida que na mangueira porque o caminho é mais estreito. O perfil acima da mangueira muda ao vivo: com a bomba forte é achatado (turbulento); com a bomba fraca vira uma 'bala' (laminar). O botão Pressão colore as mangueiras: a maior queda de pressão é no bloco.",
  },
  {
    speaker: "Daniela",
    title: "Perdas e bomba",
    html: `<div class="slide">
      <h2 class="s-title">Perdas de carga e a bomba</h2>
      <div class="s-body s-media">
        ${mount("chart")}
        <div class="s-side">
          <div class="s-ideas s-ideas-col">
            <div><span>Perda distribuída</span><b>Atrito ao longo da mangueira</b><p>Mangueira mais longa ou mais fina e água mais rápida: mais pressão perdida.</p></div>
            <div><span>Perda localizada</span><b>Curvas, conexões, bloco e radiador</b><p>Cada obstáculo "rouba" um pouco de pressão. Aqui, a maior parte.</p></div>
            <div><span>Bomba</span><b>Repõe a pressão perdida</b><p>A vazão se acomoda onde a força da bomba empata com as perdas (ponto vermelho).</p></div>
          </div>
          ${mount("losses")}
        </div>
      </div>
    </div>`,
    notes: "Perda de carga é a pressão que a água perde pelo caminho, por atrito. Uma parte é na mangueira, outra nos obstáculos. A barra mostra que a maior parte se perde no bloco e no radiador, não na mangueira. No gráfico, a curva laranja é o que a bomba consegue dar e a azul é o que o circuito pede; o ponto vermelho, onde elas se cruzam, é a vazão real do sistema.",
  },
  {
    speaker: "Daniela",
    title: "Sensores e PWM",
    html: `<div class="slide">
      <h2 class="s-title">Sensores e controle por PWM</h2>
      <div class="s-body s-split">
        <div class="s-sensors">
          <div><b>S1 · Fluxo</b><span>uma pequena turbina gira com a água: quanto mais água, mais pulsos</span></div>
          <div><b>S2 e S3 · Temperatura</b><span>termistores medem a água quente (saindo dos blocos) e a fria (saindo do radiador)</span></div>
          <div><b>S4 · Rotação</b><span>conta as voltas da bomba: mostra se ela está mesmo girando</span></div>
          <div><b>CPU e GPU</b><span>sensores dentro dos próprios chips, lidos pela placa-mãe</span></div>
        </div>
        <div class="s-side">
          <h3 class="s-sub">PWM: ligar e desligar muito rápido</h3>
          ${mount("pwm")}
          <p class="s-text">O controlador liga e desliga a alimentação milhares de vezes por segundo. A fração do tempo em que fica ligado (o <i>duty cycle</i>) define a velocidade: mais tempo ligado, mais rotação.</p>
        </div>
      </div>
    </div>`,
    notes: "Os sensores são os 'olhos' do sistema: vazão, temperaturas e rotação. O PWM é o jeito de controlar a velocidade da bomba e das ventoinhas sem desperdiçar energia: em vez de baixar a tensão, liga e desliga muito rápido. Mostrar o sinal: quanto mais larga a parte alta, mais rápido o motor gira.",
  },
  {
    speaker: "Daniela",
    title: "Ciclo de controle",
    html: `<div class="slide">
      <h2 class="s-title">Medir, decidir, agir</h2>
      <div class="s-body s-media">${mount("loop")}${mount("cycle")}</div>
    </div>`,
    notes: "O controle repete o mesmo ciclo a cada segundo: lê os sensores, confere se há falha, decide a velocidade e manda o PWM para a bomba e as ventoinhas. Ele se guia pela temperatura da água, que muda devagar, para a bomba e as ventoinhas não ficarem acelerando e freando a cada pico do chip.",
  },
  {
    speaker: "Raffael",
    title: "O exemplo",
    html: `<div class="slide">
      <h2 class="s-title">O exemplo do trabalho</h2>
      <div class="s-body s-split">
        <div class="s-ideas s-ideas-col">
          <div><span>A situação</span><b>Uma CPU forte trabalhando a plena carga</b><p>O chip gera calor sem parar, e o circuito precisa dar conta.</p></div>
          <div><span>O circuito</span><b>Bomba no máximo, água circulando</b><p>Uma mangueira fina leva a água por curvas, pelo bloco e pelo radiador.</p></div>
          <div><span>Os obstáculos</span><b>Bloco da CPU e radiador</b><p>São as peças que mais dificultam a passagem da água.</p></div>
        </div>
        <div class="s-card"><h3>Simplificações</h3><ul><li>O sistema já está estável: nada muda com o tempo</li><li>A água não se comprime</li><li>Mangueiras lisas por dentro</li><li>Sem vazamentos</li></ul><p class="hot">Dados adotados (hipotéticos), com valores típicos de catálogos.</p></div>
      </div>
    </div>`,
    notes: "Explicar o cenário em palavras: um computador com a CPU no máximo e o water cooler funcionando normalmente. Deixar claro que os dados são hipotéticos, como o relatório identifica, e que as simplificações servem para entender o comportamento, não para projetar um produto. Os valores do exemplo estão no modo Estudo, na memória de cálculo.",
  },
  {
    speaker: "Raffael",
    title: "O que o exemplo mostrou",
    html: `<div class="slide">
      <h2 class="s-title">O que o exemplo mostrou</h2>
      <div class="s-body">
        <div class="s-calc s-plain">
          <div><span>a) Como a água escoa</span><b>Turbulenta</b><p>Corre com redemoinhos, mas perto do limite: com um pouco menos de vazão já entra em transição.</p></div>
          <div><span>b) Onde se perde pressão</span><b class="hot">Nas peças</b><p>A maior parte se perde no bloco e no radiador, não na mangueira.</p></div>
          <div><span>c) Quanto a bomba entrega</span><b>Muito pouco</b><p>A energia passada à água é pequena: quase todo o consumo vem do próprio motor.</p></div>
          <div><span>d) Quanto a água esquenta</span><b>Poucos graus</b><p>Ela sai do bloco só um pouco mais quente: carrega o calor sem esquentar muito.</p></div>
        </div>
      </div>
    </div>`,
    notes: "Apresentar cada resultado como uma resposta em palavras. a) A água está turbulenta, mas no limite. b) Quem 'gasta' a pressão da bomba são as peças, então trocar a mangueira muda pouco. c) A bomba precisa de pouquíssima energia para manter a água circulando. d) Como a água carrega muito calor, ela quase não esquenta no caminho. As contas completas estão no modo Estudo, na memória de cálculo.",
  },
  {
    speaker: "Victor",
    title: "Bomba a 70 %",
    scenario: "ref",
    html: `<div class="slide">
      <h2 class="s-title">O que muda com a bomba a 70 %?</h2>
      <div class="s-body s-media">
        ${mount("chart")}
        <div class="s-side">
          ${scenarioButtons([["ref", "Bomba a 100 %"], ["pwm70", "Bomba a 70 %"]])}
          ${mount("gauges")}
          <p class="s-callout"><b>Girar a bomba mais devagar economiza muita energia</b> e a temperatura sobe só um pouco.</p>
        </div>
      </div>
    </div>`,
    notes: "Clicar em 'Bomba a 70 %' e mostrar o ponto descendo pela curva: passa menos água, a perda de pressão cai e a bomba gasta bem menos energia. A temperatura sobe só um pouco. Por isso vale reduzir a rotação quando o chip não está no máximo: menos ruído e menos consumo. Pergunta possível: o que acontece com o escoamento quando a vazão cai?",
  },
  {
    speaker: "Victor",
    title: "Falha e melhoria",
    scenario: "ref",
    html: `<div class="slide slide-fault">
      <h2 class="s-title">Quando a bomba para</h2>
      <div class="s-body s-media">
        ${mount("model3d")}
        <div class="s-side">
          ${scenarioButtons([["stoppedNoDiag", "Parar · sem diagnóstico"], ["stoppedDiag", "Parar · com diagnóstico"], ["ref", "Voltar ao normal"]])}
          ${mount("alert")}
          ${mount("gauges")}
          <p class="s-text"><b>Proposta:</b> medir a vazão e a rotação da bomba. Se a água para, o sistema avisa na hora, acelera as ventoinhas e reduz a carga do chip antes de ele superaquecer.</p>
        </div>
      </div>
    </div>`,
    view3d: { view: "fault" },
    notes: "No 3D: as partículas param, a bomba deixa de girar, o bloco da CPU começa a brilhar em vermelho e aparece o aviso. Primeiro 'sem diagnóstico': ninguém percebe e só a proteção do próprio chip atua, já quente. Depois 'com diagnóstico': o alerta aparece logo. Pergunta possível: por que acelerar as ventoinhas não resolve uma bomba parada? Porque sem água circulando o calor não chega ao radiador; a proteção ganha tempo, mas não conserta a falha.",
  },
  {
    speaker: "Victor",
    title: "Conclusão",
    html: `<div class="slide slide-dark">
      <h2 class="s-title">Conclusão</h2>
      <div class="s-body">
        <div class="s-concl">
          <div><b>A vazão define quanto calor a água transporta</b><span>com a água circulando, o chip fica estável e frio</span></div>
          <div><b>As perdas se concentram nos componentes</b><span>bloco e radiador são onde a bomba mais "gasta" pressão</span></div>
          <div><b>PWM economiza com pouco impacto térmico</b><span>girar mais devagar gasta bem menos e esquenta pouco</span></div>
          <div><b>Sensor de vazão evita falhas silenciosas</b><span>o problema aparece antes de o chip se proteger</span></div>
        </div>
      </div>
    </div>`,
    notes: "Retomar a pergunta da tela 2 e responder em palavras: a vazão certa tira o calor; as peças são o maior obstáculo; o PWM ajusta a bomba e as ventoinhas à necessidade; os sensores pegam a falha cedo. Encerrar convidando para as perguntas.",
  },
  {
    speaker: "Todos",
    title: "Perguntas",
    html: `<div class="slide">
      <h2 class="s-title">Obrigado! Perguntas?</h2>
      <div class="s-body">
        <ol class="s-refs">
          <li>ÇENGEL, Y. A.; CIMBALA, J. M. <i>Mecânica dos fluidos: fundamentos e aplicações</i>. 3. ed. AMGH, 2015.</li>
          <li>FOX, R. W.; McDONALD, A. T.; PRITCHARD, P. J. <i>Introdução à mecânica dos fluidos</i>. 8. ed. LTC, 2014.</li>
          <li>INCROPERA, F. P. et al. <i>Fundamentos de transferência de calor e de massa</i>. 6. ed. LTC, 2008.</li>
          <li>INTEL. <i>4-Wire Pulse Width Modulation (PWM) Controlled Fans</i>. Rev. 1.3, 2005.</li>
          <li>WHITE, F. M. <i>Mecânica dos fluidos</i>. 6. ed. AMGH, 2011.</li>
        </ol>
        <p class="s-text">Simulador, 3D, memória de cálculo e quiz: modo <b>Estudo</b>. Os conceitos explicados passo a passo: modo <b>Aprender</b>.</p>
      </div>
    </div>`,
    notes: "Todos devem estar prontos para responder sobre qualquer parte. As contas completas estão no modo Estudo (memória de cálculo) e o modo Aprender e o quiz têm as perguntas mais prováveis.",
  },
];

const SPEAKER_CLASS: Record<Speaker, string> = {
  Alexandre: "sp-1", Carlos: "sp-2", Daniela: "sp-3", Raffael: "sp-4", Victor: "sp-5", Todos: "sp-0",
};

/** O que outras áreas (a área do Carlos) usam para mostrar uma tela com os componentes vivos. */
export interface PresentationApi {
  /** Pinta a tela de índice i dentro de target, emprestando os componentes da página. */
  renderSlide(target: HTMLElement, i: number): void;
  /** Devolve os componentes emprestados ao lugar original. */
  release(): void;
}

export function initPresentation(api: Api): PresentationApi {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
  const deck = $("#deck");
  const stage = $("#deckStage");
  const notesPanel = $("#deckNotesPanel");
  const dots = $("#deckDots");
  let index = 0;
  let open = false;

  // marca o lugar original de cada componente emprestável
  const homes = new Map<Element, Comment>();
  for (const sels of Object.values(MOUNTS)) {
    for (const sel of sels) {
      document.querySelectorAll(sel).forEach((el) => {
        if (homes.has(el)) return;
        const mark = document.createComment(`lugar de ${sel}`);
        el.parentNode!.insertBefore(mark, el);
        homes.set(el, mark);
      });
    }
  }
  function returnAll() {
    for (const [el, mark] of homes) if (el.previousSibling !== mark) mark.parentNode!.insertBefore(el, mark.nextSibling);
  }

  SLIDES.forEach((s, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `deck-dot ${SPEAKER_CLASS[s.speaker]}`;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", `${i + 1}. ${s.title} (${s.speaker})`);
    b.addEventListener("click", () => go(i));
    dots.appendChild(b);
  });

  // pinta uma tela em qualquer contêiner (o palco do modo apresentação ou a área do Carlos)
  function paint(target: HTMLElement, s: Slide) {
    returnAll();
    target.innerHTML = `<div class="slide-frame">${s.html}</div>`;
    target.querySelectorAll<HTMLElement>("[data-mount]").forEach((slot) => {
      for (const sel of MOUNTS[slot.dataset.mount!]) document.querySelectorAll(sel).forEach((el) => slot.appendChild(el));
    });
    target.querySelectorAll<HTMLButtonElement>("[data-scenario]").forEach((b) =>
      b.addEventListener("click", () => {
        api.applyScenario(b.dataset.scenario as Scenario);
        target.querySelectorAll("[data-scenario]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      }),
    );
    if (s.scenario) api.applyScenario(s.scenario);
    if (target.querySelector('[data-mount="model3d"]')) {
      const v = s.view3d ?? { view: "home" as View3d };
      api.scene3d.showcase(!!v.showcase);
      api.scene3d.setCut(!!v.cut);
      api.scene3d.setPressure(!!v.pressure);
      api.scene3d.setHeat(!!v.heat);
      if (!v.showcase) api.scene3d.focus(v.view);
    } else api.scene3d.showcase(false);
    target.querySelectorAll<HTMLButtonElement>("[data-view]").forEach((b) =>
      b.addEventListener("click", () => {
        api.scene3d.focus(b.dataset.view as View3d);
        target.querySelectorAll("[data-view]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      }),
    );
    const first = target.querySelector(`[data-scenario="${s.scenario ?? ""}"]`);
    first?.setAttribute("aria-pressed", "true");
  }

  function render() {
    const s = SLIDES[index];
    paint(stage, s);
    notesPanel.textContent = s.notes;
    $("#deckCount").textContent = `${index + 1} / ${SLIDES.length}`;
    dots.querySelectorAll("button").forEach((d, i) => d.setAttribute("aria-selected", String(i === index)));
    ($("#deckPrev") as HTMLButtonElement).disabled = index === 0;
    ($("#deckNext") as HTMLButtonElement).disabled = index === SLIDES.length - 1;
  }
  function go(i: number) {
    index = Math.max(0, Math.min(SLIDES.length - 1, i));
    if (index > 0 && !started) started = Date.now(); // o cronômetro começa ao sair da capa
    // guarda a tela no endereço: se a página recarregar, volta para a mesma tela
    history.replaceState(null, "", `#apresentacao/${index + 1}`);
    render();
  }

  // cronômetro da fala (meta do edital: 12 a 15 min)
  let started = 0;
  const timer = $("#deckTimer");
  setInterval(() => {
    if (!open) return;
    const s = started ? Math.floor((Date.now() - started) / 1000) : 0;
    const mmss = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
    timer.textContent = `${mmss(s)} / 15:00`;
    timer.classList.toggle("late", s >= 13 * 60);
  }, 500);
  timer.addEventListener("click", () => (started = index > 0 ? Date.now() : 0));
  timer.title = "Começa ao sair da capa. Clique para zerar.";

  // tema do modo apresentação: azul-marinho por padrão; T alterna para o tema claro de projetor
  // (a escolha fica salva no navegador). Ao sair, volta o tema que a página tinha.
  const root = document.documentElement;
  let themeBefore: string | null = null;
  const readPref = () => { try { return localStorage.getItem("a3-projetor-v2") === "1"; } catch { return false; } };
  function setProjector(on: boolean, save = false) {
    root.dataset.theme = on ? "projector" : "navy";
    $("#deckTheme").setAttribute("aria-pressed", String(on));
    if (save) try { localStorage.setItem("a3-projetor-v2", on ? "1" : "0"); } catch { /* navegador sem armazenamento */ }
  }
  function restoreTheme() {
    if (themeBefore) root.dataset.theme = themeBefore;
    else delete root.dataset.theme;
  }
  $("#deckTheme").addEventListener("click", () => setProjector(root.dataset.theme !== "projector", true));

  function setNotes(show: boolean) {
    notesPanel.hidden = !show;
    $("#deckNotes").setAttribute("aria-pressed", String(show));
  }
  $("#deckNotes").addEventListener("click", () => setNotes(notesPanel.hidden));
  async function toggleFull() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await deck.requestFullscreen();
    } catch { /* tela cheia indisponível nesta janela */ }
  }
  $("#deckFull").addEventListener("click", toggleFull);
  $("#deckPrev").addEventListener("click", () => go(index - 1));
  $("#deckNext").addEventListener("click", () => go(index + 1));

  document.addEventListener("keydown", (e) => {
    if (!open || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = (e.target instanceof Element ? e.target : document.body) as HTMLElement;
    if (t.closest("input, select, textarea")) return;
    const k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || (k === " " && !t.closest("button"))) { e.preventDefault(); go(index + 1); }
    else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); go(index - 1); }
    else if (k === "Home") go(0);
    else if (k === "End") go(SLIDES.length - 1);
    else if (k === "n" || k === "N") setNotes(notesPanel.hidden);
    else if (k === "f" || k === "F") toggleFull();
    else if (k === "t" || k === "T") setProjector(root.dataset.theme !== "projector", true);
  });

  // ---------- lupa: segurar Z amplia a tela em torno do mouse ----------
  const ZOOM = 1.8;
  let zTarget = 1, zScale = 1, zRun = false;
  let fx = 0.5, fy = 0.5, ox = 0.5, oy = 0.5, zLast = 0;
  const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  stage.addEventListener("pointermove", (e) => {
    const f = stage.querySelector<HTMLElement>(".slide-frame");
    if (!f) return;
    // posição relativa ao quadro sem a ampliação (offset* ignora o transform)
    const r = stage.getBoundingClientRect();
    const left = r.left + f.offsetLeft, top = r.top + f.offsetTop;
    fx = Math.min(1, Math.max(0, (e.clientX - left) / f.offsetWidth));
    fy = Math.min(1, Math.max(0, (e.clientY - top) / f.offsetHeight));
  });
  function zoomTick(now: number) {
    const f = stage.querySelector<HTMLElement>(".slide-frame");
    const dt = Math.min(0.05, (now - zLast) / 1000);
    zLast = now;
    zScale += (zTarget - zScale) * (smooth ? Math.min(1, dt * 9) : 1);
    ox += (fx - ox) * (smooth ? Math.min(1, dt * 7) : 1);
    oy += (fy - oy) * (smooth ? Math.min(1, dt * 7) : 1);
    if (f) {
      f.style.transformOrigin = `${(ox * 100).toFixed(2)}% ${(oy * 100).toFixed(2)}%`;
      f.style.transform = `scale(${zScale.toFixed(4)})`;
    }
    if (zTarget === 1 && Math.abs(zScale - 1) < 0.002) {
      zScale = 1; zRun = false;
      if (f) { f.style.transform = ""; f.style.transformOrigin = ""; }
      deck.classList.remove("zooming");
      return;
    }
    requestAnimationFrame(zoomTick);
  }
  function setZoom(on: boolean) {
    if (!on && zTarget === 1 && !zRun) return;
    zTarget = on ? ZOOM : 1;
    if (on) { ox = fx; oy = fy; deck.classList.add("zooming"); }
    if (!zRun) { zRun = true; zLast = performance.now(); requestAnimationFrame(zoomTick); }
  }
  document.addEventListener("keydown", (e) => {
    if (!open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.target as Element | null)?.closest?.("input, select, textarea")) return;
    if (e.key === "z" || e.key === "Z") setZoom(true);
  });
  document.addEventListener("keyup", (e) => { if (e.key === "z" || e.key === "Z") setZoom(false); });
  window.addEventListener("blur", () => setZoom(false));

  // ---------- troca de modo pelo endereço (#apresentacao / #estudo / #aprender / #carlos) ----------
  function route() {
    const m = /^#apresentacao(?:\/(\d+))?$/.exec(location.hash);
    const present = !!m;
    const mode = present ? "present" : /^#carlos(\/|$)/.test(location.hash) ? "carlos" : /^#aprender(\/|$)/.test(location.hash) ? "learn" : "study";
    document.querySelectorAll(".mode-tab").forEach((a) =>
      a.toggleAttribute("aria-current", (a as HTMLElement).dataset.mode === mode));
    if (m?.[1] && present === open) { go(Number(m[1]) - 1); return; } // endereço com outra tela
    if (present === open) return;
    open = present;
    deck.hidden = !present;
    document.body.classList.toggle("mode-present", present);
    if (present) {
      themeBefore = root.dataset.theme ?? null;
      setProjector(readPref());
      index = m?.[1] ? Math.max(0, Math.min(SLIDES.length - 1, Number(m[1]) - 1)) : index;
      if (index > 0 && !started) started = Date.now();
      render();
      ($("#deckNext") as HTMLButtonElement).focus({ preventScroll: true });
    } else {
      api.scene3d.showcase(false);
      setZoom(false);
      restoreTheme();
      returnAll();
      stage.innerHTML = "";
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      if (location.hash === "#estudo") window.scrollTo({ top: 0 });
    }
  }
  window.addEventListener("hashchange", route);
  route();

  return {
    renderSlide: (target, i) => paint(target, SLIDES[i]),
    release: () => { returnAll(); api.scene3d.showcase(false); },
  };
}
