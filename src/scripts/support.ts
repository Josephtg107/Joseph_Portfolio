import { langOf, translator } from '../data/lang';
import { all, must, reducedMotion } from './dom';

const STEP_MS = 650;

/** La demo de escritorio: manda un mensaje y enseña hasta qué filtro llega. */
export function initSupport(): void {
  const t = translator(langOf(document.documentElement.lang));
  const demo = must('[data-support]');
  const messages = all('[data-stop]', demo);
  const steps = all('[data-step]', demo);
  const result = must('[data-result-out]', demo);
  const why = must('[data-why-out]', demo);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const paint = (at: number) =>
    steps.forEach((step, i) => {
      step.dataset.step = i < at ? 'passed' : i === at ? 'here' : 'pending';
    });

  const send = (message: HTMLElement) => {
    clearTimeout(timer);
    for (const m of messages) m.setAttribute('aria-pressed', String(m === message));
    const stop = Number(message.dataset.stop);

    const advance = (at: number) => {
      paint(at);
      if (at < stop) {
        timer = setTimeout(() => advance(at + 1), STEP_MS);
        return;
      }
      result.textContent = message.dataset.result!;
      why.textContent = message.dataset.why!;
    };

    if (stop > 0 && !reducedMotion()) {
      result.textContent = t('Va en camino…', 'On its way…');
      why.textContent = t('Todavía nadie ha contestado.', 'No one has answered yet.');
      advance(0);
    } else {
      advance(stop);
    }
  };

  for (const message of messages) message.addEventListener('click', () => send(message));
}
