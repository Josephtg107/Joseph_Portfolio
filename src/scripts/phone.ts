import { all, must } from './dom';

export interface Phone {
  show(app: string | null): void;
  onOpen(listener: (app: string) => void): void;
  onHome(listener: () => void): void;
}

export function initPhone(): Phone {
  const phone = must('[data-phone]');
  const panel = phone.closest<HTMLElement>('.panel')!;
  const icons = all('[data-open-app]', phone);
  const home = must('[data-phone-home]', phone);

  return {
    show(app) {
      const view = app ?? 'inicio';
      const previous = phone.dataset.app;
      if (previous === view) return;

      const icon = icons.find((i) => i.dataset.openApp === app);
      if (icon) {
        // La app crece desde el ícono que se tocó.
        phone.style.setProperty('--from-x', `${icon.offsetLeft + icon.offsetWidth / 2 + icon.parentElement!.offsetLeft}px`);
        phone.style.setProperty('--from-y', `${icon.offsetTop + icon.offsetHeight / 2 + icon.parentElement!.offsetTop}px`);
      }
      const hadFocus = phone.contains(document.activeElement);
      phone.dataset.app = view;
      panel.dataset.app = view;
      for (const screen of all('[data-app-screen]', phone)) screen.hidden = screen.dataset.appScreen !== app;
      for (const el of all('[data-view]', panel)) el.hidden = el.dataset.view !== view;
      must('.home', phone).inert = app !== null;
      home.hidden = app === null;

      if (!hadFocus) return;
      if (app) home.focus({ preventScroll: true });
      else icons.find((i) => i.dataset.openApp === previous)?.focus({ preventScroll: true });
    },
    onOpen(listener) {
      for (const icon of icons) icon.addEventListener('click', () => listener(icon.dataset.openApp!));
    },
    onHome(listener) {
      home.addEventListener('click', listener);
    },
  };
}
