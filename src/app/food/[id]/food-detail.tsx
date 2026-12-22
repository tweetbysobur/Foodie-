"use client";

import Link from "next/link";
import { useRef, useState, ViewTransition, type CSSProperties } from "react";
import Image from "next/image";
import { Bike, Check, Clock, MapPin, ShoppingBag, Star } from "lucide-react";
import { naira } from "@/lib/format";
import { unitPrice } from "@/lib/pricing";
import type { CartLine, MenuItem } from "@/lib/types";
import { useCatalog } from "@/store/catalog";
import { useStore } from "@/store/app-store";
import { DishStage, flyToBag } from "@/components/dish-stage";
import { BestSellerBadge, useFavourite } from "@/components/food";
import { BackButton, Button, Empty, ErrorState, FavButton, Skeleton, Stepper, cx, defaultOptions, inputClass } from "@/components/ui";

export function FoodDetail({ id }: { id: string }) {
  const catalog = useCatalog();
  if (catalog.state.status === "error")
    return (
      <div className="px-5 pt-16">
        <ErrorState message={catalog.state.message} onRetry={catalog.retry} />
      </div>
    );
  if (catalog.state.status === "loading")
    return (
      <div aria-busy="true" className="md:grid md:grid-cols-2 md:gap-10 md:pt-10">
        <Skeleton className="mx-auto mt-40 aspect-square w-[74%] rounded-full md:mt-0" />
        <div className="px-5 pt-6 md:px-0">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="mt-3 h-4 w-1/3" />
          <Skeleton className="mt-6 h-24 w-full" />
        </div>
      </div>
    );
  const item = catalog.items.get(id);
  if (!item)
    return (
      <div className="px-5 pt-16">
        <Empty title="Dish not found" body="It may have been taken off the menu." action={<Link href="/" transitionTypes={["tab"]} className="t-button text-green">Back to home</Link>} />
      </div>
    );
  return <DishPage key={item.id} opened={item} />;
}

/** The dish you opened, with the rest of its kitchen's menu a swipe away. */
function DishPage({ opened }: { opened: MenuItem }) {
  const { items, vendors } = useCatalog();
  const fav = useFavourite();
  const [menu] = useState(() => [...items.values()].filter((m) => m.vendorId === opened.vendorId && (m.available || m.id === opened.id)));
  const [active, setActive] = useState(() => menu.findIndex((m) => m.id === opened.id));
  const item = menu[active];
  const vendor = vendors.get(item.vendorId);

  return (
    <ViewTransition name={`dish-${opened.id}`} share="unfold" default="none">
      <main data-dish={item.id} className="min-h-dvh overflow-x-clip bg-cream pb-[calc(112px+env(safe-area-inset-bottom))] pt-[calc(env(safe-area-inset-top)+12px)] md:grid md:min-h-0 md:grid-cols-[1.05fr_1fr] md:grid-rows-[auto_1fr] md:gap-x-12 md:pb-20 md:pt-10">
        <div className="relative z-10 flex items-center justify-between px-4 md:col-span-2 md:px-0 md:pb-4">
          <BackButton />
          <div className="swipe-fade md:absolute md:left-[24.5%] md:-translate-x-1/2">{item.bestSeller && <span key={item.id} className="cascade"><BestSellerBadge /></span>}</div>
          <FavButton active={fav.isFav(item.id)} onClick={() => fav.toggle(item)} name={item.name} className="bg-surface" />
        </div>

        <div className="md:sticky md:top-[104px] md:self-start">
          <header key={item.id} className="swipe-fade px-5 pb-1 pt-3 text-center">
            <h1 className="cascade t-page text-ink md:text-[32px]">{item.name}</h1>
            {vendor && (
              <p className="cascade t-support mt-1 flex items-center justify-center gap-1 text-[13px] text-muted-ink" style={{ "--i": 1 } as CSSProperties}>
                <MapPin className="size-3.5 shrink-0" aria-hidden /> {vendor.name}, {vendor.area}
              </p>
            )}
          </header>
          <DishStage items={menu} active={active} onActive={setActive} label={vendor ? `More from ${vendor.name}` : "More dishes"} />
        </div>

        <DishOrder key={item.id} item={item} />
      </main>
    </ViewTransition>
  );
}

