import { all, must } from './dom';

/** La pila de tarjetas de Vissi en escritorio: la que se toca pasa al frente. */
export function initWallet(): void {
  const wallet = must('[data-wallet]');
  const panel = wallet.closest<HTMLElement>('.panel')!;
  const passes = all('[data-pass]', wallet);

  passes.forEach((pass, index) =>
    must('button', pass).addEventListener('click', () => {
      let position = 1;
      passes.forEach((other, i) => (other.dataset.pos = i === index ? '0' : String(position++)));
      panel.dataset.color = pass.dataset.pass;
    }),
  );
}
