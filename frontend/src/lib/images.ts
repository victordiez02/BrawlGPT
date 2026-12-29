import type { SyntheticEvent } from "react";

/** `onError` de las imágenes externas: pone una genérica servida por la app. */
export const showPlaceholder = (event: SyntheticEvent<HTMLImageElement>) => {
  event.currentTarget.src = "/placeholder.svg";
};