/** Price, options and the order bar. Starts fresh for every dish. */
function DishOrder({ item }: { item: MenuItem }) {
  const { items, vendors } = useCatalog();
  const { state, dispatch } = useStore();
  const vendor = vendors.get(item.vendorId);
  const bag = useRef<HTMLAnchorElement>(null);
  const [optionIds, setOptionIds] = useState<string[]>(defaultOptions(item));
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState<"idle" | "flying" | "landed">("idle");
  const price = unitPrice(item, optionIds);
  // The item is saved on tap. The bag only shows it once the plate has landed.
  const [before, setBefore] = useState<CartLine[] | null>(null);
  const bagged = before ?? state.cart;
  const count = bagged.reduce((n, l) => n + l.qty, 0);
  const lastIn = items.get(bagged.at(-1)?.itemId ?? "");

  const pick = (groupId: string, choiceId: string, single: boolean) => {
    const groupIds = item.options.find((g) => g.id === groupId)!.choices.map((c) => c.id);
    setOptionIds((cur) => (single ? [...cur.filter((x) => !groupIds.includes(x)), choiceId] : cur.includes(choiceId) ? cur.filter((x) => x !== choiceId) : [...cur, choiceId]));
  };

  const add = async () => {
    if (adding === "flying") return;
    setAdding("flying");
    const plate = bag.current?.closest("main")?.querySelector<HTMLElement>("[data-active-photo]")?.closest<HTMLElement>("[data-plate]") ?? null;
    setBefore(state.cart);
    dispatch({ type: "addToCart", itemId: item.id, qty, optionIds, note: note.trim() });
    await flyToBag(plate, bag.current);
    setBefore(null);
    setAdding("landed");
    setTimeout(() => setAdding("idle"), 1400);
  };

  return (
    <div className="relative flex flex-col gap-6 px-5 pt-3 md:px-0 md:pt-0">
        <div className="swipe-fade flex items-center justify-between gap-3">
          <p className="cascade t-price text-[26px] text-ink" style={{ "--i": 2 } as CSSProperties}>{naira(item.price)}</p>
          <div className="cascade" style={{ "--i": 3 } as CSSProperties}><Stepper qty={qty} onChange={setQty} name={item.name} /></div>
        </div>
        {!item.available && <p className="t-card -mt-3 text-danger">Sold out right now. Check back later today.</p>}

        <div className="swipe-fade"><div className="cascade" style={{ "--i": 4 } as CSSProperties}>
        <dl className="grid grid-cols-3 divide-x divide-line rounded-[var(--radius-card)] bg-tint py-3.5 text-center">
          {[
            { icon: Star, k: `${item.ratingCount} reviews`, v: item.rating.toFixed(1), star: true },
            { icon: Clock, k: "Arrives in", v: vendor ? `${vendor.deliveryMinutes[0]}-${vendor.deliveryMinutes[1]} min` : `${item.prepMinutes} min` },
            { icon: Bike, k: "Delivery", v: naira(vendor?.deliveryFee ?? 0) },
          ].map(({ icon: Icon, k, v, star }) => (
            <div key={k} className="flex flex-col-reverse items-center gap-0.5 px-1">
              <dt className="t-support text-muted-ink">{k}</dt>
              <dd className="inline-flex items-center gap-1.5 whitespace-nowrap text-[14px] font-semibold text-ink">
                <Icon className={cx("size-4", star ? "fill-orange text-orange" : "text-green")} aria-hidden /> {v}
              </dd>
            </div>
          ))}
        </dl>
        </div></div>

        <div className="swipe-fade"><div className="cascade flex flex-col gap-6" style={{ "--i": 5 } as CSSProperties}>
        <section aria-labelledby="about-h" className="flex flex-col gap-1.5">
          <h2 id="about-h" className="t-section text-ink">
            About this dish
          </h2>
          <p className="t-body text-muted-ink">{item.description}</p>
        </section>

        {item.options.map((g) => (
          <fieldset key={g.id}>
            <legend className="mb-2.5 flex w-full items-baseline justify-between gap-3">
              <span className="t-section text-ink">{g.name}</span>
              <span className={cx("t-support", g.type === "single" ? "font-medium text-ink" : "text-muted-ink")}>{g.type === "single" ? "Pick one" : "Optional"}</span>
            </legend>
            <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[var(--radius-card)] bg-tint">
            {g.choices.map((c) => {
              const on = optionIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  role={g.type === "single" ? "radio" : "checkbox"}
                  aria-checked={on}
                  onClick={() => pick(g.id, c.id, g.type === "single")}
                  className={cx(
                    "flex min-h-[52px] items-center gap-3 px-4 text-left transition-[background-color,box-shadow] duration-150",
                    on ? "bg-sage/60" : "hover:bg-sage/40",
                  )}
                >
                  <span className={cx("grid size-5 shrink-0 place-items-center border-[1.5px] transition-colors", g.type === "single" ? "rounded-full" : "rounded-[7px]", on ? "border-green bg-green text-white" : "border-muted bg-surface")}>
                    {on && <Check className="animate-pop size-3.5" strokeWidth={3} />}
                  </span>
                  <span className={cx("flex-1 text-[14px]", on ? "font-medium text-ink" : "text-ink")}>{c.label}</span>
                  <span className="t-support tabular text-muted-ink">{c.price ? `+${naira(c.price)}` : "Included"}</span>
                </button>
              );
            })}
            </div>
          </fieldset>
        ))}

        <div className="flex flex-col gap-2">
          <label htmlFor="note" className="t-section text-ink">
            Special instructions
          </label>
          <textarea id="note" value={note} onChange={(e) => setNote(e.target.value.slice(0, 160))} rows={3} placeholder="Less pepper, no onions, extra stew" className={cx(inputClass, "py-3")} />
          <span className="t-support self-end text-muted-ink">{note.length}/160</span>
        </div>
        </div></div>

        {/* Sticky on phones, inline on desktop */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-surface px-5 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 md:static md:border-0 md:bg-transparent md:p-0">
          <Link ref={bag} href="/cart" transitionTypes={["push"]} aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart, empty"} className="relative grid size-[52px] shrink-0 place-items-center rounded-full bg-well text-green transition-transform active:scale-95">
            <span key={count} className={cx("grid size-full place-items-center overflow-hidden rounded-full", adding === "landed" && "bag-catch")}>
              {lastIn ? <span className="relative size-10 overflow-hidden rounded-full"><Image src={lastIn.photo.src} alt="" fill sizes="(min-width: 768px) 460px, 300px" loading="eager" className="object-cover" /></span> : <ShoppingBag className="size-[22px]" aria-hidden />}
            </span>
            {count > 0 && <span key={`n${count}`} className={cx("tabular absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-strong px-1 text-[11px] font-semibold text-white ring-2 ring-surface", adding === "landed" && "animate-pop")}>{count}</span>}
          </Link>
          <Button size="lg" className="vt-cta flex-1 whitespace-nowrap !px-3" disabled={!item.available} onClick={add}>
            {adding === "landed" ? (
              <span key="in" className="animate-tick inline-flex items-center gap-2"><Check className="size-[18px]" strokeWidth={2.6} aria-hidden /> Added to cart</span>
            ) : (
              <>Add to cart · <span key={price * qty} className="tabular animate-tick inline-block">{naira(price * qty)}</span></>
            )}
          </Button>
          <span role="status" className="sr-only">{adding === "landed" ? `${qty} ${item.name} added to cart` : ""}</span>
        </div>
    </div>
  );
}
