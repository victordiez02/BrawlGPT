import type { SyntheticEvent } from "react";

/** `onError` de las imágenes externas: pone una genérica servida por la app. */
export const showPlaceholder = (event: SyntheticEvent<HTMLImageElement>) => {
  event.currentTarget.src = "/placeholder.svg";
};

/**
 * Descarga imágenes antes de que hagan falta, cuando el navegador esté libre y
 * sin quitar sitio a las que ya se ven. Devuelve cómo cancelarlo.
 */
export const preloadImages = (urls: string[]) => {
  const load = () => {
    for (const url of urls) {
      const image = new Image();
      image.fetchPriority = "low";
      image.src = url;
    }
  };
  // Safari no tiene requestIdleCallback.
  if (typeof requestIdleCallback === "undefined") {
    const timer = setTimeout(load, 1000);
    return () => clearTimeout(timer);
  }
  const request = requestIdleCallback(load);
  return () => cancelIdleCallback(request);
};
