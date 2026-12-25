import { useEffect, useRef } from "react";

/** Keeps a list on its newest entry, including when a phone keyboard shrinks it. */
export function useNewest(newest: number | undefined) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [newest]);
  useEffect(() => {
    const element = list.current;
    if (!element || !window.ResizeObserver) return;
    const observer = new ResizeObserver(() => {
      element.scrollTop = element.scrollHeight;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return list;
}
