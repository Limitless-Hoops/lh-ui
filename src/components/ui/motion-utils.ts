import { useEffect, useState } from "react";

let cachedDisplayTransition: boolean | undefined;

/**
 * Returns true if the user has requested reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Probes whether the browser can transition discrete `display` changes
 * (guarding against Firefox bug 1882408 where CSS.supports returns true
 * without animating display to none).
 */
export function canTransitionDisplay(): boolean {
  if (cachedDisplayTransition !== undefined) return cachedDisplayTransition;
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedDisplayTransition;
}

/**
 * Returns true when native CSS top-layer exit transitions (`overlay` + discrete `display`)
 * are supported by the browser.
 */
export function supportsTopLayerExit(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

/**
 * Smoothly closes a modal <dialog> element, falling back to `data-closing` +
 * WAAPI animation settling when native top-layer exit transitions are unsupported.
 */
export async function closeTopLayer(dialog: HTMLDialogElement): Promise<void> {
  if (!dialog.open) return;

  if (!supportsTopLayerExit() && !prefersReducedMotion()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((resolve) => setTimeout(resolve, 450)),
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }

  if (dialog.open) {
    dialog.close();
  }
}

/**
 * Lightweight mount/unmount presence hook so overlays and drawers can
 * transition cleanly on both enter and exit without external dependencies.
 */
export function useAnimatedPresence(open: boolean, durationMs = 180) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(open);

  useEffect(() => {
    if (open) {
      let raf1 = 0;
      let raf2 = 0;
      raf1 = requestAnimationFrame(() => {
        setMounted(true);
        raf2 = requestAnimationFrame(() => {
          setVisible(true);
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }

    let rafHide = 0;
    rafHide = requestAnimationFrame(() => {
      setVisible(false);
    });
    const wait = prefersReducedMotion() ? 0 : durationMs;
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, wait);

    return () => {
      cancelAnimationFrame(rafHide);
      window.clearTimeout(timer);
    };
  }, [open, durationMs]);

  return {
    shouldRender: open || mounted,
    isVisible: visible && open,
  };
}
