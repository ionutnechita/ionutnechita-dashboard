import { onBeforeUnmount, onMounted, type Ref } from "vue";

type Direction = "up" | "left" | "right" | "scale";

const OFFSETS: Record<Direction, string> = {
  up: "translateY(24px)",
  left: "translateX(-32px)",
  right: "translateX(32px)",
  scale: "scale(0.85)",
};

const DURATION_MS = 700;

/**
 * Reveal on scroll for elements marked with data-reveal="up|left|right|scale"
 * and an optional data-reveal-delay="ms". The hidden state is applied from JS
 * only after mount, so server HTML, no-JS visitors and reduced-motion users
 * always see the content. Returns refresh() to pick up elements added later.
 */
export function useReveal(root: Ref<HTMLElement | null>) {
  let observer: IntersectionObserver | null = null;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const clear = (el: HTMLElement) => {
    el.style.removeProperty("opacity");
    el.style.removeProperty("transform");
    el.style.removeProperty("transition");
    el.style.removeProperty("will-change");
  };

  const show = (el: HTMLElement) => {
    observer?.unobserve(el);
    const delay = Number(el.dataset.revealDelay) || 0;
    el.style.opacity = "1";
    el.style.transform = "none";
    // Drop inline styles afterwards so hover transforms keep working.
    const timer = setTimeout(() => {
      timers.delete(timer);
      clear(el);
    }, DURATION_MS + delay + 50);
    timers.add(timer);
  };

  const refresh = () => {
    const container = root.value;
    if (!observer || !container) return;
    const viewport = window.innerHeight;
    container
      .querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal-ready])")
      .forEach((el) => {
        el.dataset.revealReady = "";
        const rect = el.getBoundingClientRect();
        const rendered = rect.width > 0 || rect.height > 0;
        // Already on screen (or not rendered): leave it visible, no flash.
        if (!rendered || (rect.top < viewport && rect.bottom > 0)) return;
        if (rect.bottom <= 0) return;
        // Beside the window, as in a row that scrolls sideways: it would only
        // be revealed once swiped to, and fade in under the visitor's finger.
        if (rect.left >= window.innerWidth || rect.right <= 0) return;
        const direction = (el.dataset.reveal as Direction) in OFFSETS
          ? (el.dataset.reveal as Direction)
          : "up";
        const delay = Number(el.dataset.revealDelay) || 0;
        el.style.opacity = "0";
        el.style.transform = OFFSETS[direction];
        el.style.willChange = "opacity, transform";
        el.style.transition = `opacity ${DURATION_MS}ms ease-out ${delay}ms, transform ${DURATION_MS}ms ease-out ${delay}ms`;
        observer?.observe(el);
      });
  };

  onMounted(() => {
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) show(entry.target as HTMLElement);
        }
      },
      // In pixels: a share of a tall window is more than the space below the
      // last row of the page, which would then never be revealed. The margin
      // above counts all that was scrolled past as seen: a jump from below an
      // element to above it, in one frame, crosses no edge of the window, and
      // without it the element would stay hidden.
      { rootMargin: "100000px 0px -40px 0px" }
    );
    refresh();
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    observer = null;
    timers.forEach(clearTimeout);
    timers.clear();
  });

  return { refresh };
}
