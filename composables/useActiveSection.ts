import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";

/**
 * The id of the section that is under a line 40% down the window, or null
 * (above the first one, or when `enabled` is false). For a menu that shows
 * where the reader is on a long page. Restarts after every page change, since
 * the sections of a new page exist only once it is rendered.
 */
export function useActiveSection(ids: () => readonly string[], enabled: () => boolean) {
  const active = ref<string | null>(null);
  let observer: IntersectionObserver | null = null;
  const inBand = new Map<string, boolean>();

  const stop = () => {
    observer?.disconnect();
    observer = null;
    inBand.clear();
    active.value = null;
  };

  const start = () => {
    stop();
    if (!enabled() || typeof IntersectionObserver === "undefined") return;
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) inBand.set(entry.target.id, entry.isIntersecting);
        active.value = ids().find((id) => inBand.get(id)) ?? null;
      },
      // A band from 40% to 45% of the height: one section at a time is in it.
      { rootMargin: "-40% 0px -55% 0px" }
    );
    for (const id of ids()) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
  };

  onMounted(() => {
    start();
    const nuxtApp = useNuxtApp();
    const off = nuxtApp.hook("page:finish", () => nextTick(start));
    onBeforeUnmount(off);
  });
  watch(enabled, () => nextTick(start));
  onBeforeUnmount(stop);

  return active;
}
