"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, ViewTransition, type ReactNode } from "react";

/** Pages whose dish cards unfold into the dish page. */
const UNFOLDS_FROM = ["/", "/search", "/favourites"];

/** The page being left, read by the next page as it mounts. */
let last: string | null = null;

/**
 * How one page hands over to the next. Links say which kind of move they are
 * (transitionTypes): "push" goes deeper, "tab" switches section, "unfold" opens
 * a dish card, "done" lands a finished order. Going back lives in lib/go-back.ts.
 * The motion itself is in globals.css.
 */
function Page({ path, children }: { path: string; children: ReactNode }) {
  const [from] = useState(last);
  const [first, setFirst] = useState(!from);
  const unfolded = path.startsWith("/food/") && !!from && UNFOLDS_FROM.includes(from);

  useEffect(() => {
    last = path;
  }, [path]);
  useEffect(() => {
    // Pages stay alive in the background, so the first arrival must not replay on return
    const t = setTimeout(() => setFirst(false), 1200);
    return () => clearTimeout(t);
  }, []);

  return (
    <ViewTransition enter={{ push: "page-push", tab: "page-tab", done: "page-rise", default: "none" }} exit={{ push: "page-push", tab: "page-tab", unfold: "page-under", done: "page-under", default: "none" }} default="none">
      <div data-page={path} data-unfolded={unfolded || undefined} className={first ? "first-in min-h-dvh bg-cream" : "min-h-dvh bg-cream"}>
        {children}
      </div>
    </ViewTransition>
  );
}

export default function Template({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <Page key={path} path={path}>
      {children}
    </Page>
  );
}
