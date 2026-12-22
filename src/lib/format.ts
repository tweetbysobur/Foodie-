export const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

export const minutes = ([lo, hi]: [number, number]) => `${lo}-${hi} min`;

export const shortDate = (t: number) =>
  new Date(t).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export const clockTime = (t: number) => new Date(t).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });

/** For display only: "0803 123 4567" becomes "+234 8031***67". Forms and saved orders keep the full number. */
export const maskPhone = (p: string) => {
  const local = p.replace(/\D/g, "").replace(/^(234|0)/, "");
  return local.length === 10 ? `+234 ${local.slice(0, 4)}***${local.slice(-2)}` : p;
};

/** "12 Olorunsogo Street" becomes "12 O***et". Very short text shows its first character only. */
const maskText = (t: string) => (t.length > 8 ? `${t.slice(0, 4)}***${t.slice(-2)}` : `${t.slice(0, 1)}***`);

/** Street hidden, area and city readable, so you can still tell your addresses apart. */
export const maskAddress = (a: { line: string; area: string; city: string }) => `${maskText(a.line.trim())}, ${a.area}, ${a.city}`;

/** "gentle@mail.com" becomes "ge***@mail.com". */
export const maskEmail = (e: string) => {
  const at = e.lastIndexOf("@");
  return at > 0 ? `${e.slice(0, at > 3 ? 2 : 1)}***${e.slice(at)}` : maskText(e);
};
