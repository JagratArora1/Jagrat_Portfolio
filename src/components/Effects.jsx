// Page-wide behaviour: smooth scrolling, and the scroll-driven 3D transforms.
import { useEffect } from "react";

import { startSmoothScroll } from "../smoothScroll";
import { input, prefersReducedMotion } from "../stage/input";
import { clamp } from "../stage/math";

export const SmoothScroll = () => {
  useEffect(() => startSmoothScroll(), []);
  return null;
};

// Writes how far things have opened into CSS variables; src/index.css turns
// them into movement:
//   [data-open]    --open  0 when it enters at the bottom, 1 once well in view
//   [data-pinned]  --p     0 to 1 through a section taller than the window
//   <html>         --page  0 to 1 through the whole page
// The CSS defaults are the finished state, so the page is complete without
// JavaScript and for visitors who prefer reduced motion.
export const ScrollEffects = () => {
  useEffect(() => {
    const root = document.documentElement;
    const still = prefersReducedMotion();
    const openers = still ? [] : [...document.querySelectorAll("[data-open]")];
    const pinned = still ? [] : [...document.querySelectorAll("[data-pinned]")];
    const last = new Map();
    const write = (element, name, value) => {
      const rounded = Math.round(value * 1000) / 1000;
      if (last.get(element) === rounded) return;
      last.set(element, rounded);
      element.style.setProperty(name, rounded);
    };

    let frame = 0;
    const update = () => {
      frame = 0;
      const height = window.innerHeight;
      const openRects = openers.map((element) => element.getBoundingClientRect());
      const pinnedRects = pinned.map((element) => element.getBoundingClientRect());
      const distance = root.scrollHeight - height;
      write(root, "--page", distance > 0 ? clamp(window.scrollY / distance) : 0);
      openers.forEach((element, i) => {
        write(element, "--open", clamp((height * 0.96 - openRects[i].top) / (height * 0.5)));
      });
      pinned.forEach((element, i) => {
        write(element, "--p", clamp(-pinnedRects[i].top / Math.max(1, pinnedRects[i].height - height)));
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onPointer = (event) => {
      if (event.pointerType !== "mouse") return;
      input.px = (event.clientX / window.innerWidth) * 2 - 1;
      input.py = -((event.clientY / window.innerHeight) * 2 - 1);
      root.style.setProperty("--mx", input.px.toFixed(3));
      root.style.setProperty("--my", input.py.toFixed(3));
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    if (!still) window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);
  return null;
};
