// Chat flutuante do tutor, aberto para o grupo todo: aparece no Estudo, no Aprender e na área do Carlos
// (no modo Apresentação fica escondido). O contexto vem do endereço: tela do Carlos ou lição aberta.

import { Tutor } from "./tutor";
import type { Context, Live, Reply } from "./tutor";
import { conceptById } from "./concepts";

// ---------- armazenamento (o navegador pode bloquear) ----------
export function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
export function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* sem armazenamento */ }
}
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
/** texto do tutor → HTML seguro: **negrito** e quebras de linha */
export const rich = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");

// ---------- anotações compartilhadas (chat, área do Carlos e modo Aprender) ----------
export interface Note { screen?: number; lesson?: string; text: string; at: number }
const NOTES_KEY = "a3-carlos-notas"; // mesma chave de antes: as anotações antigas continuam lá
const CHAT_KEY = "a3-tutor-chat";
const SCORE_KEY = "a3-tutor-placar";
export const NOTES_EVENT = "a3-notes";
export const loadNotes = () => load<Note[]>(NOTES_KEY, []);
export function saveNotes(list: Note[]) { save(NOTES_KEY, list); window.dispatchEvent(new Event(NOTES_EVENT)); }
export function addNote(n: Omit<Note, "at">) { saveNotes([...loadNotes(), { ...n, text: n.text.trim(), at: Date.now() }]); }
export const noteLabel = (n: Note) => (n.screen ? `Tela ${n.screen}` : n.lesson ? conceptById(n.lesson)?.title ?? "Lição" : "Geral");

interface ChatMsg { from: "me" | "bot"; text: string }
export interface ChatApi { open(): void; ask(text: string): void }

/** contexto a partir do endereço: #carlos/5 → tela 5 do Carlos; #aprender/reynolds → lição */
function hashContext(): Context {
  const c = /^#carlos(?:\/(\d+))?$/.exec(location.hash);
  if (c) return { scope: "carlos", screen: Math.max(4, Math.min(6, Number(c[1] ?? 4))) };
  const a = /^#aprender\/([\w-]+)$/.exec(location.hash);
  if (a && conceptById(a[1])) return { lesson: a[1] };
  return {};
}

