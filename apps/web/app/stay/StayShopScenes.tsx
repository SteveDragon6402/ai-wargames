"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { StayHelpOverrides, StayHelpRequest } from "@/lib/stay/help";
import { stayChipPicture } from "@/lib/stay/item-pictures";
import { formatEuro } from "@/lib/stay/money";
import type { StayCatalogItem, StayPack, StayPerson, StayRecipe, StaySceneKind, StayTurn, StayUtensil } from "@/lib/stay/types";
import { StayArt } from "./StayArt";
import { StayConversation, type StayTalkAction, type StayTalkShopEvent } from "./StayConversation";
import { StayWallet } from "./StayWallet";

function shopRows(items: StayCatalogItem[], rows: { id: string; qty: number }[]) {
  const byId = Object.fromEntries(items.map((item) => [item.id, item]));
  return rows
    .filter((row) => byId[row.id])
    .map((row) => ({
      id: row.id,
      label: byId[row.id]!.native,
      qty: row.qty,
      unitPriceCents: byId[row.id]!.price,
    }));
}

function catalogHelp(items: StayCatalogItem[]) {
  return items.map((item) => ({ id: item.id, label: item.native, priceCents: item.price }));
}

function ItemChip({ item, onClick }: { item: StayCatalogItem; onClick?: () => void }) {
  const picture = stayChipPicture(item);
  return (
    <button type="button" className="stay-item" onClick={onClick}>
      {picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={picture} alt="" className="mr-1" />
      ) : null}
      {item.native}
      <span className="ml-2 text-xs font-normal text-[#8b5e34]">{formatEuro(item.price)}</span>
    </button>
  );
}

