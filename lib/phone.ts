const COUNTRY_CODE = "62";

export function toLocalPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith(COUNTRY_CODE)) return digits.slice(COUNTRY_CODE.length);
  return digits.replace(/^0+/, "");
}

export function toFullPhone(localInput: string): string {
  const local = toLocalPhone(localInput);
  return local ? `${COUNTRY_CODE}${local}` : "";
}

export function formatPhoneDisplay(value: string): string {
  const local = toLocalPhone(value);
  if (!local) return "";
  const groups = [local.slice(0, 3), local.slice(3, 7), local.slice(7)];
  return `+${COUNTRY_CODE} ${groups.filter(Boolean).join(" ")}`;
}
