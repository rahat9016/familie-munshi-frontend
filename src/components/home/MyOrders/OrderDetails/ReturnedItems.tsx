import { ReturnedItemsProps } from "./types";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** The customer's returns: items sent back and the reasons. */
export default function ReturnedItems({ returns, choices }: ReturnedItemsProps) {
  return (
    <ol data-testid="returned-items" className="space-y-3">
      {returns.map((r, n) => (
        <li key={r.id} data-testid="returned" className="space-y-2 rounded-md border border-amber-300 p-3 text-sm">
          <p className="text-xs font-semibold text-muted-foreground">
            Return {returns.length > 1 ? `${n + 1} · ` : ""}
            {date(r.at)} · {r.qty} piece{r.qty === 1 ? "" : "s"}
          </p>
          {r.items.length > 0 && (
            <ul className="divide-y divide-border">
              {r.items.map((i) => {
                const c = choices.find((x) => x.lineIndex === i.lineIndex);
                return (
                  <li key={i.lineIndex} className="flex items-center justify-between gap-3 py-1">
                    <span className="min-w-0">
                      <span className="line-clamp-1 font-semibold text-foreground">{c?.name}</span>
                      {c?.sku && <span className="block text-xs text-muted-foreground">{c.sku}</span>}
                    </span>
                    <span className="shrink-0 font-semibold">× {i.qty}</span>
                  </li>
                );
              })}
            </ul>
          )}
          {r.rentADressBack && <p className="inline-block rounded bg-cyan-100 px-2 py-0.5 text-xs font-medium text-cyan-800">Rent-a-Dress Back</p>}
          <p className="whitespace-pre-wrap text-foreground">{r.reasons}</p>
        </li>
      ))}
    </ol>
  );
}
