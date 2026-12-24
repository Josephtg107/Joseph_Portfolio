/** Lo que manda el formulario. Lo usan la página y el Worker, para que las reglas sean las mismas. */
export interface Message {
  name: string;
  email: string;
  text: string;
}

export const LIMITS = { name: 80, email: 160, text: 4000 } as const;

const EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;

export function checkMessage(data: unknown): Message | null {
  if (typeof data !== 'object' || data === null) return null;
  const fields = data as Record<string, unknown>;
  const read = (key: keyof typeof LIMITS) => {
    const value = fields[key];
    return typeof value === 'string' && value.trim().length <= LIMITS[key] ? value.trim() : '';
  };
  // El nombre va en el asunto: sin saltos de línea.
  const message = { name: read('name').replace(/\s+/g, ' '), email: read('email'), text: read('text') };
  return message.name && message.text && EMAIL.test(message.email) ? message : null;
}
