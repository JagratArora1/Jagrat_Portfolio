// What the page tells the 3D stage. The DOM writes here, the stage reads it
// every frame, so neither has to re-render for the other.
export const input = {
  // Mouse position, -1 to 1 from the middle of the window.
  px: 0,
  py: 0,
  // Extra spin (radians) the visitor added by dragging, and its speed.
  spin: { door: 0, tech: 0, planet: 0 },
  velocity: { door: 0, tech: 0, planet: 0 },
  // Technology the carousel should bring to the front, or null to turn freely.
  techTarget: null,
  // Set by the page: called with the index of the technology at the front.
  onTechFront: null,
};

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Pointer handlers that let the visitor drag one of the objects around.
export const dragToSpin = (name, strength = 0.006) => {
  let lastX = null;
  const end = () => {
    lastX = null;
  };
  return {
    onPointerDown: (event) => {
      if (event.button !== 0 || event.target.closest("a, button")) return;
      lastX = event.clientX;
      input.techTarget = null;
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event) => {
      if (lastX === null) return;
      const delta = (event.clientX - lastX) * strength;
      lastX = event.clientX;
      input.spin[name] += delta;
      input.velocity[name] = delta * 60;
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
};