export function StayCounterShop({
  pack,
  sceneKind,
  label,
  items,
  people,
  placeId,
  day,
  hostNote,
  memory,
  teacher,
  role,
  history,
  onHistory,
  onShop,
  hideText,
  wallet,
  cashNote,
  onPay,
  actions,
  onTopUp,
  onHelpOverrides,
  onRestart,
  initialCounter,
  initialPaidCents,
  onCounter,
}: {
  pack: StayPack;
  sceneKind: StaySceneKind;
  label: string;
  items: StayCatalogItem[];
  people: StayPerson[];
  placeId: string;
  day: number;
  hostNote: string;
  memory: string;
  teacher?: string;
  role: string;
  history: StayTurn[];
  onHistory: (next: StayTurn[]) => void;
  onShop: (event: StayTalkShopEvent) => void;
  hideText?: boolean;
  wallet: number;
  cashNote?: string;
  onPay: (cents: number, labels?: string[]) => boolean;
  actions?: StayTalkAction[];
  onTopUp?: (cents: number) => void;
  onHelpOverrides?: (overrides: StayHelpOverrides) => void;
  onRestart?: (archivedTurns: StayTurn[]) => void;
  initialCounter?: { id: string; qty: number }[];
  initialPaidCents?: number;
  onCounter?: (items: { id: string; qty: number }[]) => void;
}) {
  const [counter, setCounter] = useState<{ id: string; qty: number }[]>(() => initialCounter ?? []);
  const [paidCents, setPaidCents] = useState(initialPaidCents ?? 0);
  const onCounterRef = useRef(onCounter);
  onCounterRef.current = onCounter;
  function setCounterAndPersist(next: { id: string; qty: number }[] | ((curr: { id: string; qty: number }[]) => { id: string; qty: number }[])) {
    setCounter((curr) => {
      const resolved = typeof next === "function" ? next(curr) : next;
      onCounterRef.current?.(resolved);
      return resolved;
    });
  }
  const byId = useMemo(() => Object.fromEntries(items.map((item) => [item.id, item])), [items]);
  const total = counter.reduce((sum, row) => sum + (byId[row.id]?.price ?? 0) * row.qty, 0);
  const remainingDue = Math.max(0, total - paidCents);

  function applyOverrides(overrides: StayHelpOverrides) {
    if (overrides.setCounter) setCounterAndPersist(overrides.setCounter.filter((row) => byId[row.id]));
    if (overrides.topUpCents) onTopUp?.(overrides.topUpCents);
    if (overrides.markPaid) {
      setPaidCents(total);
      setCounterAndPersist([]);
    }
    onHelpOverrides?.(overrides);
  }

  const shopHelp: StayHelpRequest = {
    scene: placeId,
    npcName: people[0]?.name,
    counter: shopRows(items, counter),
    catalog: catalogHelp(items),
    totalCents: total,
    paidCents,
    remainingDueCents: remainingDue,
    walletCents: wallet,
    blockedReason: remainingDue > 0 ? `Unpaid items on the counter (${formatEuro(remainingDue)})` : undefined,
  };

  function applyShop(event: StayTalkShopEvent) {
    if (event.counterSet) setCounterAndPersist(event.counterSet.filter((row) => byId[row.id]));
    if (event.served?.length) {
      setCounterAndPersist((curr) => {
        const next = [...curr];
        for (const id of event.served ?? []) {
          const found = next.find((row) => row.id === id);
          if (found) found.qty += 1;
          else if (byId[id]) next.push({ id, qty: 1 });
        }
        return next;
      });
    }
    if (event.putBack?.length) {
      setCounterAndPersist((curr) => curr.filter((row) => !event.putBack?.includes(row.id)));
    }
    onShop(event);
  }

  return (
    <>
      <StayArt pack={pack} sceneKind={sceneKind} label={label} />
      <StayWallet pack={pack} cents={wallet} note={cashNote} />
      <div className="mb-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <ItemChip key={item.id} item={item} onClick={() => applyShop({ served: [item.id] })} />
        ))}
      </div>
      <div className="stay-counter mb-3">
        {counter.length ? (
          counter.map((row) => (
            <span key={row.id} className="rounded-lg bg-[#fbf7ee] px-2 py-1 text-sm font-semibold text-[#231b12]">
              {stayChipPicture(byId[row.id] ?? { id: row.id }) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={stayChipPicture(byId[row.id] ?? { id: row.id })}
                  alt=""
                  className="mr-1 inline-block h-6 w-6 rounded object-cover"
                />
              ) : null}
              {row.qty}× {byId[row.id]?.native}
            </span>
          ))
        ) : (
          <span className="text-sm text-[#ead7b8]">Counter empty</span>
        )}
      </div>
      {total > 0 ? (
        <button
          type="button"
          className="mb-3 min-h-11 rounded-xl bg-[#7a2e22] px-4 font-bold text-[#fbf7ee]"
          onClick={() => {
            if (
              onPay(
                total,
                counter.map((row) => `${row.qty}× ${byId[row.id]?.native ?? row.id}`),
              )
            ) {
              setPaidCents(total);
              setCounterAndPersist([]);
            }
          }}
        >
          {pack.chrome.pay} · {formatEuro(total)}
        </button>
      ) : null}
      <StayConversation
        pack={pack}
        people={people}
        placeId={placeId}
        day={day}
        hostNote={hostNote}
        memory={memory}
        teacher={teacher}
        role={role}
        context={`COUNTER: ${counter.map((row) => `${row.qty}x ${row.id}`).join(", ") || "empty"}. WALLET: ${wallet} cents.`}
        history={history}
        onHistory={onHistory}
        onShop={applyShop}
        speakFirst
        hideText={hideText}
        actions={actions}
        shopHelp={shopHelp}
        onHelpOverrides={applyOverrides}
        onRestart={onRestart}
      />
    </>
  );
}

