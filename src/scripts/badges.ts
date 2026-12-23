import { all, must, reducedMotion } from './dom';

const SPRING = 0.012;
const DAMPING = 0.972;
const MAX_ANGLE = 38;
const STEP_MS = 1000 / 60;
const DEGREES = 180 / Math.PI;

interface Pendulum {
  el: HTMLElement;
  angle: number;
  speed: number;
}

interface Drag {
  body: Pendulum;
  startX: number;
  anchorX: number;
  anchorY: number;
  offset: number;
  target: number;
}

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

export interface Badges {
  count: number;
  /** Pone un gafete al centro; `within` (0 a 1) es cuánto va de su turno. */
  present(index: number, within: number): void;
}

/** Cada gafete es un péndulo: se voltea al tocarlo, se jala con el mouse y se mece al deslizar el riel. */
export function initBadges(): Badges {
  const rail = must('[data-rail]');
  const still = reducedMotion();
  const bodies: Pendulum[] = all('[data-badge]', rail).map((el) => ({ el, angle: 0, speed: 0 }));
  let drag: Drag | null = null;
  let dragged = false;
  let frame = 0;
  let last = 0;

  const step = () => {
    for (const body of bodies) {
      if (drag?.body === body) body.speed = (drag.target - body.angle) * 0.35;
      else body.speed = (body.speed - body.angle * SPRING) * DAMPING;
      body.angle = clamp(body.angle + body.speed, MAX_ANGLE);
    }
  };

  // Paso fijo: a 120 Hz se mecen a la misma velocidad que a 60.
  const tick = (now: number) => {
    let pending = Math.min(now - last, 100);
    for (; pending >= STEP_MS; pending -= STEP_MS) step();
    last = now - pending;

    let moving = drag !== null;
    for (const body of bodies) {
      if (Math.abs(body.angle) + Math.abs(body.speed) > 0.02) moving = true;
      else if (!drag) body.angle = body.speed = 0;
      body.el.style.transform = body.angle ? `rotate(${body.angle.toFixed(2)}deg)` : '';
    }
    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (still || frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const flip = (body: Pendulum, flipped: boolean) => {
    body.el.toggleAttribute('data-flipped', flipped);
    must('button', body.el).setAttribute('aria-pressed', String(flipped));
    body.speed += 0.9;
    wake();
  };

  const angleTo = (d: Pick<Drag, 'anchorX' | 'anchorY'>, event: PointerEvent) =>
    -Math.atan2(event.clientX - d.anchorX, Math.max(180, event.clientY - d.anchorY)) * DEGREES;

  for (const body of bodies) {
    const button = must('button', body.el);
    button.addEventListener('click', () => {
      if (dragged) return;
      flip(body, !body.el.hasAttribute('data-flipped'));
    });
    button.addEventListener('pointerdown', (event) => {
      dragged = false;
      // Con el dedo el gesto es deslizar el riel; jalar es sólo para mouse.
      if (still || event.pointerType !== 'mouse' || event.button !== 0) return;
      const box = rail.getBoundingClientRect();
      const anchor = {
        anchorX: box.left + body.el.offsetLeft - rail.offsetLeft - rail.scrollLeft + body.el.offsetWidth / 2,
        anchorY: box.top,
      };
      drag = { ...anchor, body, startX: event.clientX, offset: body.angle - angleTo(anchor, event), target: body.angle };
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove', (event) => {
      if (drag?.body !== body) return;
      if (Math.abs(event.clientX - drag.startX) > 6) dragged = true;
      drag.target = clamp(angleTo(drag, event) + drag.offset, MAX_ANGLE);
      wake();
    });
    button.addEventListener('lostpointercapture', () => {
      drag = null;
      wake();
    });
  }

  let scrolled = rail.scrollLeft;
  rail.addEventListener(
    'scroll',
    () => {
      const push = clamp((rail.scrollLeft - scrolled) * 0.02, 0.6);
      scrolled = rail.scrollLeft;
      for (const body of bodies) body.speed = clamp(body.speed + push, 2.2);
      wake();
    },
    { passive: true },
  );

  if (!still)
    new IntersectionObserver(
    ([entry]) => {
      if (!entry!.isIntersecting) return;
      bodies.forEach((body, i) => (body.speed += (i % 2 ? -1 : 1) * (0.5 + i * 0.08)));
      wake();
    },
    { threshold: 0.25 },
  ).observe(rail);

  let turned = -1;
  return {
    count: bodies.length,
    present(index, within) {
      // Cada gafete se queda quieto casi todo su turno y al final deja pasar al siguiente.
      const t = index < bodies.length - 1 ? Math.max(0, (within - 0.7) / 0.3) : 0;
      const place = (index + t * t * (3 - 2 * t)) / (bodies.length - 1);
      rail.scrollLeft = place * (rail.scrollWidth - rail.clientWidth);

      const showsBack = within > 0.22 && (within < 0.72 || index === bodies.length - 1);
      const next = showsBack ? index : -1;
      if (next === turned) return;
      if (bodies[turned]?.el.hasAttribute('data-flipped')) flip(bodies[turned]!, false);
      if (next >= 0) flip(bodies[next]!, true);
      turned = next;
    },
  };
}
