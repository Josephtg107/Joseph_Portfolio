import { checkMessage } from '../data/message';
import { langOf, translator } from '../data/lang';
import { must } from './dom';

export interface Contact {
  show(open: boolean): void;
  /** Se quiso cerrar: con el botón, con Escape o tocando afuera. */
  onClose(listener: () => void): void;
}

export function initContact(): Contact {
  const t = translator(langOf(document.documentElement.lang));
  const ERRORS: Record<string, string> = {
    limit: t('Van varios mensajes seguidos. Espera un minuto y vuelve a intentarlo.', 'That’s several messages in a row. Wait a minute and try again.'),
    fields: t('Revisa tu nombre, tu correo y el mensaje.', 'Check your name, email and message.'),
  };
  const FAILED = t('No se pudo mandar desde aquí. Tu mensaje sigue escrito: mándalo desde tu correo.', 'It couldn’t be sent from here. Your message is still there: send it from your own email.');
  const dialog = must<HTMLDialogElement>('[data-contact]');
  const form = must<HTMLFormElement>('form', dialog);
  const button = must<HTMLButtonElement>('[type="submit"]', form);
  const error = must('[data-contact-error]', dialog);
  const byHand = must<HTMLAnchorElement>('[data-contact-mail]', dialog);
  const done = must('[data-contact-done]', dialog);
  let close = () => {};

  const fail = (text: string, offerMail: boolean) => {
    error.textContent = text;
    error.hidden = false;
    byHand.hidden = !offerMail;
    (offerMail ? byHand : error).scrollIntoView({ block: 'nearest' });
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const data = Object.fromEntries(new FormData(form));
    const message = checkMessage(data);
    if (!message) return fail(ERRORS.fields!, false);

    error.hidden = byHand.hidden = true;
    button.disabled = true;
    button.textContent = t('Mandando…', 'Sending…');
    byHand.href = `${byHand.dataset.contactMail}?subject=${encodeURIComponent(t('Hola, Ted', 'Hi Ted'))}&body=${encodeURIComponent(`${message.text}\n\n${message.name}`)}`;
    try {
      const response = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...message, website: data.website }),
      });
      if (response.ok) {
        must('[data-contact-email]', done).textContent = message.email;
        form.reset();
        form.hidden = true;
        done.hidden = false;
        done.focus();
      } else {
        const { error: code = '' } = (await response.json().catch(() => ({}))) as { error?: string };
        fail(ERRORS[code] ?? FAILED, !ERRORS[code]);
      }
    } catch {
      fail(FAILED, true);
    } finally {
      button.disabled = false;
      button.textContent = t('Mandar', 'Send');
    }
  });

  must('[data-contact-close]', dialog).addEventListener('click', () => close());
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('click', (event) => event.target === dialog && close());

  return {
    show(open) {
      if (open === dialog.open) return;
      if (!open) return dialog.close();
      form.hidden = false;
      done.hidden = true;
      dialog.showModal();
    },
    onClose(listener) {
      close = listener;
    },
  };
}
