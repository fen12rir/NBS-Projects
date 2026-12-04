// Device-Aware Guided Instruction Formatter

export function formatGuideForDevice(
  text: string | undefined | null,
  isTouchDevice: boolean
): string {
  if (!text) return "";

  if (isTouchDevice) {
    // Mobile / Touch: prefer Tap wording
    return text
      .replace(/\bClicking\b/g, "Tapping")
      .replace(/\bclicking\b/g, "tapping")
      .replace(/\bClick\b/g, "Tap")
      .replace(/\bclick\b/g, "tap");
  }

  // Desktop: prioritize keyboard (TAB, ENTER, F-keys, Alt+Enter, Alt+B, ESC)
  let out = text;

  // Remove parenthetical click alternatives including nested parens: (or click 'Reload Page (F5)')
  out = out.replace(/\s*\(or\s+click(?:ing)?\s+(?:[^()]|\([^()]*\))*\)/gi, "");

  // Convert "(press ENTER on [No] or click [No])" -> "(press ENTER on [No])"
  out = out.replace(/\s+or\s+click(?:ing)?\s+(?:the\s+)?(?:'[^']*'|"[^"]*"|\[[^\]]+\]|[^.,;)]+?)(?=\)|\.|,|;|$)/gi, "");

  // Flip "Click [Yes] or press TAB then ENTER" -> "Press TAB to [Yes], then press ENTER"
  out = out.replace(
    /\bClick\s+(\[[^\]]+\])\s+or\s+press\s+TAB\s+then\s+ENTER\b/gi,
    "Press TAB to $1, then press ENTER"
  );

  // Flip "Click [X] or press <KEY>" -> "Press <KEY>"
  out = out.replace(
    /\bClick\s+(?:'[^']*'|"[^"]*"|\[[^\]]+\]|[^.,;]+?)\s+or\s+press\s+/gi,
    "Press "
  );
  out = out.replace(
    /\bclick\s+(?:'[^']*'|"[^"]*"|\[[^\]]+\]|[^.,;]+?)\s+or\s+press\s+/gi,
    "press "
  );

  // Flip "click [X] (or press <KEY>)" -> "press <KEY>"
  out = out.replace(
    /\bClick\s+(?:'[^']*'|"[^"]*"|\[[^\]]+\][^.(]*?)\s*\(or\s+press\s+([^)]+)\)/gi,
    "Press $1"
  );
  out = out.replace(
    /\bclick\s+(?:'[^']*'|"[^"]*"|\[[^\]]+\][^.(]*?)\s*\(or\s+press\s+([^)]+)\)/gi,
    "press $1"
  );

  // Convert standalone "Click F<n> ..." / "clicking F<n> ..." -> "Press F<n> ..."
  out = out.replace(/\bClicking\s+(F\d{1,2})\b/g, "Pressing $1");
  out = out.replace(/\bclicking\s+(F\d{1,2})\b/g, "pressing $1");
  out = out.replace(/\bClick\s+(F\d{1,2})\b/g, "Press $1");
  out = out.replace(/\bclick\s+(F\d{1,2})\b/g, "press $1");

  // Convert "clicking [Yes]" / "click [Ok]" -> "pressing TAB to [Yes] and ENTER" when no key mentioned
  out = out.replace(
    /\bby\s+clicking\s+(\[[^\]]+\])\s+or\s+pressing\s+/gi,
    "by pressing "
  );
  out = out.replace(
    /\bclick\s+(\[(?:Ok|OK|Yes|YES|No|NO)\])\b/g,
    "press TAB to $1 and press ENTER"
  );
  out = out.replace(
    /\bClick\s+(\[(?:Ok|OK|Yes|YES|No|NO)\])\b/g,
    "Press TAB to $1 and press ENTER"
  );

  // Clean up punctuation & spacing artifacts
  out = out
    .replace(/\(\s*\)/g, "")
    .replace(/\s+([.,;!?])/g, "$1")
    .replace(/,\s*\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();

  return out;
}
