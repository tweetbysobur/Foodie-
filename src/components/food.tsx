"use client";

import Link from "next/link";
import { ChevronRight, Clock, Flame, Star } from "lucide-react";
import type { MenuItem, Vendor } from "@/lib/types";
import { naira } from "@/lib/format";
import { useCatalog } from "@/store/catalog";
import { useStore } from "@/store/app-store";
import { useToast } from "@/store/toast";
import { AddButton, FavButton, Plate, PlateTile, Skeleton, cx, defaultOptions } from "./ui";

/** Adds with the default options. Returns false when the dish cannot be added. */
export function useQuickAdd() {
  const { dispatch } = useStore();
  const toast = useToast();
  return (item: MenuItem) => {
    if (!item.available) {
      toast(`${item.name} is sold out right now`, "error");
      return false;
    }
    dispatch({ type: "addToCart", itemId: item.id, qty: 1, optionIds: defaultOptions(item), note: "" });
    toast(`${item.name} added to cart`);
    return true;
  };
}

export function useFavourite() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  return {
    isFav: (id: string) => state.favourites.includes(id),
    toggle: (item: MenuItem) => {
      const was = state.favourites.includes(item.id);
      dispatch({ type: "toggleFavourite", itemId: item.id });
      toast(was ? `Removed ${item.name} from favourites` : `Saved ${item.name} to favourites`);
    },
  };
}

export function BestSellerBadge() {
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-orange-strong">
      <Flame className="size-4 fill-orange text-orange" aria-hidden />
      Best seller
    </span>
  );
}

/**
 * The dish card. The plate sits half out of a flat tinted card, then name,
 * rating and time, price and add. With `heart`, it is the Favourites card.
 */
export function FoodCard({ item, priority, className, heart }: { item: MenuItem; priority?: boolean; className?: string; heart?: boolean }) {
  const { vendors } = useCatalog();
  const add = useQuickAdd();
  const fav = useFavourite();
  return (
    <article className={cx("group relative flex flex-col pt-11", className)}>
      <div className="flex flex-1 flex-col rounded-[28px] bg-tint p-4">
        <Link href={`/food/${item.id}`} className="flex flex-1 flex-col rounded-[20px]" aria-label={`${item.name} from ${vendors.get(item.vendorId)?.name}, ${naira(item.price)}`}>
          <Plate
            photo={item.photo}
            priority={priority}
            sizes="(min-width: 768px) 220px, 170px"
            className={cx("mx-auto -mt-[60px] w-full max-w-[190px] transition-transform duration-300 ease-out group-hover:-translate-y-1", !item.available && "opacity-50")}
          />
          <span className="mt-2.5 line-clamp-2 text-[15px] font-semibold leading-[1.25] tracking-[-0.01em] text-ink">{item.name}</span>
          <span className="mt-auto block pt-1.5">{item.available ? <Meta item={item} compact={heart} /> : <span className="t-support font-semibold text-danger">Sold out</span>}</span>
        </Link>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="t-price text-[17px] text-ink">{naira(item.price)}</span>
          <AddButton size={36} onClick={() => add(item)} label={`Add ${item.name} to cart`} />
        </div>
      </div>
      {heart && <FavButton active={fav.isFav(item.id)} onClick={() => fav.toggle(item)} name={item.name} className="absolute bottom-[51px] right-3" />}
    </article>
  );
}

export function FoodCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cx("mt-11 rounded-[28px] bg-tint p-4", className)}>
      <Skeleton className="-mt-[52px] aspect-square rounded-full" />
      <div className="px-1.5 pt-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-2 h-3 w-1/2" />
        <Skeleton className="mt-4 h-4 w-1/3" />
      </div>
    </div>
  );
}

export function Meta({ item, compact }: { item: MenuItem; compact?: boolean }) {
  const { vendors } = useCatalog();
  const v = vendors.get(item.vendorId);
  return (
    <span className="t-support flex items-center gap-2.5 whitespace-nowrap text-muted-ink">
      <span className="inline-flex items-center gap-1">
        <Star className="size-3.5 fill-orange text-orange" aria-hidden />
        <span className="font-medium text-ink">{item.rating.toFixed(1)}</span>
        <span className="sr-only">out of 5</span>
      </span>
      {v && !compact && (
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" aria-hidden />
          {v.deliveryMinutes[0]}-{v.deliveryMinutes[1]} min
        </span>
      )}
    </span>
  );
}

/** Search result row: plate, facts, add. Rows sit on the page, not in boxes. */
export function FoodRow({ item }: { item: MenuItem }) {
  const { vendors } = useCatalog();
  const add = useQuickAdd();
  return (
    <article className="flex min-w-0 items-center gap-3">
      <Link href={`/food/${item.id}`} className="flex min-w-0 flex-1 items-center gap-4 rounded-[28px]">
        <PlateTile photo={item.photo} size={104} className={item.available ? undefined : "opacity-50"} />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-[16px] font-semibold tracking-[-0.01em] text-ink">{item.name}</span>
          <span className="t-support truncate text-muted-ink">{vendors.get(item.vendorId)?.name}</span>
          {item.available ? <Meta item={item} /> : <span className="t-support font-semibold text-danger">Sold out</span>}
          <span className="t-price mt-0.5 text-[16px] text-ink">{naira(item.price)}</span>
        </span>
      </Link>
      <AddButton onClick={() => add(item)} label={`Add ${item.name} to cart`} />
    </article>
  );
}

export function FoodRowSkeleton() {
  return (
    <div className="flex items-center gap-4">
      <Skeleton className="size-[104px] shrink-0" />
      <div className="flex-1">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-2 h-3 w-1/3" />
        <Skeleton className="mt-3 h-4 w-1/4" />
      </div>
    </div>
  );
}


/** A kitchen: three of its real dishes, then rating, time and fee. */
export function VendorCard({ vendor, menu, onClick, className }: { vendor: Vendor; menu: MenuItem[]; onClick: () => void; className?: string }) {
  const dishes = menu.filter((m) => m.vendorId === vendor.id);
  const show = [...dishes].sort((a, b) => Number(!!b.bestSeller) - Number(!!a.bestSeller) || b.ratingCount - a.ratingCount).slice(0, 2);
  return (
    <button onClick={onClick} className={cx("flex items-center gap-4 rounded-[28px] bg-tint p-4 text-left transition-colors hover:bg-sage", className)}>
      <span aria-hidden className="flex shrink-0 -space-x-7">
        {show.map((m) => (
          <Plate key={m.id} photo={m.photo} sizes="68px" decorative className="size-[68px]" />
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-semibold tracking-[-0.01em] text-ink">{vendor.name}</span>
        <span className="t-support mt-0.5 flex items-center gap-2.5 whitespace-nowrap text-muted-ink">
          <span className="inline-flex items-center gap-1">
            <Star className="size-3.5 fill-orange text-orange" aria-hidden />
            <span className="font-medium text-ink">{vendor.rating.toFixed(1)}</span>
          </span>
          <span>
            {vendor.deliveryMinutes[0]}-{vendor.deliveryMinutes[1]} min
          </span>
        </span>
        <span className="t-support block truncate text-muted-ink">
          {vendor.area} · {naira(vendor.deliveryFee)} delivery
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
    </button>
  );
}
