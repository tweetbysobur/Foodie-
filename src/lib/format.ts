export const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

export const minutes = ([lo, hi]: [number, number]) => `${lo}-${hi} min`;

export const shortDate = (t: number) =>
  new Date(t).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export const clockTime = (t: number) => new Date(t).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });

/** For display only: "0803 123 4567" becomes "+234 8031***67". Forms and orders keep the full number. */
export const maskPhone = (p: string) => {
  const local = p.replace(/\D/g, "").replace(/^(234|0)/, "");
  return local.length === 10 ? `+234 ${local.slice(0, 4)}***${local.slice(-2)}` : p;
};
