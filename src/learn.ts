// Modo Aprender (#aprender, #aprender/<assunto>, #aprender/glossario): a trilha do projeto inteiro em
// linguagem simples, com analogia, exemplo com os números do projeto, pergunta para conferir e progresso.
// O conteúdo vem de concepts.ts e questions.ts, os mesmos que o tutor do chat usa.

import { CHAPTERS, CONCEPTS, GLOSSARY, conceptById } from "./concepts";
import type { Concept } from "./concepts";
import { QUESTIONS, checkAnswer } from "./tutor";
import type { Question } from "./tutor";
import type { ChatApi } from "./chat";
import { addNote, esc, load, loadNotes, NOTES_EVENT, save } from "./chat";

const DONE_KEY = "a3-aprender-ok";
const LAST_KEY = "a3-aprender-ultimo";

/** texto do conteúdo → HTML: **negrito**, *itálico* e parágrafos */
const md = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>").replace(/\n/g, "<br>");

export function initLearn({ chat }: { chat: ChatApi }) {
  const root = document.querySelector<HTMLElement>("#aprender")!;
  const done = new Set(load<string[]>(DONE_KEY, []));
  let open = false;
  let current: Concept | null = null;
  let qIdx = 0;

  root.innerHTML = `
  <div class="learn-top">
    <a class="learn-brand" href="#aprender"><i aria-hidden="true">A</i><span>Aprender<small>o projeto do water cooler, do zero</small></span></a>
    <div class="learn-meter" title="Assuntos marcados como entendidos"><div class="c-progress"><i id="lBar"></i></div><span id="lCount"></span></div>
    <span class="deck-spacer"></span>
    <a class="button" href="#aprender/glossario">Glossário</a>
    <a class="button" href="#apresentacao">Apresentação</a>
    <a class="button" href="#estudo">Sair</a>
  </div>
  <div class="learn-body">
    <nav class="learn-nav" aria-label="Trilha de estudo" id="lNav"></nav>
    <div class="learn-main" id="lMain" tabindex="-1"></div>
  </div>`;
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector(sel) as T;
  const main = $("#lMain");

  // ---------- trilha ----------
  function paintNav() {
    $("#lNav").innerHTML = `<a href="#aprender" class="learn-home${current ? "" : " on"}">Início</a>` + CHAPTERS.map((ch, i) => {
      const ks = CONCEPTS.filter((k) => k.chapter === i + 1);
      const n = ks.filter((k) => done.has(k.id)).length;
      return `<div class="learn-chapter"><h3><span>${i + 1}</span>${esc(ch)} <small>${n}/${ks.length}</small></h3><ol>${ks.map((k) =>
        `<li><a href="#aprender/${k.id}"${current === k ? ' aria-current="page"' : ""} class="${done.has(k.id) ? "ok" : ""}"><i aria-hidden="true">${done.has(k.id) ? "✓" : ""}</i>${esc(k.title)}</a></li>`).join("")}</ol></div>`;
    }).join("") + `<a href="#aprender/glossario" class="learn-home">📖 Glossário</a>`;
    $("#lBar").style.width = `${(done.size / CONCEPTS.length) * 100}%`;
    $("#lCount").textContent = `${done.size} de ${CONCEPTS.length}`;
  }

  // ---------- início ----------
  function home() {
    current = null;
    const last = conceptById(load<string>(LAST_KEY, ""));
    const next = CONCEPTS.find((k) => !done.has(k.id)) ?? CONCEPTS[0];
    main.innerHTML = `
      <section class="learn-hero">
        <p class="eyebrow">Estudo em grupo · Grupo 3</p>
        <h1>Entenda o water cooler, um conceito por vez</h1>
        <p>São <b>${CONCEPTS.length} assuntos curtos</b> em ${CHAPTERS.length} capítulos, do calor no chip até o diagnóstico de falhas. Cada um tem a ideia em uma frase, uma explicação simples, uma comparação do dia a dia, os números do nosso projeto e uma pergunta para conferir.</p>
        <p>O <b>tutor 💬</b> (canto da tela) usa o mesmo conteúdo: ele explica de outro jeito, dá exemplos, faz perguntas e conduz uma aula guiada. É local, sem IA, e funciona para todos os integrantes.</p>
        <div class="learn-cta">
          <a class="button primary" href="#aprender/${(last ?? next).id}">${last ? `Continuar: ${esc(last.title)}` : "Começar pelo primeiro assunto"}</a>
          <button type="button" id="lGuided">Aula guiada com o tutor</button>
        </div>
      </section>
      <div class="learn-chapters">${CHAPTERS.map((ch, i) => {
        const ks = CONCEPTS.filter((k) => k.chapter === i + 1);
        return `<article class="learn-card"><h2><span>${i + 1}</span>${esc(ch)}</h2><ul>${ks.map((k) => `<li><a href="#aprender/${k.id}" class="${done.has(k.id) ? "ok" : ""}">${esc(k.title)}</a><small>${esc(k.oneLiner)}</small></li>`).join("")}</ul></article>`;
      }).join("")}</div>`;
    $("#lGuided").addEventListener("click", () => chat.ask("Me ensine do começo"));
  }

  // ---------- assunto ----------
  function lesson(k: Concept) {
    if (current !== k) qIdx = 0;
    current = k;
    save(LAST_KEY, k.id);
    const i = CONCEPTS.indexOf(k);
    const prev = CONCEPTS[i - 1], next = CONCEPTS[i + 1];
    const qs = QUESTIONS.filter((q) => q.concept === k.id);
    main.innerHTML = `
      <article class="lesson">
        <p class="eyebrow">Capítulo ${k.chapter} · ${esc(CHAPTERS[k.chapter - 1])} · assunto ${i + 1} de ${CONCEPTS.length}${k.screens.length ? ` · telas ${k.screens.join(", ")}` : ""}</p>
        <h1>${esc(k.title)}</h1>
        <p class="lesson-one">${md(k.oneLiner)}</p>
        <section><h2>Explicando simples</h2><p>${md(k.simple)}</p></section>
        <section class="lesson-box analogy"><h2>💭 Comparando com o dia a dia</h2><p>${md(k.analogy)}</p></section>
        <section class="lesson-box example"><h2>🔢 No nosso water cooler</h2><p>${md(k.example)}</p></section>
        <details class="lesson-deep"><summary>Quero mais detalhe (versão para a banca)</summary><p>${md(k.deep)}</p></details>
        ${k.mistake ? `<section class="lesson-box mistake"><h2>⚠️ Cuidado com</h2><p>${md(k.mistake)}</p></section>` : ""}
        ${k.curious ? `<section class="lesson-box curious"><h2>✨ Curiosidade</h2><p>${md(k.curious)}</p></section>` : ""}
        ${qs.length ? `<section class="lesson-check" aria-labelledby="lQh"><h2 id="lQh">✅ Confira se entendeu</h2><form id="lQForm"><p id="lQ"></p><div class="lesson-answer"><input id="lA" autocomplete="off" aria-labelledby="lQ" placeholder="Sua resposta"><button type="submit">Conferir</button></div><p id="lFb" class="lesson-fb" aria-live="polite"></p><div class="lesson-qtools"><button type="button" id="lHint">Dica</button><button type="button" id="lShow">Mostrar resposta</button>${qs.length > 1 ? `<button type="button" id="lOther">Outra pergunta</button>` : ""}</div></form></section>` : ""}
        <section class="lesson-see"><h2>Onde ver no site</h2><ul>${k.see.map((s) => `<li><a href="${esc(s.href)}">${esc(s.label)} →</a></li>`).join("")}</ul></section>
        <section class="lesson-notes"><h2>Minhas anotações deste assunto</h2><ul id="lNotes"></ul><form id="lNoteForm" class="lesson-answer"><input id="lNoteText" autocomplete="off" placeholder="Ex.: lembrar que Re não tem unidade" aria-label="Nova anotação"><button type="submit">Anotar</button></form></section>
        <div class="lesson-actions">
          <button type="button" id="lDone" class="${done.has(k.id) ? "on" : ""}">${done.has(k.id) ? "✓ Entendido" : "Marcar como entendido"}</button>
          <button type="button" id="lAsk">💬 Pedir ao tutor para explicar de outro jeito</button>
          <button type="button" id="lQuiz">💬 Treinar com o tutor</button>
        </div>
        <nav class="lesson-pager" aria-label="Assuntos vizinhos">
          ${prev ? `<a href="#aprender/${prev.id}">← ${esc(prev.title)}</a>` : "<span></span>"}
          ${next ? `<a href="#aprender/${next.id}" class="next">${esc(next.title)} →</a>` : `<a href="#aprender" class="next">Fim da trilha 🎉</a>`}
        </nav>
      </article>`;
    if (qs.length) setupCheck(qs);
    paintLessonNotes();
    $("#lNoteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const t = $<HTMLInputElement>("#lNoteText");
      if (!t.value.trim()) return;
      addNote({ lesson: k.id, text: t.value });
      t.value = "";
    });
    $("#lDone").addEventListener("click", () => {
      if (done.has(k.id)) done.delete(k.id); else done.add(k.id);
      save(DONE_KEY, [...done]);
      const b = $("#lDone");
      b.classList.toggle("on", done.has(k.id));
      b.textContent = done.has(k.id) ? "✓ Entendido" : "Marcar como entendido";
      paintNav();
    });
    $("#lAsk").addEventListener("click", () => chat.ask("Explica de outro jeito"));
    $("#lQuiz").addEventListener("click", () => chat.ask("Me teste disso"));
  }

  function paintLessonNotes() {
    const el = root.querySelector<HTMLElement>("#lNotes");
    if (!el || !current) return;
    const list = loadNotes().filter((n) => n.lesson === current!.id);
    el.innerHTML = list.length ? list.map((n) => `<li>${esc(n.text)}</li>`).join("") : `<li class="empty">Nenhuma ainda. Também dá para anotar pelo chat: <code>/nota texto</code></li>`;
  }
  window.addEventListener(NOTES_EVENT, paintLessonNotes);

  function setupCheck(qs: Question[]) {
    let tries = 0;
    const show = () => {
      const q = qs[qIdx % qs.length];
      tries = 0;
      $("#lQ").textContent = q.q + (q.kind === "num" && q.unit ? ` (em ${q.unit})` : "");
      $("#lFb").textContent = ""; $("#lFb").className = "lesson-fb";
      $<HTMLInputElement>("#lA").value = "";
    };
    const q = () => qs[qIdx % qs.length];
    const answer = (x: Question) => (x.kind === "num" ? `${new Intl.NumberFormat("pt-BR", { maximumSignificantDigits: 4 }).format(x.answer)}${x.unit ? ` ${x.unit}` : ""}` : x.model);
    const say = (cls: string, html: string) => { const fb = $("#lFb"); fb.className = `lesson-fb ${cls}`; fb.innerHTML = html; };
    $("#lQForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = $<HTMLInputElement>("#lA").value;
      if (!raw.trim()) return;
      const r = checkAnswer(q(), raw);
      if (r === "ok") say("ok", `<b>Isso!</b> ${md(q().why)}`);
      else if (tries++ === 0) say(r === "partial" ? "partial" : "wrong", `${r === "partial" ? "Quase, falta um pedaço." : "Ainda não."} Tente de novo ou peça uma dica.`);
      else say("wrong", `A resposta: <b>${esc(answer(q()))}</b>. ${md(q().why)}`);
    });
    $("#lHint").addEventListener("click", () => say("hint", `💡 ${md(q().hint ?? (q().kind === "num" ? "Use os números do exemplo do projeto e confira as unidades." : current!.oneLiner))}`));
    $("#lShow").addEventListener("click", () => say("wrong", `A resposta: <b>${esc(answer(q()))}</b>. ${md(q().why)}`));
    root.querySelector("#lOther")?.addEventListener("click", () => { qIdx++; show(); });
    show();
  }

  // ---------- glossário ----------
  function glossary() {
    current = null;
    const terms = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, "pt-BR"));
    main.innerHTML = `
      <article class="lesson">
        <p class="eyebrow">Consulta rápida</p>
        <h1>Glossário</h1>
        <input id="lFilter" class="learn-filter" type="search" placeholder="Filtrar termos…" aria-label="Filtrar termos">
        <dl class="learn-gloss" id="lGloss">${terms.map((t) => {
          const k = t.concept ? conceptById(t.concept) : undefined;
          return `<div data-t="${esc((t.term + " " + t.def).toLowerCase())}"><dt>${esc(t.term)}</dt><dd>${md(t.def)}${k ? ` <a href="#aprender/${k.id}">Ver assunto: ${esc(k.title)} →</a>` : ""}</dd></div>`;
        }).join("")}</dl>
      </article>`;
    $("#lFilter").addEventListener("input", (e) => {
      const f = (e.target as HTMLInputElement).value.trim().toLowerCase();
      root.querySelectorAll<HTMLElement>("#lGloss > div").forEach((d) => (d.hidden = !!f && !d.dataset.t!.includes(f)));
    });
  }

  // ---------- rota ----------
  function route() {
    const m = /^#aprender(?:\/([\w-]+))?$/.exec(location.hash);
    if (!m) {
      if (!open) return;
      open = false;
      root.hidden = true;
      document.body.classList.remove("mode-learn");
      return;
    }
    if (!open) {
      open = true;
      root.hidden = false;
      document.body.classList.add("mode-learn");
    }
    const k = m[1] ? conceptById(m[1]) : undefined;
    if (m[1] === "glossario") glossary();
    else if (k) lesson(k);
    else home();
    paintNav();
    main.scrollTop = 0;
    main.focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", route);
  route();
}
