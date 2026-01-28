// Repair common OCR look-alike mistakes in an MRZ using the field layout.
const TO_DIGIT = { O: "0", Q: "0", D: "0", I: "1", L: "1", Z: "2", S: "5", G: "6", B: "8" };
const TO_ALPHA = { 0: "O", 1: "I", 2: "Z", 5: "S", 6: "G", 8: "B" };

const spec = (...parts) => parts.map(([k, n]) => k.repeat(n)).join("");

const LAYOUTS = {
  "44,44": ["TD3", [spec(["a", 2], ["a", 3], ["a", 39]),
    spec(["x", 9], ["n", 1], ["a", 3], ["n", 6], ["n", 1], ["s", 1], ["n", 6], ["n", 1], ["x", 14], ["n", 1], ["n", 1])]],
  "36,36": ["TD2", [spec(["a", 2], ["a", 3], ["a", 31]),
    spec(["x", 9], ["n", 1], ["a", 3], ["n", 6], ["n", 1], ["s", 1], ["n", 6], ["n", 1], ["x", 7], ["n", 1])]],
  "30,30,30": ["TD1", [spec(["a", 2], ["a", 3], ["x", 9], ["n", 1], ["x", 15]),
    spec(["n", 6], ["n", 1], ["s", 1], ["n", 6], ["n", 1], ["a", 3], ["x", 11], ["n", 1]),
    spec(["a", 30])]],
};

/** Returns { format, text, changes }; changes lists line (1-based), col (0-based), from and to. */
export function correctMrz(text) {
  const lines = text.trim().split(/\r?\n/).map((l) => l.replace(/ /g, "").toUpperCase()).filter((l) => l.length);
  const key = lines.map((l) => l.length).join(",");
  if (!(key in LAYOUTS)) return { format: null, text: lines.join("\n"), changes: [] };
  const [format, specs] = LAYOUTS[key];
  const out = [];
  const changes = [];
  lines.forEach((line, i) => {
    const chars = line.split("");
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      const kind = specs[i][col];
      let next = ch;
      if (kind === "n" && ch in TO_DIGIT) next = TO_DIGIT[ch];
      else if (kind === "a" && ch in TO_ALPHA) next = TO_ALPHA[ch];
      if (next !== ch) {
        chars[col] = next;
        changes.push({ line: i + 1, col, from: ch, to: next });
      }
    }
    out.push(chars.join(""));
  });
  return { format, text: out.join("\n"), changes };
}