export function initChat({ getLive }: { getLive: () => Live }): ChatApi {
  const fab = document.createElement("button");
  fab.type = "button"; fab.className = "chat-fab"; fab.id = "tutorFab";
  fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-controls", "tutorChat");
  fab.innerHTML = `<span aria-hidden="true">💬</span> Tutor`;
  const chat = document.createElement("section");
  chat.className = "chat"; chat.id = "tutorChat"; chat.hidden = true;
  chat.setAttribute("role", "dialog"); chat.setAttribute("aria-label", "Tutor do projeto");
  chat.innerHTML = `
    <header><div><b>Tutor · Water cooler</b><small id="tutorWhere">local, sem IA · ensina o projeto inteiro</small></div>
      <button type="button" data-act="clear" title="Limpar conversa">Limpar</button>
      <button type="button" data-act="close" class="chat-x" aria-label="Fechar chat">×</button></header>
    <div class="chat-log" aria-live="polite"></div>
    <div class="chat-chips"></div>
    <form class="chat-form"><input autocomplete="off" placeholder="Pergunte, responda ou peça uma aula…" aria-label="Mensagem para o tutor"><button type="submit">Enviar</button></form>`;
  document.body.append(chat, fab);

  const log = chat.querySelector<HTMLElement>(".chat-log")!;
  const chips = chat.querySelector<HTMLElement>(".chat-chips")!;
  const input = chat.querySelector<HTMLInputElement>("input")!;
  const where = chat.querySelector<HTMLElement>("#tutorWhere")!;
  const tutor = new Tutor();
  const score = load<{ ok: number; total: number }>(SCORE_KEY, { ok: 0, total: 0 });
  let chatLog = load<ChatMsg[]>(CHAT_KEY, []);
  let lastWhere = "";
  const ctx = (): Context => ({ ...hashContext(), live: getLive() });

  function bubble(m: ChatMsg) {
    const d = document.createElement("div");
    d.className = `msg ${m.from}`;
    d.innerHTML = rich(m.text);
    log.appendChild(d);
  }
  function setChips(list: string[] = []) {
    chips.innerHTML = list.map((c) => `<button type="button">${esc(c)}</button>`).join("");
  }
  function push(m: ChatMsg) {
    chatLog.push(m);
    chatLog = chatLog.slice(-100);
    save(CHAT_KEY, chatLog);
    bubble(m);
    log.scrollTop = log.scrollHeight;
  }
  function botSay(r: Reply) { push({ from: "bot", text: r.text }); setChips(r.chips); }

  function command(name: string, arg: string): Reply | null {
    const c = hashContext();
    if (name === "nota") {
      if (!arg.trim()) return { text: "Escreva o texto depois do comando: /nota falar mais devagar no Reynolds" };
      addNote({ screen: c.screen, lesson: c.lesson, text: arg });
      const label = c.screen ? `na tela ${c.screen}` : c.lesson ? `na lição ${conceptById(c.lesson)!.title}` : "nas gerais";
      return { text: `📝 Anotação salva ${label}.`, chips: ["/notas"] };
    }
    if (name === "notas") {
      const list = loadNotes();
      return { text: list.length ? `**Suas anotações**\n${list.map((n) => `• ${noteLabel(n)}: ${n.text}`).join("\n")}` : "Nenhuma anotação ainda. Use /nota texto." };
    }
    if (name === "placar") return { text: `Placar de todas as sessões: **${score.ok} de ${score.total}**.` };
    return null;
  }

  function send(text: string) {
    text = text.trim();
    if (!text) return;
    push({ from: "me", text });
    const cmd = /^\/(\w+)\s*([\s\S]*)$/.exec(text);
    let reply = cmd ? command(cmd[1], cmd[2]) : null;
    if (!reply) {
      const before = tutor.score.total, beforeOk = tutor.score.ok;
      reply = tutor.reply(text, ctx());
      if (tutor.score.total > before) {
        score.total += tutor.score.total - before; score.ok += tutor.score.ok - beforeOk;
        save(SCORE_KEY, score);
      }
    }
    const r = reply;
    // pequena pausa: parece conversa, e respostas longas demoram um pouco mais
    setTimeout(() => botSay(r), Math.min(700, 200 + r.text.length * 0.6));
  }
  chat.querySelector("form")!.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); input.value = ""; });
  chips.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button");
    if (b) send(b.textContent ?? "");
  });

  function whereText() {
    const c = hashContext();
    return c.screen ? `contexto: tela ${c.screen} (área do Carlos)` : c.lesson ? `contexto: ${conceptById(c.lesson)!.title}` : "local, sem IA · ensina o projeto inteiro";
  }
  function setChat(show: boolean) {
    chat.hidden = !show;
    fab.setAttribute("aria-expanded", String(show));
    fab.classList.toggle("on", show);
    if (!show) return;
    const w = whereText();
    where.textContent = w;
    if (!log.childElementCount) {
      chatLog.forEach(bubble);
      if (!chatLog.length) botSay(tutor.greet(ctx()));
      else setChips(["Me ensine do começo", "Me teste", "Revisar o que errei", "Ajuda"]);
    } else if (w !== lastWhere && lastWhere) {
      // mudou de tela ou de lição: o tutor comenta o novo contexto
      botSay(tutor.greet(ctx()));
    }
    lastWhere = w;
    log.scrollTop = log.scrollHeight;
    input.focus({ preventScroll: true });
  }
  fab.addEventListener("click", () => setChat(chat.hidden));
  chat.querySelector('[data-act="close"]')!.addEventListener("click", () => { setChat(false); fab.focus(); });
  chat.querySelector('[data-act="clear"]')!.addEventListener("click", () => {
    chatLog = []; save(CHAT_KEY, chatLog); log.innerHTML = "";
    botSay(tutor.greet(ctx()));
    input.focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !chat.hidden) { setChat(false); fab.focus(); }
  });
  window.addEventListener("hashchange", () => {
    if (/^#apresentacao/.test(location.hash)) setChat(false);
    else if (!chat.hidden) { where.textContent = whereText(); }
  });

  return {
    open: () => setChat(true),
    ask: (text: string) => { setChat(true); send(text); },
  };
}
