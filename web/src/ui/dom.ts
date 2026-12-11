import { personal } from '../content/personal';
import { pipLines, type PipLineKey } from '../content/pip-lines';

type Attrs = Record<string, string | number | boolean | ((e: Event) => void) | undefined>;
type Child = Node | string | null | undefined | false;

/** Tiny element builder: h('button.btn.primary', { onclick }, 'Go'). */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K | `${K}.${string}`,
  attrs?: Attrs,
  ...children: Child[]
): HTMLElementTagNameMap[K];
export function h(tag: string, attrs?: Attrs, ...children: Child[]): HTMLElement;
export function h(tag: string, attrs: Attrs = {}, ...children: Child[]): HTMLElement {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name);
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (typeof v === 'function') (el as unknown as Record<string, unknown>)[k] = v;
    else if (k === 'html') el.innerHTML = String(v);
    else if (k === 'class') el.className += ' ' + v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}

export function fillVars(text: string, vars: Record<string, string> = {}): string {
  return text.replace(/\{(\w+)\}/g, (all, k, offset: number) => {
    const v = vars[k] ?? (k === 'name' ? personal.herName : k === 'me' ? personal.myName : all);
    // capitalise a substituted name that starts a sentence ("your favourite person" -> "Your favourite person")
    const before = text.slice(0, offset);
    const startsSentence = /^["'“‘(]?$/.test(before) || /[.!?…]["'”’)]?\s+["'“‘]?$/.test(before);
    return v !== all && startsSentence ? v.charAt(0).toUpperCase() + v.slice(1) : v;
  });
}

/** One of Pip's lines for `key`, picked at random, with {placeholders} filled in. */
export function line(key: PipLineKey, vars: Record<string, string> = {}): string {
  const list = pipLines[key];
  return fillVars(list[Math.floor(Math.random() * list.length)], vars);
}

/** All of Pip's lines for `key`, in order (for two-part lines such as codeWrongBox). */
export function lines(key: PipLineKey, vars: Record<string, string> = {}): string[] {
  return pipLines[key].map((t) => fillVars(t, vars));
}

export function reducedMotion(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = h('textarea', { readonly: true }, text);
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}
