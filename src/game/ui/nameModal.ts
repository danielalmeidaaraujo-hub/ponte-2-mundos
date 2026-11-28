/**
 * Diálogo HTML para digitar o apelido.
 * Usar um input real garante o teclado nativo no celular e acessibilidade.
 */

let onConfirm: ((name: string) => void) | null = null;
let bound = false;

function el<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function sanitize(value: string): string {
  return value
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 14);
}

function showError(message: string): void {
  const error = el<HTMLParagraphElement>('name-error');
  if (error) error.textContent = message;
}

function close(): void {
  const modal = el<HTMLDivElement>('name-modal');
  modal?.classList.add('hidden');
  const input = el<HTMLInputElement>('name-input');
  input?.blur();
}

function confirm(): void {
  const input = el<HTMLInputElement>('name-input');
  if (!input) return;

  const name = sanitize(input.value);
  if (name.length < 2) {
    showError('Escolha um apelido com pelo menos 2 caracteres.');
    input.focus();
    return;
  }

  showError('');
  const handler = onConfirm;
  onConfirm = null;
  close();
  handler?.(name);
}

function bindOnce(): void {
  if (bound) return;
  bound = true;

  el<HTMLButtonElement>('name-save')?.addEventListener('click', confirm);
  el<HTMLButtonElement>('name-cancel')?.addEventListener('click', () => {
    onConfirm = null;
    showError('');
    close();
  });

  const input = el<HTMLInputElement>('name-input');
  input?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      confirm();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onConfirm = null;
      showError('');
      close();
    } else {
      showError('');
    }
  });

  el<HTMLDivElement>('name-modal')?.addEventListener('pointerdown', (event) => {
    if (event.target === event.currentTarget) {
      onConfirm = null;
      showError('');
      close();
    }
  });
}

export function openNameModal(current: string, handler: (name: string) => void): void {
  bindOnce();

  const modal = el<HTMLDivElement>('name-modal');
  const input = el<HTMLInputElement>('name-input');
  if (!modal || !input) return;

  onConfirm = handler;
  input.value = current;
  showError('');
  modal.classList.remove('hidden');

  window.setTimeout(() => {
    input.focus();
    input.select();
  }, 60);
}

export function isNameModalOpen(): boolean {
  const modal = el<HTMLDivElement>('name-modal');
  return !!modal && !modal.classList.contains('hidden');
}
