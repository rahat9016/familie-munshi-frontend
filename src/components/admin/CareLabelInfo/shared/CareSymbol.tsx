import { CareType } from "@/src/types/careLabel";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinejoin: "round" as const };

const Cross = () => (
  <path d="M4 4 L36 36 M36 4 L4 36" {...S} />
);

const dots = (n: number, y: number) =>
  Array.from({ length: n }, (_, i) => <circle key={i} cx={20 + (i - (n - 1) / 2) * 6} cy={y} r={1.8} fill="currentColor" />);

/** Simplified ISO 3758 care symbol, drawn in a 40 × 40 box. */
export default function CareSymbol({ careType, symbol, className = "size-10" }: { careType: CareType; symbol: string; className?: string }) {
  const no = symbol === "no";
  const mild = symbol.endsWith("mild");
  let body: React.ReactNode = null;

  switch (careType) {
    case "Wash":
      body = (
        <>
          <path d="M4 12 L8 32 H32 L36 12" {...S} />
          <path d="M4 12 Q12 7 20 12 T36 12" {...S} />
          {symbol === "hand" ? (
            <path d="M15 26 q0 -8 5 -8 q5 0 5 8" {...S} />
          ) : !no ? (
            <text x="20" y="27" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">{symbol.split("-")[0]}</text>
          ) : null}
          {mild && <path d="M8 36 H32" {...S} />}
        </>
      );
      break;
    case "Bleach":
      body = (
        <>
          <path d="M20 5 L36 33 H4 Z" {...S} />
          {symbol === "oxygen" && <path d="M14 30 L22 14 M19 30 L27 14" {...S} />}
        </>
      );
      break;
    case "Dry":
      body = (
        <>
          <rect x="5" y="5" width="30" height="30" {...S} />
          {symbol === "line" ? <path d="M12 8 V18 M20 8 V18 M28 8 V18" {...S} /> : <circle cx="20" cy="20" r="10" {...S} />}
          {symbol === "normal" && dots(2, 20)}
          {symbol === "mild" && dots(1, 20)}
        </>
      );
      break;
    case "Iron":
      body = (
        <>
          <path d="M6 30 H34 L30 16 H14 Q8 16 6 30 Z M14 16 V12 H26" {...S} />
          {!no && dots(Number(symbol) || 1, 24)}
        </>
      );
      break;
    case "Dry Clean":
      body = (
        <>
          <circle cx="20" cy="20" r="14" {...S} />
          {!no && <text x="20" y="25" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">{symbol[0]}</text>}
          {mild && <path d="M8 37 H32" {...S} />}
        </>
      );
      break;
    default:
      return <span className="text-xs text-secondary-gary">Text</span>;
  }

  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      {body}
      {no && <Cross />}
    </svg>
  );
}
