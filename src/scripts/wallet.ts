import { all, must } from './dom';

export interface Wallet {
  count: number;
  show(index: number): void;
  onPick(listener: (index: number) => void): void;
}

export function initWallet(): Wallet {
  const wallet = must('[data-wallet]');
  const panel = wallet.closest<HTMLElement>('.panel')!;
  const passes = all('[data-pass]', wallet);
  let current = 0;

  return {
    count: passes.length,
    show(index) {
      if (index === current) return;
      current = index;
      let position = 1;
      passes.forEach((pass, i) => (pass.dataset.pos = i === index ? '0' : String(position++)));
      panel.dataset.color = passes[index]!.dataset.pass;
    },
    onPick(listener) {
      passes.forEach((pass, i) => must('button', pass).addEventListener('click', () => listener(i)));
    },
  };
}
