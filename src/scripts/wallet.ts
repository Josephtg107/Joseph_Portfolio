import { all, must } from './dom';

export function initWallet(): void {
  const wallet = must('[data-wallet]');
  const panel = wallet.closest<HTMLElement>('.panel')!;
  const passes = all('[data-pass]', wallet);

  const pick = (chosen: HTMLElement) => {
    let position = 1;
    for (const pass of passes) pass.dataset.pos = pass === chosen ? '0' : String(position++);
    panel.dataset.color = chosen.dataset.pass;
  };

  for (const pass of passes) must('button', pass).addEventListener('click', () => pick(pass));
}
