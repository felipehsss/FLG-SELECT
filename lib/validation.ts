export class InputError extends Error {}

export function field(form: FormData, key: string, label: string, max: number, optional = false) {
  const raw = form.get(key);
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value && !optional) throw new InputError(`Informe ${label}.`);
  if (value.length > max) throw new InputError(`O campo ${label} aceita até ${max} caracteres.`);
  return value;
}

export function positiveId(value: unknown) {
  if (typeof value !== 'string' || !/^\d{1,10}$/.test(value)) return null;
  const id = Number(value);
  return id > 0 && id <= 2147483647 ? id : null;
}

export function requiredId(form: FormData, key: string, label: string) {
  const id = positiveId(form.get(key));
  if (!id) throw new InputError(`Selecione ${label}.`);
  return id;
}

export function isDate(value: string) {
  if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(+date) && date.toISOString().slice(0, 10) === value;
}

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function documentDigit(base: string, weights: number[]) {
  const sum = weights.reduce((total, multiplier, index) => total + Number(base[index]) * multiplier, 0);
  return sum % 11 < 2 ? '0' : String(11 - (sum % 11));
}

export function isDocument(value: string) {
  if (!/^(\d{11}|\d{14})$/.test(value) || /^(\d)\1+$/.test(value)) return false;
  if (value.length === 11) {
    return value[9] === documentDigit(value, [10, 9, 8, 7, 6, 5, 4, 3, 2]) &&
      value[10] === documentDigit(value, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  }
  return value[12] === documentDigit(value, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) &&
    value[13] === documentDigit(value, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
}

export function moneyInput(value: string) {
  if (!/^\d{1,6}([.,]\d{1,2})?$/.test(value)) throw new InputError('Informe um valor unitário válido para cada item.');
  const [whole, decimal = ''] = value.split(/[.,]/);
  return Number(whole) * 100 + Number(decimal.padEnd(2, '0'));
}
