import type { GameFactory } from './types';

// Stand-in for games that don't exist yet: lets every stub be walked through.
// gameConfig: { title, hasBonus }.
export const createPlaceholder: GameFactory = (ctx) => {
  const cfg = (ctx.config ?? {}) as { title?: string; hasBonus?: boolean };
  const card = document.createElement('div');
  card.className = 'card placeholder-game';
  card.innerHTML = `
    <p class="eyebrow">Coming soon</p>
    <h2></h2>
    <p class="muted">The game for this entry will live here.</p>
    <div class="stack"></div>`;
  card.querySelector('h2')!.textContent = cfg.title ?? 'A puzzle';
  const stack = card.querySelector('.stack')!;
  let done = false;
  const finish = (bonus: boolean) => {
    if (done) return;
    done = true;
    ctx.sfx.play('good');
    ctx.complete({ bonus });
  };
  const b1 = document.createElement('button');
  b1.className = 'btn primary';
  b1.textContent = 'Pretend I solved it';
  b1.onclick = () => finish(false);
  stack.appendChild(b1);
  if (cfg.hasBonus) {
    const b2 = document.createElement('button');
    b2.className = 'btn';
    b2.textContent = '…with the bonus';
    b2.onclick = () => finish(true);
    stack.appendChild(b2);
  }
  ctx.root.appendChild(card);
  return {
    finishNow: () => finish(false),
    destroy: () => card.remove(),
  };
};
