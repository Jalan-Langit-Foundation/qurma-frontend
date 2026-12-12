const COUNTRY_CODE = "62";

const LOCAL_PHONE_MAX_DIGITS = 12;

export function toLocalPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith(COUNTRY_CODE)) return digits.slice(COUNTRY_CODE.length);
  return digits.replace(/^0+/, "");
}

function toLocalInput(value: string): string {
  const digits = value.replace(/\D/g, "");
  const hasCountryCode =
    digits.startsWith(COUNTRY_CODE) &&
    (value.trim().startsWith("+") || digits.startsWith(`${COUNTRY_CODE}8`));
  const local = hasCountryCode
    ? digits.slice(COUNTRY_CODE.length)
    : digits.replace(/^0+/, "");
  return local.slice(0, LOCAL_PHONE_MAX_DIGITS);
}

export function toFullPhone(localInput: string): string {
  const local = toLocalInput(localInput);
  return local ? `${COUNTRY_CODE}${local}` : "";
}

export function formatPhoneDisplay(value: string): string {
  const local = toLocalPhone(value);
  if (!local) return "";
  const groups = [local.slice(0, 3), local.slice(3, 7), local.slice(7)];
  return `+${COUNTRY_CODE} ${groups.filter(Boolean).join(" ")}`;
}
