/**
 * Back, animated. React skips view transitions on browser history moves, so the
 * in-app back buttons run their own: a dish folds into the card it came from,
 * any other page slides away. Falls back to a plain back.
 */
type Router = { back: () => void; push: (href: string, options?: { transitionTypes?: string[] }) => void };

const visible = (el: Element) => el.checkVisibility();
const page = () => [...document.querySelectorAll<HTMLElement>("[data-page]")].find(visible);
const onScreen = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 80 && r.top < innerHeight - 80 && r.right > 40 && r.left < innerWidth - 40;
};

let running = false;
let lastTap = 0;

export function goBack(router: Router) {
  if (history.length <= 1) return router.push("/", { transitionTypes: ["tab"] });
  // A double tap goes back once
  if (running || Date.now() - lastTap < 400) return;
  lastTap = Date.now();
  const from = page();
  if (!from || !document.startViewTransition) return router.back();

  const named: HTMLElement[] = [];
  const name = (el: HTMLElement | null | undefined, id: string, motion: string) => {
    if (!el) return;
    el.style.setProperty("view-transition-name", id);
    el.style.setProperty("view-transition-class", motion);
    named.push(el);
  };
  const clear = () => named.splice(0).forEach((el) => ["view-transition-name", "view-transition-class"].forEach((p) => el.style.removeProperty(p)));

  const dish = from.dataset.unfolded !== undefined ? from.querySelector<HTMLElement>("[data-dish]") : null;
  if (dish) {
    name(dish, "back-dish", "unfold");
    name(dish.querySelector<HTMLElement>("[data-dish-photo]"), "back-photo", "unfold-photo");
  } else name(from, "back-from", "back-from");

  running = true;
  const move = document.startViewTransition(async () => {
    clear();
    const arrived = new Promise<void>((done) => {
      const check = () => page() && page() !== from && (watch.disconnect(), done());
      const watch = new MutationObserver(check);
      watch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
      setTimeout(() => (watch.disconnect(), done()), 500);
    });
    router.back();
    await arrived;
    await new Promise((r) => setTimeout(r, 0)); // lets the scroll position come back first
    const to = page();
    if (!to || to === from) return;
    const card = dish && [...to.querySelectorAll<HTMLElement>(`[data-dish="${dish.dataset.dish}"]`)].find((el) => visible(el) && onScreen(el));
    if (card) {
      name(card, "back-dish", "unfold");
      name(card.querySelector<HTMLElement>("[data-dish-photo]"), "back-photo", "unfold-photo");
    }
    name(to, "back-to", dish ? "back-under" : "back-to");
  });
  move.ready.catch(() => {});
  move.finished.finally(() => {
    clear();
    running = false;
  });
}
