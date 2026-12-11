/**
 * Gestor global con conteo de referencias para el bloqueo de scroll en `body`
 * y pila de capas modales activas (`Escape` y `focus trap` exclusivos para el tope).
 */

let scrollLockCount = 0;
let savedBodyOverflow = "";
const modalStack: symbol[] = [];

export function acquireBodyScrollLock(): () => void {
  if (typeof document === "undefined") {
    return () => {};
  }

  if (scrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLockCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;

    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0 && typeof document !== "undefined") {
      document.body.style.overflow = savedBodyOverflow;
    }
  };
}

export function registerModalLayer(): {
  id: symbol;
  isTop: () => boolean;
  unregister: () => void;
} {
  const id = Symbol("modal-layer");
  modalStack.push(id);

  let unregistered = false;
  return {
    id,
    isTop: () => modalStack[modalStack.length - 1] === id,
    unregister: () => {
      if (unregistered) return;
      unregistered = true;
      const idx = modalStack.lastIndexOf(id);
      if (idx !== -1) {
        modalStack.splice(idx, 1);
      }
    },
  };
}
