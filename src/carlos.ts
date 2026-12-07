// Área do Carlos (#carlos, #carlos/4 a #carlos/6): as três telas dele com os componentes vivos,
// roteiro de fala com leitura e cronômetro de ensaio, revisão, números-chave, anotações
// O chat do tutor é o global (chat.ts): aqui ele recebe o contexto "tela N do Carlos".

import { CARLOS_SCREENS, CARLOS_SLIDES, CARLOS_STORAGE, CHECKLIST, KEY_NUMBERS, REVIEW_POINTS, speechTarget } from "./carlos-content";
import type { CarlosScreen } from "./carlos-content";
import { SLIDES } from "./presentation";
import type { PresentationApi } from "./presentation";
import { addNote as storeNote, esc, load, loadNotes, noteLabel, NOTES_EVENT, save, saveNotes } from "./chat";

interface Deps { presentation: PresentationApi }

const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const sentences = (t: string) => t.split(/(?<=[.!?])\s+/);

export function initCarlos({ presentation }: Deps) {
  const root = document.querySelector<HTMLElement>("#carlos")!;
  let screen: CarlosScreen = 4;
  let open = false;

  root.innerHTML = `
  <div class="carlos-top">
    <span class="carlos-brand"><i aria-hidden="true">C</i><span>Área do Carlos<small>Conceitos de fluidos · telas 4 a 6</small></span></span>
    <div class="carlos-tabs" role="tablist" aria-label="Minhas telas">
      ${CARLOS_SLIDES.map((s) => `<button type="button" role="tab" data-screen="${s.screen}"><b>${s.screen}</b><span>${esc(s.title)}</span></button>`).join("")}
    </div>
    <span class="deck-spacer"></span>
    <a class="button" id="cDeck" href="#apresentacao/4">Ensaiar no modo apresentação</a>
    <a class="button" href="#estudo">Sair</a>
  </div>
  <div class="carlos-body">
    <section class="carlos-left" aria-label="Tela">
      <div class="carlos-stage" id="cStage"></div>
      <div class="carlos-under">
        <button type="button" id="cPrev" aria-label="Tela anterior">←</button>
        <span id="cCount" class="deck-count"></span>
        <button type="button" id="cNext" aria-label="Próxima tela">→</button>
      </div>
      <details class="carlos-sitenotes" open><summary>Notas do apresentador (as mesmas do modo apresentação)</summary><p id="cSiteNotes"></p></details>
    </section>
    <aside class="carlos-side">
      <div class="carlos-ptabs" role="tablist" aria-label="Revisão">
        <button type="button" role="tab" data-panel="fala" aria-selected="true">Fala</button>
        <button type="button" role="tab" data-panel="revisao">Revisão <span id="cCheckCount" class="pill"></span></button>
        <button type="button" role="tab" data-panel="numeros">Números</button>
        <button type="button" role="tab" data-panel="notas">Anotações <span id="cNoteCount" class="pill"></span></button>
      </div>
      <div class="carlos-panel" data-panel="fala">
        <div class="c-tools">
          <button type="button" id="cSpeak">▶ Ouvir</button>
          <button type="button" id="cRehearse">⏱ Ensaiar</button>
          <span class="c-timer" id="cTimer"></span>
        </div>
        <p class="c-speech" id="cSpeech" title="Clique numa frase para ouvir a partir dela"></p>
        <p class="c-best" id="cBest"></p>
        <h4>A tela precisa deixar claro</h4>
        <ul class="c-summary" id="cSummary"></ul>
      </div>
      <div class="carlos-panel" data-panel="revisao" hidden>
        <h4>Pontos a revisar</h4>
        <div class="c-review">${REVIEW_POINTS.map((r) => `<article class="c-point ${r.kind}"><b>${r.kind === "fix" ? "Corrigir" : "Sugestão"} · ${esc(r.title)}</b><p>${esc(r.text)}</p></article>`).join("")}</div>
        <h4>Estou pronto quando…</h4>
        <div class="c-progress"><i id="cProgress"></i></div>
        <ul class="c-check" id="cCheck">${CHECKLIST.map((c, i) => `<li><label><input type="checkbox" data-i="${i}"> ${esc(c)}</label></li>`).join("")}</ul>
      </div>
      <div class="carlos-panel" data-panel="numeros" hidden>
        <h4>Números para saber de cor</h4>
        <table class="c-numbers">${KEY_NUMBERS.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>
        <p class="small">Valores do exemplo do relatório e do modelo do site. Os microcanais são a geometria do modelo 3D.</p>
      </div>
      <div class="carlos-panel" data-panel="notas" hidden>
        <form class="c-noteform" id="cNoteForm">
          <label for="cNoteText" class="small">Anotação para a tela <b id="cNoteScreen">4</b> (Ctrl+Enter salva). No chat: <code>/nota texto</code></label>
          <textarea id="cNoteText" rows="3" placeholder="Ex.: falar mais devagar no Reynolds"></textarea>
          <button type="submit">Salvar anotação</button>
        </form>
        <ul class="c-notes" id="cNotes"></ul>
      </div>
    </aside>
  </div>
  `;

  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector(sel) as T;
  const stage = $("#cStage");

  // ---------- telas ----------
  function show(s: CarlosScreen) {
    screen = s;
    stopSpeech(); stopRehearsal(false);
    presentation.renderSlide(stage, s - 1);
    $("#cSiteNotes").textContent = SLIDES[s - 1].notes;
    $("#cCount").textContent = `Tela ${s} de ${SLIDES.length} · ${CARLOS_SCREENS.indexOf(s) + 1} de 3`;
    ($("#cPrev") as HTMLButtonElement).disabled = s === 4;
    ($("#cNext") as HTMLButtonElement).disabled = s === 6;
    ($("#cDeck") as HTMLAnchorElement).href = `#apresentacao/${s}`;
    root.querySelectorAll<HTMLElement>("[data-screen]").forEach((b) => b.setAttribute("aria-selected", String(+b.dataset.screen! === s)));
    $("#cNoteScreen").textContent = String(s);
    renderSpeech();
    if (location.hash !== `#carlos/${s}`) history.replaceState(null, "", `#carlos/${s}`);
  }
  const goScreen = (s: number) => { if (s >= 4 && s <= 6 && s !== screen) show(s as CarlosScreen); };
  root.querySelectorAll<HTMLElement>("[data-screen]").forEach((b) => b.addEventListener("click", () => goScreen(+b.dataset.screen!)));
  $("#cPrev").addEventListener("click", () => goScreen(screen - 1));
  $("#cNext").addEventListener("click", () => goScreen(screen + 1));

  // ---------- abas do painel ----------
  root.querySelectorAll<HTMLElement>(".carlos-ptabs [data-panel]").forEach((b) =>
    b.addEventListener("click", () => {
      root.querySelectorAll(".carlos-ptabs [data-panel]").forEach((o) => o.setAttribute("aria-selected", String(o === b)));
      root.querySelectorAll<HTMLElement>(".carlos-panel").forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.panel));
    }));

  // ---------- fala: leitura em voz alta ----------
  const slide = () => CARLOS_SLIDES.find((s) => s.screen === screen)!;
  const syn = "speechSynthesis" in window ? window.speechSynthesis : null;
  let speakTok = 0, speaking = false;
  function renderSpeech() {
    const s = slide();
    $("#cSpeech").innerHTML = sentences(s.speech).map((x, i) => `<span data-i="${i}">${esc(x)}</span>`).join(" ");
    $("#cSummary").innerHTML = s.summary.map((x) => `<li>${esc(x)}</li>`).join("");
    paintTimer(0);
    paintBest();
  }
  function mark(i: number) { root.querySelectorAll("#cSpeech span").forEach((e, j) => e.classList.toggle("on", j === i)); }
  function stopSpeech() {
    speakTok++; speaking = false; syn?.cancel(); mark(-1);
    $("#cSpeak").textContent = "▶ Ouvir";
  }
  function speakFrom(i: number) {
    if (!syn) { $("#cBest").textContent = "Este navegador não tem leitura em voz alta."; return; }
    stopSpeech();
    speaking = true; $("#cSpeak").textContent = "■ Parar";
    const tok = speakTok, list = sentences(slide().speech);
    const voice = syn.getVoices().find((v) => v.lang.toLowerCase().startsWith("pt"));
    const next = (k: number) => {
      if (tok !== speakTok) return;
      if (k >= list.length) { stopSpeech(); return; }
      mark(k);
      const u = new SpeechSynthesisUtterance(list[k]);
      u.lang = "pt-BR"; if (voice) u.voice = voice;
      u.onend = u.onerror = () => next(k + 1);
      syn.speak(u);
    };
    next(i);
  }
  $("#cSpeak").addEventListener("click", () => (speaking ? stopSpeech() : speakFrom(0)));
  $("#cSpeech").addEventListener("click", (e) => {
    const sp = (e.target as HTMLElement).closest<HTMLElement>("span[data-i]");
    if (sp) speakFrom(+sp.dataset.i!);
  });

  // ---------- fala: cronômetro de ensaio ----------
  const times = load<Record<string, { best: number; last: number }>>(CARLOS_STORAGE.times, {});
  let rehStart = 0, rehTimer = 0;
  function paintTimer(t: number) {
    const target = speechTarget(slide().speech);
    const el = $("#cTimer");
    el.textContent = `${mmss(t)} / alvo ${mmss(target)}`;
    el.classList.toggle("late", t > target * 1.2);
  }
  function paintBest() {
    const r = times[screen];
    const total = CARLOS_SLIDES.reduce((a, s) => a + speechTarget(s.speech), 0);
    $("#cBest").textContent = (r ? `Último ensaio: ${mmss(r.last)} · melhor: ${mmss(r.best)}. ` : "") +
      `Sua parte inteira: cerca de ${mmss(total)} de fala, a ~140 palavras por minuto.`;
  }
  function stopRehearsal(record: boolean) {
    if (!rehStart) return;
    clearInterval(rehTimer);
    const t = Math.round((Date.now() - rehStart) / 1000);
    rehStart = 0;
    $("#cRehearse").textContent = "⏱ Ensaiar";
    $("#cRehearse").classList.remove("on");
    if (record && t >= 3) {
      const prev = times[screen];
      times[screen] = { last: t, best: prev ? Math.min(prev.best, t) : t };
      save(CARLOS_STORAGE.times, times);
      paintBest();
    }
  }
  $("#cRehearse").addEventListener("click", () => {
    if (rehStart) { stopRehearsal(true); return; }
    stopSpeech();
    rehStart = Date.now();
    $("#cRehearse").textContent = "■ Parar ensaio";
    $("#cRehearse").classList.add("on");
    paintTimer(0);
    rehTimer = window.setInterval(() => paintTimer((Date.now() - rehStart) / 1000), 250);
  });

  // ---------- revisão ----------
  const checked = new Set(load<number[]>(CARLOS_STORAGE.check, []));
  function paintCheck() {
    root.querySelectorAll<HTMLInputElement>("#cCheck input").forEach((c) => (c.checked = checked.has(+c.dataset.i!)));
    $("#cCheckCount").textContent = `${checked.size}/${CHECKLIST.length}`;
    $("#cProgress").style.width = `${(checked.size / CHECKLIST.length) * 100}%`;
  }
  $("#cCheck").addEventListener("change", (e) => {
    const c = e.target as HTMLInputElement;
    if (c.checked) checked.add(+c.dataset.i!); else checked.delete(+c.dataset.i!);
    save(CARLOS_STORAGE.check, [...checked]);
    paintCheck();
  });
  paintCheck();

  // ---------- anotações (compartilhadas com o chat e o modo Aprender) ----------
  let notes = loadNotes();
  function addNote(text: string) { storeNote({ screen, text }); }
  function paintNotes() {
    notes = loadNotes();
    const fmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    const sorted = notes.map((n, i) => [n, i] as const).sort((a, b) => (a[0].screen ?? 99) - (b[0].screen ?? 99) || b[0].at - a[0].at);
    $("#cNotes").innerHTML = sorted.length
      ? sorted.map(([n, i]) => `<li><span class="pill">${esc(noteLabel(n))}</span><p>${esc(n.text)}</p><small>${fmt.format(n.at)}</small><button type="button" data-del="${i}" aria-label="Apagar anotação">Apagar</button></li>`).join("")
      : `<li class="empty">Nenhuma anotação ainda.</li>`;
    $("#cNoteCount").textContent = notes.length ? String(notes.length) : "";
  }
  $("#cNotes").addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-del]");
    if (!b) return;
    saveNotes(notes.filter((_, i) => i !== +b.dataset.del!));
  });
  window.addEventListener(NOTES_EVENT, paintNotes);
  const noteText = $<HTMLTextAreaElement>("#cNoteText");
  $("#cNoteForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!noteText.value.trim()) return;
    addNote(noteText.value);
    noteText.value = "";
  });
  noteText.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) $<HTMLFormElement>("#cNoteForm").requestSubmit(); });
  paintNotes();

  // ---------- teclado ----------
  document.addEventListener("keydown", (e) => {
    if (!open || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as Element | null;
    if (t?.closest?.("input, textarea, select, .chat")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); goScreen(screen + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); goScreen(screen - 1); }
  });

  // ---------- rota ----------
  function route() {
    const m = /^#carlos(?:\/(\d+))?$/.exec(location.hash);
    if (m) {
      const s = Math.max(4, Math.min(6, Number(m[1] ?? 4))) as CarlosScreen;
      if (!open) {
        open = true;
        root.hidden = false;
        document.body.classList.add("mode-carlos");
        show(s);
      } else if (s !== screen) show(s);
      return;
    }
    if (!open) return;
    open = false;
    stopSpeech(); stopRehearsal(false);
    // indo para o modo apresentação, ele já pegou os componentes; senão, devolve à página
    if (!location.hash.startsWith("#apresentacao")) presentation.release();
    stage.innerHTML = "";
    root.hidden = true;
    document.body.classList.remove("mode-carlos");
  }
  window.addEventListener("hashchange", route);
  route();
}
