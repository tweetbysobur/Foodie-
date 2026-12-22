/** How each dish photo sits on the plate: zoom, then the point to centre on (percent). Hides pan edges and tables. */
export const PLATING: Record<string, [zoom: number, x: number, y: number]> = {
  "jollof-rice-chicken": [1.12, 42, 64],
  "fried-rice": [1.2, 34, 48],
  "ofada-rice-stew": [1.24, 46, 60],
  "amala-ewedu": [1.1, 50, 50],
  "pounded-yam-egusi": [1.22, 62, 60],
  "efo-riro": [1.2, 44, 66],
  "goat-pepper-soup": [1.42, 34, 82],
  "beef-suya": [1.1, 50, 50],
  "grilled-chicken": [1.25, 55, 62],
  asun: [1.1, 50, 50],
  "chicken-shawarma": [1.2, 60, 40],
  "puff-puff": [1.25, 45, 55],
  "chin-chin": [1.1, 50, 50],
  dodo: [1.1, 50, 50],
  "fruit-salad": [1.1, 50, 50],
};
