/**
 * Ingredient cut-outs around the plate. Only what the dish really contains, so a
 * dish with no matching photo has no entry. Positions are percentages of the
 * stage, sizes are pixels, turns are degrees.
 */
type Piece = [name: string, x: number, y: number, size: number, turn: number];

export const INGREDIENTS: Record<string, Piece[]> = {
  "jollof-rice-chicken": [["tomato", 13, 17, 54, -12], ["pepper", 87, 15, 62, 14], ["onion", 11, 76, 50, 20], ["chilli", 86, 79, 70, -30]],
  "fried-rice": [["carrot", 14, 16, 78, -38], ["pod", 87, 17, 74, 28], ["pea", 9, 74, 24, 0], ["pea", 17, 81, 18, 40], ["corn", 87, 78, 76, -12]],
  "ofada-rice-stew": [["pepper", 13, 17, 60, -20], ["onion", 88, 16, 48, 10], ["chilli", 13, 79, 68, 24]],
  "amala-ewedu": [["tomato", 12, 17, 50, 14], ["onion", 88, 78, 50, -16], ["pepper", 88, 16, 56, 18]],
  "pounded-yam-egusi": [["pepper", 87, 16, 60, 16], ["onion", 12, 77, 50, -14]],
  "efo-riro": [["pepper", 13, 17, 62, -16], ["chilli", 87, 17, 66, 40], ["onion", 88, 78, 48, 12]],
  "goat-pepper-soup": [["pepper", 87, 16, 60, 18], ["chilli", 13, 78, 72, -10]],
  "beef-suya": [["onion", 12, 17, 52, 12], ["tomato", 88, 16, 50, -14], ["groundnut", 13, 78, 62, -14], ["groundnut-red", 87, 79, 34, 26]],
  "grilled-chicken": [["groundnut", 87, 17, 60, 10], ["chilli", 13, 77, 70, 16], ["groundnut-red", 88, 78, 32, -30]],
  asun: [["pepper", 13, 17, 64, -14], ["chilli", 87, 18, 66, 34], ["onion", 12, 78, 48, 18]],
  "chicken-shawarma": [["carrot", 86, 17, 80, 34]],
  zobo: [["ginger", 13, 74, 62, -14], ["pineapple", 87, 20, 40, 18]],
  kunu: [["ginger", 86, 74, 64, 12]],
  "fruit-salad": [["pineapple", 88, 20, 42, 16]],
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const INGREDIENT_CREDITS = [
  { name: "Tomato", author: "Donovan Govan", licence: "CC BY-SA 3.0", url: commons("A_Tomato.jpg") },
  { name: "Scotch bonnet", author: "Filo gèn'", licence: "CC BY-SA 4.0", url: commons("Capsicum_chinense_on_white_background.jpg") },
  { name: "Red chilli", author: "Nevit", licence: "CC BY-SA 3.0", url: commons("Red_Pepper_-_on_white.jpg") },
  { name: "Red onion", author: "Amada44", licence: "CC BY-SA 3.0", url: commons("Red_onion_cross_section_03.jpg") },
  { name: "Carrot", author: "Raimond Spekking", licence: "CC BY-SA 4.0", url: commons("Big_Carrot-2356.jpg") },
  { name: "Sweet corn", author: "Ocdp", licence: "CC0", url: commons("Corn_001.jpg") },
  { name: "Pea pod", author: "Renee Comet", licence: "Public domain", url: commons("Peas.jpg") },
  { name: "Green pea", author: "Amada44", licence: "CC BY-SA 4.0", url: commons("Green_peas_8923.jpg") },
  { name: "Groundnut", author: "Ivar Leidus", licence: "CC BY-SA 4.0", url: commons("Peanuts_(Arachis_hypogaea)_-_in_shell,_shell_cracked_open,_shelled,_peeled.jpg") },
  { name: "Ginger", author: "Tiia Monto", licence: "CC BY-SA 4.0", url: commons("Ginger_2.jpg") },
  { name: "Pineapple", author: "Alvesgaspar", licence: "CC BY-SA 3.0", url: commons("Ananas~May_2008-1.jpg") },
];
