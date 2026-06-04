export function formatMMK(n: number): string {
  if (!Number.isInteger(n)) {
    n = Math.round(n);
  }
  return `${n.toLocaleString("en-US")} Ks`;
}

export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");

  if (digits.length === 11 && digits.startsWith("09")) {
    return `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5, 8)}-${digits.slice(8)}`;
  }

  if (digits.length === 10 && digits.startsWith("09")) {
    return `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5, 8)}-${digits.slice(8)}`;
  }

  if (digits.length === 9) {
    return `0${digits.slice(0, 1)}-${digits.slice(1, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`;
  }

  if (digits.length >= 11 && digits.startsWith("959")) {
    return `09-${digits.slice(3, 6)}-${digits.slice(6, 9)}-${digits.slice(9)}`;
  }

  return phone;
}

export function isValidMyanmarPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("09")) return true;
  if (digits.length === 10 && digits.startsWith("09")) return true;
  if (digits.length === 9) return true;
  if (digits.length >= 11 && digits.startsWith("959")) return true;
  return false;
}

export function formatDateDDMMYYYY(iso: string): string {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return iso;
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}
