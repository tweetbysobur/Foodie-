"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, ViewTransition, type CSSProperties } from "react";
import { PLATING } from "@/lib/stage";
import { INGREDIENTS } from "@/lib/ingredients";
import type { MenuItem } from "@/lib/types";
import { cx } from "@/components/ui";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** One dish on the green plate. Drinks stand on their own: a glass does not go on a dinner plate. */
function Plate({ item, first, active }: { item: MenuItem; first: boolean; active: boolean }) {
  const [zoom, x, y] = PLATING[item.id] ?? [1, 50, 50];
  const plated = item.category !== "drinks";
  const food = (
    <span data-active-photo={active || undefined} className={cx(first && "food-drop", "absolute block overflow-hidden rounded-full", plated ? "inset-[9.6%]" : "inset-[3.5%]")}>
      <Image src={item.photo.src} alt={item.photo.alt} fill sizes="(min-width: 768px) 460px, 300px" priority={first} loading={first ? undefined : "eager"} draggable={false} className="object-cover" style={{ transform: `scale(${zoom})`, transformOrigin: `${x}% ${y}%` }} />
    </span>
  );
  return (
    <div className="plate-roll absolute inset-0">
      <div data-plate className="absolute inset-0">
        {plated && <Image src="/stage/plate.webp" alt="" fill sizes="(min-width: 768px) 520px, 300px" priority={first} loading={first ? undefined : "eager"} draggable={false} className={cx(first && "plate-land")} />}
        {first ? (
          <ViewTransition name={`photo-${item.id}`} share="plate-up" default="none">
            {food}
          </ViewTransition>
        ) : (
          food
        )}
        {plated && <span aria-hidden className="plate-well absolute inset-[9.6%] rounded-full" />}
      </div>
    </div>
  );
}

/**
 * The kitchen's dishes, side by side. A swipe is a native scroll, so it follows
 * the finger and can be caught midway. While it moves, --swipe runs 0 (at rest)
 * to 1 (between two dishes) on the page, and the text and ingredients follow it.
 */
export function DishStage({ items, active, onActive, label }: { items: MenuItem[]; active: number; onActive: (i: number) => void; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const start = useRef(active);
  const current = useRef(active);

  const step = () => {
    const [a, b] = track.current!.children as unknown as HTMLElement[];
    return b ? b.offsetLeft - a.offsetLeft : 1;
  };
  useIsoLayoutEffect(() => {
    track.current!.scrollLeft = current.current * step();
  }, []);

  const onScroll = () => {
    const el = track.current!;
    const at = el.scrollLeft / step();
    const near = Math.max(0, Math.min(items.length - 1, Math.round(at)));
    el.closest<HTMLElement>("[data-dish]")?.style.setProperty("--swipe", Math.min(1, Math.abs(at - near) * 2).toFixed(3));
    if (near !== current.current) {
      current.current = near;
      onActive(near);
    }
  };
  const go = (i: number) => track.current!.scrollTo({ left: i * step(), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  return (
    <section aria-label={label} className="dish-stage relative -mt-7">
      <div ref={track} onScroll={onScroll} className="stage-track no-scrollbar relative flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-[13%] pb-20 pt-10">
        {items.map((item, i) => (
          <div key={item.id} className="relative aspect-square w-full shrink-0 snap-center snap-always">
            <span aria-hidden className={cx("plate-shadow", i === start.current && "plate-shadow-land")} />
            <Plate item={item} first={i === start.current} active={i === active} />
          </div>
        ))}
      </div>
      <Ingredients key={items[active].id} id={items[active].id} />
      {items.length === 1 ? <div className="-mt-10" /> : (
        <div className="relative -mt-14 flex justify-center">
          {items.map((item, i) => (
            <button key={item.id} onClick={() => go(i)} aria-label={`Show ${item.name}`} aria-current={i === active || undefined} className="grid h-7 place-items-center px-[3px]">
              <span className={cx("block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out", i === active ? "w-5 bg-green" : "w-1.5 bg-muted/40")} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/** What goes into the dish, drifting around the plate. Decoration only: the words are in the description. */
function Ingredients({ id }: { id: string }) {
  const list = INGREDIENTS[id];
  if (!list) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {list.map(([name, x, y, size, turn], i) => (
        <span key={i} className="ingredient absolute" style={{ left: `${x}%`, top: `${y}%`, width: size, marginLeft: -size / 2, "--i": i, "--turn": `${turn}deg`, "--ox": `${(x - 50) * 1.6}px`, "--oy": `${(y - 45) * 1.4}px` } as CSSProperties}>
          <span className="ingredient-float block">
            <img src={`/stage/${name}.webp`} alt="" className="block w-full" draggable={false} />
          </span>
        </span>
      ))}
    </div>
  );
}

/** Lifts a small copy of the plate and drops it into the bag. Resolves when it lands. */
export function flyToBag(from: HTMLElement | null, bag: HTMLElement | null) {
  if (!from || !bag || matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const a = from.getBoundingClientRect();
  const b = bag.getBoundingClientRect();
  if (a.bottom < 60) return Promise.resolve();
  const outer = document.createElement("div");
  const copy = from.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".plate-land").forEach((el) => el.classList.remove("plate-land"));
  copy.querySelectorAll<HTMLElement>("[style*='view-transition']").forEach((el) => el.style.removeProperty("view-transition-name"));
  outer.setAttribute("aria-hidden", "true");
  outer.style.cssText = `position:fixed;z-index:60;pointer-events:none;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;`;
  outer.append(copy);
  document.body.append(outer);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const end = (b.width * 0.62) / a.width;
  // Sideways and downward run on different curves, which bends the path into a drop
  outer.animate([{ transform: "translateX(0)" }, { transform: "translateX(0)", offset: 0.22, easing: "cubic-bezier(0.3, 0, 0.5, 1)" }, { transform: `translateX(${dx}px)` }], { duration: 720, fill: "forwards" });
  const drop = copy.animate(
    [
      { transform: "translateY(0) scale(1)", opacity: 1, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
      { transform: "translateY(-14px) scale(0.62)", opacity: 1, offset: 0.3, easing: "cubic-bezier(0.55, 0, 0.8, 0.6)" },
      { transform: `translateY(${dy}px) scale(${end})`, opacity: 1 },
    ],
    { duration: 720, fill: "forwards" },
  );
  return drop.finished.then(
    () => outer.remove(),
    () => outer.remove(),
  );
}
