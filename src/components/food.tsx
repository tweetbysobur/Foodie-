"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { ChevronRight, Clock, Flame, MapPin, Star } from "lucide-react";
import type { MenuItem, Vendor } from "@/lib/types";
import { naira } from "@/lib/format";
import { useCatalog } from "@/store/catalog";
import { useStore } from "@/store/app-store";
import { useToast } from "@/store/toast";
import { AddButton, FavButton, FoodImage, Skeleton, cx, defaultOptions } from "./ui";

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
    <span className="inline-flex h-7 items-center gap-1 rounded-full bg-surface px-2.5 text-[12px] font-medium text-ink">
      <Flame className="size-3.5 fill-orange text-orange" aria-hidden />
      Best seller
    </span>
  );
}

/**
 * The dish card: white, with the photo inset. Wide by default (Home), or
 * compact with a heart on the photo (Favourites).
 */
export function FoodCard({ item, priority, className, heart }: { item: MenuItem; priority?: boolean; className?: string; heart?: boolean }) {
  const { vendors } = useCatalog();
  const add = useQuickAdd();
  const fav = useFavourite();
  const vendor = vendors.get(item.vendorId);
  return (
    <ViewTransition name={`dish-${item.id}`} share="unfold" default="none">
    <article data-dish={item.id} className={cx("pressable relative flex flex-col rounded-[var(--radius-card)] bg-tint p-2", className)}>
      <Link href={`/food/${item.id}`} transitionTypes={["unfold"]} className="flex flex-1 flex-col rounded-[16px]" aria-label={`${item.name} from ${vendor?.name}, ${naira(item.price)}`}>
        <ViewTransition name={`photo-${item.id}`} share="unfold-photo" default="none">
        <FoodImage photo={item.photo} priority={priority} sizes="(min-width: 768px) 300px, 250px" className={cx("w-full rounded-[16px]", heart ? "aspect-[1/0.86]" : "aspect-[16/10.5]", !item.available && "opacity-60")} />
        </ViewTransition>
        <span className="t-card mt-2.5 line-clamp-1 px-1.5 text-ink">{item.name}</span>
        <span className="t-support mt-0.5 line-clamp-1 px-1.5 text-muted-ink">{vendor?.name}</span>
        {!heart && <span className="mt-1.5 block px-1.5">{item.available ? <Meta item={item} /> : <span className="t-support font-medium text-danger">Sold out</span>}</span>}
      </Link>
      <div className="mt-2 flex items-center justify-between gap-2 pb-0.5 pl-1.5 pr-0.5">
        <span className="t-price text-ink">{naira(item.price)}</span>
        <AddButton size={36} onClick={() => add(item)} label={`Add ${item.name} to cart`} />
      </div>
      {heart && <FavButton active={fav.isFav(item.id)} onClick={() => fav.toggle(item)} name={item.name} className="absolute right-3 top-3 !size-9 bg-surface" />}
    </article>
    </ViewTransition>
  );
}

export function FoodCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cx("rounded-[var(--radius-card)] bg-tint p-2", className)}>
      <Skeleton className="aspect-[16/10.5]" />
      <div className="px-1.5 pb-2 pt-3">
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

/** Search result row: photo, facts, add. */
export function FoodRow({ item }: { item: MenuItem }) {
  const { vendors } = useCatalog();
  const add = useQuickAdd();
  return (
    <ViewTransition name={`dish-${item.id}`} share="unfold" default="none">
    <article data-dish={item.id} className="pressable flex min-w-0 items-center gap-2 rounded-[var(--radius-card)] bg-tint p-2 pr-3">
      <Link href={`/food/${item.id}`} transitionTypes={["unfold"]} className="flex min-w-0 flex-1 items-center gap-3.5 rounded-[16px]">
        <ViewTransition name={`photo-${item.id}`} share="unfold-photo" default="none">
          <FoodImage photo={item.photo} sizes="96px" className={cx("size-24 rounded-[16px]", !item.available && "opacity-60")} />
        </ViewTransition>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="t-card truncate text-ink">{item.name}</span>
          <span className="t-support truncate text-muted-ink">{vendors.get(item.vendorId)?.name}</span>
          {item.available ? <Meta item={item} /> : <span className="t-support font-medium text-danger">Sold out</span>}
          <span className="t-price mt-1 text-ink">{naira(item.price)}</span>
        </span>
      </Link>
      <AddButton size={36} onClick={() => add(item)} label={`Add ${item.name} to cart`} />
    </article>
    </ViewTransition>
  );
}

export function FoodRowSkeleton() {
  return (
    <div className="flex items-center gap-3.5 rounded-[var(--radius-card)] bg-tint p-2">
      <Skeleton className="size-24 shrink-0" />
      <div className="flex-1">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-2 h-3 w-1/3" />
        <Skeleton className="mt-3 h-4 w-1/4" />
      </div>
    </div>
  );
}

/** A kitchen, shown by its best dish, with rating, time and fee. */
export function VendorCard({ vendor, menu, onClick, className }: { vendor: Vendor; menu: MenuItem[]; onClick: () => void; className?: string }) {
  const best = menu.filter((m) => m.vendorId === vendor.id).sort((a, b) => Number(!!b.bestSeller) - Number(!!a.bestSeller) || b.ratingCount - a.ratingCount)[0];
  return (
    <button onClick={onClick} className={cx("flex items-center gap-3.5 rounded-[var(--radius-card)] bg-tint p-2 pr-3.5 text-left transition-colors hover:bg-sage/60", className)}>
      {best && <FoodImage photo={best.photo} sizes="76px" decorative className="size-[76px] rounded-[16px]" />}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="t-card truncate text-ink">{vendor.name}</span>
        <span className="t-support flex items-center gap-1 truncate text-muted-ink">
          <MapPin className="size-3.5 shrink-0" aria-hidden /> {vendor.area}
        </span>
        <span className="t-support mt-0.5 flex items-center gap-2.5 whitespace-nowrap text-muted-ink">
          <span className="inline-flex items-center gap-1">
            <Star className="size-3.5 fill-orange text-orange" aria-hidden />
            <span className="font-medium text-ink">{vendor.rating.toFixed(1)}</span>
          </span>
          <span>
            {vendor.deliveryMinutes[0]}-{vendor.deliveryMinutes[1]} min
          </span>
          <span>{naira(vendor.deliveryFee)} delivery</span>
        </span>
      </span>
      <ChevronRight className="size-[18px] shrink-0 text-muted" aria-hidden />
    </button>
  );
}
