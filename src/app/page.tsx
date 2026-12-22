"use client";

import Link from "next/link";
import { startTransition, useMemo, useState, ViewTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, MapPin, RotateCw, Search, ShoppingBag } from "lucide-react";
import { BANNER_CODE, checkPromo } from "@/lib/promo";
import { naira } from "@/lib/format";
import type { CategoryId, OrderLine } from "@/lib/types";
import { useStore } from "@/store/app-store";
import { useCatalog } from "@/store/catalog";
import { useToast } from "@/store/toast";
import { AddressSheet } from "@/components/shell";
import { FoodCard, FoodCardSkeleton, VendorCard } from "@/components/food";
import { Avatar, Empty, ErrorState, FoodImage, cx } from "@/components/ui";

export default function HomePage() {
  const { state, dispatch, address } = useStore();
  const catalog = useCatalog();
  const toast = useToast();
  const router = useRouter();
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [addrOpen, setAddrOpen] = useState(false);
  const first = state.profile?.name.split(" ")[0] ?? "";
  const ready = catalog.state.status === "ready" ? catalog.state.data : null;

  const shown = useMemo(() => {
    if (!ready) return [];
    return cat === "all" ? ready.menu.filter((m) => m.bestSeller) : ready.menu.filter((m) => m.category === cat);
  }, [ready, cat]);

  // One card per dish, newest order first.
  const again = useMemo(() => {
    const seen = new Map<string, { line: OrderLine; total: number }>();
    for (const o of state.orders) {
      if (o.cancelledAt) continue;
      for (const l of o.lines) if (!seen.has(l.itemId)) seen.set(l.itemId, { line: l, total: l.unitPrice * l.qty });
    }
    return [...seen.values()];
  }, [state.orders]);

  const count = state.cart.reduce((n, l) => n + l.qty, 0);
  const promoOk = checkPromo(BANNER_CODE, state.orders.length).ok;
  const promoApplied = state.promoCode === BANNER_CODE;
  const promoPhoto = catalog.items.get("ofada-rice-stew")?.photo;
  const catLabel = ready?.categories.find((c) => c.id === cat)?.label;

  return (
    <main className="pb-nav flex flex-col gap-5 pt-[calc(env(safe-area-inset-top)+12px)] md:gap-8 md:pt-10">
      {/* Who, where to, cart */}
      <header className="flex items-center gap-3 px-5 md:hidden">
        <Link href="/profile" transitionTypes={["tab"]} aria-label="Your profile" className="shrink-0 rounded-full">
          <Avatar src={state.profile?.photo} size={42} />
        </Link>
        <button
          onClick={() => setAddrOpen(true)}
          className="min-w-0 flex-1 text-left active:opacity-60"
          aria-label={`Deliver to ${address?.label ?? "home"}, ${address?.area}, ${address?.city}. Change address`}
        >
          <span className="t-card block truncate text-ink">Hi{first ? `, ${first}` : ""}</span>
          <span className="t-support flex items-center gap-1 text-muted-ink">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{address ? `${address.area}, ${address.city}` : "Add an address"}</span>
            <ChevronDown className="size-3.5 shrink-0" strokeWidth={2.25} aria-hidden />
          </span>
        </button>
        <Link href="/cart" transitionTypes={["push"]} aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart, empty"} className="relative grid size-11 shrink-0 place-items-center rounded-full bg-tint text-green">
          <ShoppingBag className="size-5" aria-hidden />
          {count > 0 && <span className="tabular absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-orange-strong text-[11px] font-bold text-white ring-2 ring-surface">{count}</span>}
        </Link>
      </header>

      <div className="px-5 md:max-w-xl md:px-0">
        <h1 className="sr-only">Foodie home</h1>
        <Link href="/search" transitionTypes={["tab"]} aria-label="Search food and vendors" className="flex h-12 items-center gap-2.5 rounded-full bg-tint px-4 font-[family-name:var(--font-body)] text-[14px] text-muted-ink active:bg-sage">
          <Search className="size-[18px] text-green" strokeWidth={2} aria-hidden />
          Search dishes or kitchens
        </Link>
      </div>

      {/* First-order promo over a real dish */}
      {promoOk && (
        <div className="px-5 md:px-0">
          <button
            onClick={() => {
              if (promoApplied) return router.push("/cart", { transitionTypes: ["push"] });
              dispatch({ type: "setPromo", code: BANNER_CODE });
              toast(`${BANNER_CODE} applied. 10% off at checkout`);
            }}
            className="relative isolate flex h-[146px] w-full overflow-hidden rounded-[var(--radius-card)] bg-green-deep text-left transition-transform active:scale-[0.985] md:h-[240px]"
            aria-label={promoApplied ? `${BANNER_CODE} applied. Go to cart` : `10% off your first order. Use code ${BANNER_CODE}. Tap to apply`}
          >
            {promoPhoto && <FoodImage photo={promoPhoto} sizes="(min-width: 768px) 600px, 260px" priority decorative className="!absolute inset-y-0 right-0 -z-10 w-[64%]" />}
            <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--color-green-deep)_38%,rgb(26_77_58/0.75)_56%,rgb(26_77_58/0)_82%)]" />
            <span className="flex max-w-[52%] flex-col items-start p-4 md:p-9">
              <span className="text-[20px] font-semibold leading-[1.15] tracking-[-0.02em] text-white md:text-[34px]">10% off your first order</span>
              <span className="t-support mt-1 text-white/85">Use code {BANNER_CODE}</span>
              <span className="mt-auto inline-flex h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 text-[13px] font-semibold text-green">
                {promoApplied ? (
                  <>
                    <Check className="size-4" strokeWidth={2.5} aria-hidden /> Applied
                  </>
                ) : (
                  "Apply code"
                )}
              </span>
            </span>
          </button>
        </div>
      )}

      {/* Categories */}
      <section aria-labelledby="cats-h">
        <h2 id="cats-h" className="sr-only">
          Categories
        </h2>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 md:flex-wrap md:px-0" role="group" aria-label="Food categories">
          <button onClick={() => startTransition(() => setCat("all"))} aria-pressed={cat === "all"} className={cx("h-11 shrink-0 rounded-full px-5 text-[13.5px] font-medium transition-colors duration-200", cat === "all" ? "bg-green text-white" : "bg-tint text-ink")}>
            All
          </button>
          {(ready?.categories ?? []).map((c) => {
            const on = cat === c.id;
            const dish = ready!.menu.find((m) => m.category === c.id && m.bestSeller) ?? ready!.menu.find((m) => m.category === c.id);
            return (
              <button key={c.id} onClick={() => startTransition(() => setCat(on ? "all" : c.id))} aria-pressed={on} className={cx("flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full pl-1.5 pr-4 text-[13.5px] font-medium transition-colors duration-200", on ? "bg-green text-white" : "bg-tint text-ink")}>
                {dish && <FoodImage photo={dish.photo} sizes="32px" decorative className="size-8 rounded-full" />}
                {c.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Best sellers or the chosen category */}
      <section aria-labelledby="dishes-h" aria-busy={catalog.state.status === "loading"} className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between px-5 md:px-0">
          <h2 id="dishes-h" className="t-section text-ink">
            {cat === "all" ? "Best sellers" : catLabel}
          </h2>
          <Link href="/search" transitionTypes={["tab"]} className="text-[13px] font-medium text-green">
            See all
          </Link>
        </div>
        {catalog.state.status === "error" ? (
          <div className="px-5 md:px-0">
            <ErrorState message={catalog.state.message} onRetry={catalog.retry} />
          </div>
        ) : catalog.state.status === "loading" ? (
          <div className="no-scrollbar flex gap-3 overflow-hidden px-5 md:grid md:grid-cols-4 md:px-0">
            {[0, 1, 2, 3].map((i) => (
              <FoodCardSkeleton key={i} className="w-[244px] shrink-0 md:w-auto" />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <div className="px-5 md:px-0">
            <Empty compact title={`No ${catLabel?.toLowerCase()} nearby yet`} body="Kitchens near you do not cook this today. Try another category." />
          </div>
        ) : (
          <ViewTransition key={cat} enter="swap" exit="swap" default="none">
          <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-4">
            {shown.map((m, i) => (
              <FoodCard key={m.id} item={m} priority={i < 3} className="w-[244px] shrink-0 snap-start md:w-auto" />
            ))}
          </div>
          </ViewTransition>
        )}
      </section>

      {/* Order again: only once there is something to order again */}
      {again.length > 0 && (
        <section aria-labelledby="again-h" className="flex flex-col gap-3 px-5 md:px-0">
          <h2 id="again-h" className="t-section text-ink">
            Order again
          </h2>
          <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {again.slice(0, 4).map(({ line, total }) => {
              const item = catalog.items.get(line.itemId);
              if (!item) return null;
              return (
                <li key={line.itemId} className="flex min-w-0 items-center gap-3.5 rounded-[var(--radius-card)] bg-tint p-2 pr-3">
                  <FoodImage photo={item.photo} sizes="64px" className="size-16 rounded-[16px]" />
                  <span className="min-w-0 flex-1">
                    <span className="t-card block truncate text-ink">{item.name}</span>
                    <span className="t-support block truncate text-muted-ink">
                      {line.qty > 1 && `${line.qty}x · `}
                      <span className="tabular">{naira(total)}</span> · {catalog.vendors.get(line.vendorId)?.name}
                    </span>
                  </span>
                  <button
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-well text-green transition-colors hover:bg-sage active:scale-95"
                    aria-label={`Order ${item.name} again`}
                    onClick={() => {
                      if (!item.available) return toast(`${item.name} is sold out right now`, "error");
                      const optionIds = item.options.flatMap((g) => g.choices).filter((c) => line.optionLabels.includes(c.label)).map((c) => c.id);
                      dispatch({ type: "addToCart", itemId: item.id, qty: line.qty, optionIds, note: line.note });
                      router.push("/cart", { transitionTypes: ["push"] });
                    }}
                  >
                    <RotateCw className="size-[18px]" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Kitchens */}
      {ready && cat === "all" && (
        <section aria-labelledby="kitchens-h" className="flex flex-col gap-3 px-5 md:px-0">
          <h2 id="kitchens-h" className="t-section text-ink">
            Kitchens in Abeokuta
          </h2>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {ready.vendors.map((v) => (
              <VendorCard key={v.id} vendor={v} menu={ready.menu} onClick={() => router.push(`/search?kitchen=${v.id}`, { transitionTypes: ["push"] })} />
            ))}
          </div>
        </section>
      )}

      {addrOpen && <AddressSheet onClose={() => setAddrOpen(false)} />}
    </main>
  );
}
