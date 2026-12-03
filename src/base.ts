export const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
export const MIN_BASE = 2;
export const MAX_BASE = 36;

export class BaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BaseError";
  }
}

export function validateBase(base: number): number {
  if (!Number.isInteger(base) || base < MIN_BASE || base > MAX_BASE) {
    throw new BaseError(`base must be an integer from ${MIN_BASE} to ${MAX_BASE}`);
  }
  return base;
}

export function digitValue(ch: string): number {
  return DIGITS.indexOf(ch.toLowerCase());
}

export function parseInteger(text: string, base: number): number {
  validateBase(base);
  const raw = text.trim();
  if (raw.length === 0) {
    throw new BaseError("input is empty");
  }
  let sign = 1;
  let body = raw;
  const first = body[0];
  if (first === "-" || first === "+") {
    sign = first === "-" ? -1 : 1;
    body = body.slice(1);
  }
  if (body.length === 0) {
    throw new BaseError("input has a sign but no digits");
  }
  let value = 0;
  let digits = 0;
  for (const ch of body) {
    if (ch === "_") {
      continue;
    }
    const d = digitValue(ch);
    if (d < 0) {
      throw new BaseError(`character ${ch} is not a digit`);
    }
    if (d >= base) {
      throw new BaseError(`digit ${ch} does not exist in base ${base}`);
    }
    value = value * base + d;
    digits += 1;
    if (!Number.isSafeInteger(value)) {
      throw new BaseError("value leaves the safe integer range");
    }
  }
  if (digits === 0) {
    throw new BaseError("input contains no digits");
  }
  return sign * value;
}

export function groupDigits(digits: string, size: number): string {
  if (!Number.isInteger(size) || size < 1) {
    throw new BaseError("group size must be a positive integer");
  }
  const parts: string[] = [];
  for (let end = digits.length; end > 0; end -= size) {
    parts.unshift(digits.slice(Math.max(0, end - size), end));
  }
  return parts.join(" ");
}

export function formatInteger(value: number, base: number, group = 0, upper = false): string {
  validateBase(base);
  if (!Number.isSafeInteger(value)) {
    throw new BaseError("value must be a safe integer");
  }
  const negative = value < 0;
  let rest = Math.abs(value);
  let out = "";
  if (rest === 0) {
    out = "0";
  }
  while (rest > 0) {
    out = DIGITS[rest % base] + out;
    rest = Math.floor(rest / base);
  }
  if (group > 0) {
    out = groupDigits(out, group);
  }
  if (upper) {
    out = out.toUpperCase();
  }
  return negative ? `-${out}` : out;
}

export function convert(text: string, from: number, to: number, group = 0, upper = false): string {
  const value = parseInteger(text, from);
  return formatInteger(value, to, group, upper);
}
