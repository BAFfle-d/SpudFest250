/**
 * Turns a public file path like "assets/book/tot.webp" into a URL that works
 * wherever the arcade is hosted: "/" on its own, or "/play/spudfest/" inside
 * the Friendly Robots site. Vite fills BASE_URL from the build's `base`.
 * Outside Vite (the node tests) it falls back to "/".
 */
const BASE: string = import.meta.env?.BASE_URL ?? '/';

export const asset = (path: string): string => `${BASE}${path.replace(/^\/+/, '')}`;
