// Each occupied cell carries its own glyph and ink density.
export type SpriteGrid = readonly (readonly { char: string; opacity: number }[])[];
const density: Record<string, number> = { " ": 0, "░": .38, "▒": .62, "▓": .84 };
function grid(rows: string[], tree = false): SpriteGrid {
  return rows.map((row, y) => Array.from(row, char => ({
    char, opacity: (density[char] ?? 1) * (tree ? 1 - .65 * y / (rows.length - 1) : 1),
  })));
}
const jet = [
  "                ╲▓▒",
  "                 ╲▓▓▒",
  "                  ╲▓██▒",
  "    ╲▓▒            ╲▓███▒",
  "     ╲▓▓▒░░░░░▒▒▒▓▓▓█████▓▒",
  "  ━━━▓▓▓████████████████████▓▓▒░",
  "   ▒▓██████████████████████████▓▓▒░━━▶",
  "  ━━━▓▓▓████████████████████▓▓▒░",
  "     ╱▓▓▒░░░░░▒▒▒▓▓▓█████▓▒",
  "    ╱▓▒            ╱▓███▒",
  "                  ╱▓██▒",
  "                 ╱▓▓▒",
  "                ╱▓▒",
];
const width = Math.max(...jet.map(row => row.length));
const mirror: Record<string, string> = { "▶": "◀", "╱": "╲", "╲": "╱" };
export const F35_RIGHT = grid(jet);
export const F35_LEFT = grid(jet.map(row => Array.from(row.padEnd(width)).reverse().map(c => mirror[c] ?? c).join("")));
const bank = Array.from({ length: jet.length + 7 }, () => Array<string>(width).fill(" "));
jet.forEach((row, y) => Array.from(row).forEach((c, x) => { bank[y + Math.floor((width - x - 1) / 5.5)][x] = c; }));
export const F35_BANK = grid(bank.map(row => row.join("")));
export const DRONE = grid([
  " ◎╋◎               ◎╋◎", "  ╲┃               ┃╱", "   ╲━             ━╱",
  "     ╲━         ━╱", "       ╲━ ▒▓▒ ━╱", "         ╲▓█▓╱",
  "         ▒███▒", "         ▒███▒", "         ╱▓█▓╲", "       ╱━ ▒▓▒ ━╲",
  "     ╱━         ━╲", "   ╱━             ━╲", "  ╱┃               ┃╲", " ◎╋◎               ◎╋◎",
]);
export const CEDAR = grid([
  "          ▴", "         △▲▴", "        ▴▲▲▲△", "       △▲▲▲▲▲▴",
  "         ▲▲▲", "       ▴▲▲▲▲△", "     △▲▲▲▲▲▲▲▴", "    ▴▲▲▲▲▲▲▲▲▲△",
  "        ▴▲▲▲", "      △▲▲▲▲▲▲▴", "    ▴▲▲▲▲▲▲▲▲▲△", "  △▲▲▲▲▲▲▲▲▲▲▲▲▲▴",
  "        ▲▲▲▲", "     △▲▲▲▲▲▲▲▲▴", "   ▴▲▲▲▲▲▲▲▲▲▲▲▲△", "△▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▴",
  "         ▓█", "         ▓█", "         ▓█", "        ▒▓█▒",
], true);
