"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Lightweight zero-dependency route transition bar that gives immediate
 * visual response the instant any internal navigation link is clicked.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const timerRef = useRef<number | null>(null);
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      const doneTimer = window.setTimeout(() => setActive(false), 120);
      return () => window.clearTimeout(doneTimer);
    }
    return undefined;
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("http")) {
        return;
      }
      if (anchor.target && anchor.target !== "_self") return;
      if (href === window.location.pathname) return;

      setActive(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      // Failsafe clear if navigation is aborted
      timerRef.current = window.setTimeout(() => setActive(false), 6000);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!active) return null;

  return <div className="nav-progress-bar" role="progressbar" aria-label="Loading page" />;
}
