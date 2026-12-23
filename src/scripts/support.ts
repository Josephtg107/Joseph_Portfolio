import { all, must, reducedMotion } from './dom';

const STEP_MS = 650;

export interface Support {
  count: number;
  send(index: number): void;
  onPick(listener: (index: number) => void): void;
}

export function initSupport(): Support {
  const demo = must('[data-support]');
  const messages = all('[data-stop]', demo);
  const steps = all('[data-step]', demo);
  const result = must('[data-result-out]', demo);
  const why = must('[data-why-out]', demo);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let current = 0;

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
      result.textContent = 'Va en camino…';
      why.textContent = 'Todavía nadie ha contestado.';
      advance(0);
    } else {
      advance(stop);
    }
  };

  return {
    count: messages.length,
    send(index) {
      if (index === current) return;
      current = index;
      send(messages[index]!);
    },
    onPick(listener) {
      messages.forEach((message, i) => message.addEventListener('click', () => listener(i)));
    },
  };
}
