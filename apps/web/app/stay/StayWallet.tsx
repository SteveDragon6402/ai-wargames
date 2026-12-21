import { formatEuro } from "@/lib/stay/money";
import type { StayLastPay, StayPack } from "@/lib/stay/types";

export function StayWallet({
  pack,
  cents,
  note,
  lastPay,
}: {
  pack: StayPack;
  cents: number;
  note?: string;
  lastPay?: StayLastPay | null;
}) {
  return (
    <p className="stay-wallet rounded-xl border border-[#3c2d1e]/15 bg-[#fbf7ee] px-3 py-2 text-sm font-semibold text-[#5c4934]">
      {pack.chrome.wallet}: {formatEuro(cents)}
      {note ? <span className="ml-2 font-normal text-[#8b5e34]">{note}</span> : null}
      {lastPay?.labels.length ? (
        <span className="ml-2 font-normal text-[#8b5e34]">
          paid {formatEuro(lastPay.cents)} · {lastPay.labels.join(", ")}
        </span>
      ) : null}
    </p>
  );
}
