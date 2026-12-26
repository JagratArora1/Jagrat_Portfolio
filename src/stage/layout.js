// Lines the 3D objects up with the page. Every object has an empty element in
// the page, <div data-slot="lock">, and is drawn exactly where that element is,
// so CSS alone decides the layout on every screen size.
import { clamp } from "./math";

export const FOV = 35;
export const DEPTH = 10; // distance from the camera at which slots are matched
const VIEW_HEIGHT = 2 * DEPTH * Math.tan((FOV * Math.PI) / 360);

const cache = new Map();
export const slotElement = (name) => {
  let element = cache.get(name);
  if (!element?.isConnected) {
    element = document.querySelector(`[data-slot="${name}"]`);
    cache.set(name, element);
  }
  return element;
};

// Position and size of a slot in world units, or null when it is off-screen.
export const measure = (name, size, margin = 0.25) => {
  const rect = slotElement(name)?.getBoundingClientRect();
  if (!rect || rect.width === 0) return null;
  if (rect.bottom < -size.height * margin || rect.top > size.height * (1 + margin)) return null;
  const unit = VIEW_HEIGHT / size.height;
  return {
    x: (rect.left + rect.width / 2 - size.width / 2) * unit,
    y: -(rect.top + rect.height / 2 - size.height / 2) * unit,
    width: rect.width * unit,
    height: rect.height * unit,
    // 0 when the slot enters at the bottom of the window, 1 when it leaves at the top.
    travel: clamp((size.height - rect.top) / (size.height + rect.height)),
  };
};

// How far a tall section has been scrolled through: 0 when its top reaches the
// top of the window, 1 when its bottom reaches the bottom.
export const sectionProgress = (element, height) => {
  if (!element) return 0;
  const rect = element.getBoundingClientRect();
  const distance = rect.height - height;
  return distance > 1 ? clamp(-rect.top / distance) : 0;
};
