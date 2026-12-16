import { IMoney, MONEY_CURRENCIES, MoneyCurrency } from "@/src/types/styleProperties";

const infoOf = (code: MoneyCurrency) => MONEY_CURRENCIES.find((c) => c.code === code) ?? MONEY_CURRENCIES[0];

export const amountOf = (money: IMoney) => {
  const n = Number(money.amount.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

export const convert = (money: IMoney, to: MoneyCurrency) =>
  (amountOf(money) * infoOf(money.currency).usd) / infoOf(to).usd;

export const moneyText = (money: IMoney) => (money.amount ? `${money.amount} ${infoOf(money.currency).symbol}` : "");

/** "14.99€" / "150BDT" (styles list) → money. */
export const parseMoney = (text: string, fallback: MoneyCurrency): IMoney => ({
  amount: text.match(/\d+([.,]\d+)?/)?.[0] ?? "",
  currency: MONEY_CURRENCIES.find((c) => text.includes(c.code) || text.includes(c.symbol))?.code ?? fallback,
});

/** Digits and one decimal separator with at most two decimals; no letters. */
export const cleanMoney = (raw: string) => {
  const [whole, ...rest] = raw.replace(/[^\d.,]/g, "").split(/[.,]/);
  return rest.length ? `${whole}.${rest.join("").slice(0, 2)}` : whole;
};

/** FOB ÷ Retail Price, both in dollars; null until both are filled in. */
export const pprOf = (fob: IMoney, retail: IMoney) => {
  const price = convert(retail, "USD");
  return amountOf(fob) > 0 && price > 0 ? convert(fob, "USD") / price : null;
};

/** 0.8 and more = red, below 0.15 = green, between = yellow. */
export const pprTone = (ppr: number) => (ppr >= 0.8 ? "red" : ppr < 0.15 ? "green" : "yellow");
