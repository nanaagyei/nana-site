/** The characters every drawing on the homepage is made of, from empty to full. */
export const RAMP = " .:-=+*#%@";
export const CELL = { w: 9, h: 15 };

export async function monoFont(px: number, weight = 500) {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains-mono").trim() || "monospace";
  const font = `${weight} ${px}px ${family}`;
  await document.fonts.load(font, RAMP).catch(() => []);
  return font;
}