export function StayGrocer({
  pack,
  items,
  ...rest
}: {
  pack: StayPack;
  sceneKind: StaySceneKind;
  label: string;
  items: StayCatalogItem[];
  people: StayPerson[];
  placeId: string;
  day: number;
  hostNote: string;
  memory: string;
  teacher?: string;
  history: StayTurn[];
  onHistory: (next: StayTurn[]) => void;
  onShop: (event: StayTalkShopEvent) => void;
  hideText?: boolean;
  wallet: number;
  cashNote?: string;
  onPay: (cents: number, labels?: string[]) => boolean;
  onBasket: (items: { id: string; qty: number }[]) => void;
  actions?: StayTalkAction[];
  groupByAisle?: boolean;
  onTopUp?: (cents: number) => void;
  onHelpOverrides?: (overrides: StayHelpOverrides) => void;
  onRestart?: (archivedTurns: StayTurn[]) => void;
  initialBasket?: { id: string; qty: number }[];
  initialPaidCents?: number;
}) {
  const [basket, setBasket] = useState<{ id: string; qty: number }[]>(() => rest.initialBasket ?? []);
  const [paidCents, setPaidCents] = useState(rest.initialPaidCents ?? 0);
  const skipBasket = useRef(true);
  const onBasketRef = useRef(rest.onBasket);
  onBasketRef.current = rest.onBasket;
  const byId = useMemo(() => Object.fromEntries(items.map((item) => [item.id, item])), [items]);
  const total = basket.reduce((sum, row) => sum + (byId[row.id]?.price ?? 0) * row.qty, 0);
  const aisles = useMemo(() => {
    if (!rest.groupByAisle) return [["", items] as const];
    const map = new Map<string, StayCatalogItem[]>();
    for (const item of items) {
      const key = item.aisle ?? (pack.id === "espanol" ? "pasillo" : "Gang");
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [items, pack.id, rest.groupByAisle]);

  useEffect(() => {
    if (skipBasket.current) {
      skipBasket.current = false;
      return;
    }
    onBasketRef.current(basket);
  }, [basket]);

  function add(id: string) {
    setBasket((curr) => {
      const next = curr.map((row) => ({ ...row }));
      const found = next.find((row) => row.id === id);
      if (found) found.qty += 1;
      else next.push({ id, qty: 1 });
      return next;
    });
  }

  function applyOverrides(overrides: StayHelpOverrides) {
    if (overrides.setBasket) setBasket(overrides.setBasket.filter((row) => byId[row.id]));
    if (overrides.topUpCents) rest.onTopUp?.(overrides.topUpCents);
    if (overrides.markPaid) {
      setPaidCents(total);
      setBasket([]);
    }
    rest.onHelpOverrides?.(overrides);
  }

  const remainingDue = Math.max(0, total - paidCents);
  const shopHelp: StayHelpRequest = {
    scene: rest.placeId,
    npcName: rest.people[0]?.name,
    basket: shopRows(items, basket),
    catalog: catalogHelp(items),
    totalCents: total,
    paidCents,
    remainingDueCents: remainingDue,
    walletCents: rest.wallet,
    blockedReason: remainingDue > 0 ? `Unpaid basket (${formatEuro(remainingDue)})` : undefined,
  };

  return (
    <>
      <StayArt pack={pack} sceneKind={rest.sceneKind} label={rest.label} />
      <StayWallet pack={pack} cents={rest.wallet} note={rest.cashNote} />
      <p className="mb-2 text-sm font-semibold text-[#fbf7ee]">
        {rest.groupByAisle
          ? pack.id === "espanol"
            ? "Pasillos — toma y paga en caja"
            : "Gänge — nehmen, dann zur Kasse"
          : "Shelves — point, then talk at the counter"}
      </p>
      {aisles.map(([aisle, shelf]) => (
        <div key={aisle || "shelf"} className="mb-3">
          {aisle ? <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[#ead7b8]">{aisle}</p> : null}
          <div className="stay-shelf">
            {shelf.map((item) => (
              <ItemChip key={item.id} item={item} onClick={() => add(item.id)} />
            ))}
          </div>
        </div>
      ))}
      <div className="stay-counter mb-3">
        {basket.length ? (
          basket.map((row) => (
            <span key={row.id} className="rounded-lg bg-[#fbf7ee] px-2 py-1 text-sm font-semibold text-[#231b12]">
              {stayChipPicture(byId[row.id] ?? { id: row.id }) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={stayChipPicture(byId[row.id] ?? { id: row.id })}
                  alt=""
                  className="mr-1 inline-block h-6 w-6 rounded object-cover"
                />
              ) : null}
              {row.qty}× {byId[row.id]?.native}
            </span>
          ))
        ) : (
          <span className="text-sm text-[#ead7b8]">Basket empty</span>
        )}
      </div>
      {total > 0 ? (
        <button
          type="button"
          className="mb-3 min-h-11 rounded-xl bg-[#7a2e22] px-4 font-bold text-[#fbf7ee]"
          onClick={() => {
            if (
              rest.onPay(
                total,
                basket.map((row) => `${row.qty}× ${byId[row.id]?.native ?? row.id}`),
              )
            ) {
              setPaidCents(total);
              setBasket([]);
            }
          }}
        >
          {pack.chrome.pay} · {formatEuro(total)}
        </button>
      ) : null}
      <StayConversation
        pack={pack}
        people={rest.people}
        placeId={rest.placeId}
        day={rest.day}
        hostNote={rest.hostNote}
        memory={rest.memory}
        teacher={rest.teacher}
        role="shop"
        context={`BASKET: ${basket.map((row) => `${row.qty}x ${row.id}`).join(", ") || "empty"}. WALLET: ${rest.wallet} cents. Talk before anything is wrapped.`}
        history={rest.history}
        onHistory={rest.onHistory}
        onShop={rest.onShop}
        speakFirst
        hideText={rest.hideText}
        actions={rest.actions}
        shopHelp={shopHelp}
        onHelpOverrides={applyOverrides}
        onRestart={rest.onRestart}
      />
    </>
  );
}

export function StayMarket(props: Parameters<typeof StayGrocer>[0]) {
  return <StayGrocer {...props} groupByAisle />;
}

export function StayKitchen({
  pack,
  recipe,
  onDone,
}: {
  pack: StayPack;
  recipe: StayRecipe;
  onDone: () => void;
}) {
  const [step, setStep] = useState(0);
  const [holding, setHolding] = useState<string | null>(null);
  const utensils = pack.utensils.filter((u) => recipe.utensils.includes(u.id));
  const current = recipe.steps[step];
  const done = step >= recipe.steps.length;

  function drop(itemId: string, utensil: StayUtensil) {
    if (!current) return;
    if (itemId === current.item && utensil.id === current.into) {
      setStep((n) => n + 1);
      setHolding(null);
    }
  }

  const tray = done
    ? []
    : [
        { id: current.item, native: current.itemNative, image: stayChipPicture({ id: current.item, image: pack.catalog.find((c) => c.id === current.item)?.image }) },
        ...recipe.lines
          .filter((line) => line.itemId !== current.item)
          .map((line) => {
            const item = pack.catalog.find((c) => c.id === line.itemId);
            return { id: line.itemId, native: item?.native ?? line.itemId, image: stayChipPicture({ id: line.itemId, image: item?.image }) };
          }),
      ];

  return (
    <>
      <StayArt pack={pack} sceneKind="kitchen" label={recipe.native} />
      <section className="sj-sheet">
        <h2 className="font-serif text-2xl font-bold">{recipe.native}</h2>
        <p className="mt-2 text-sm text-[#5c4934]">{done ? recipe.mealWords.map((w) => w.native).join(" · ") : current.say}</p>
        {!done ? <p className="mt-1 text-xs text-[#8b5e34]">{current.en}</p> : null}
        <div className="mt-4 flex flex-wrap gap-2">
          {tray.map((item) => (
            <button
              key={item.id}
              type="button"
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", item.id)}
              onClick={() => setHolding(item.id)}
              className={`stay-item ${holding === item.id ? "ring-2 ring-[#7a2e22]" : ""}`}
            >
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt="" className="mr-1 inline-block" />
              ) : null}{" "}
              {item.native}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {utensils.map((utensil) => (
            <div
              key={utensil.id}
              className={`stay-utensil ${current && utensil.id === current.into ? "is-hot" : ""}`}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => {
                if (holding) drop(holding, utensil);
              }}
              onDrop={(e) => {
                e.preventDefault();
                drop(e.dataTransfer.getData("text/plain"), utensil);
              }}
            >
              {utensil.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={utensil.image} alt="" className="mx-auto" />
              ) : (
                <p className="text-2xl">{utensil.icon}</p>
              )}
              <p className="text-sm font-semibold">{utensil.native}</p>
            </div>
          ))}
        </div>
        {done ? (
          <button type="button" className="mt-4 min-h-11 w-full rounded-xl bg-[#231b12] font-bold text-[#fbf7ee]" onClick={onDone}>
            {pack.id === "espanol" ? "A la mesa →" : "Zu Tisch →"}
          </button>
        ) : null}
      </section>
    </>
  );
}
