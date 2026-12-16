import styles from "./LedSign.module.css";

const ROWS = 9;
const LEAD = 4;
const TRAIL = 14;

const GLYPHS: Record<string, string[]> = {
  " ": "00 00 00 00 00 00 00".split(" "),
  ":": "00 11 11 00 11 11 00".split(" "),
  N: "10001 11001 10101 10011 10001 10001 10001".split(" "),
  U: "10001 10001 10001 10001 10001 10001 01110".split(" "),
  a: "00000 00000 01110 00001 01111 10001 01111".split(" "),
  ä: "01010 00000 01110 00001 01111 10001 01111".split(" "),
  b: "10000 10000 10110 11001 10001 10001 11110".split(" "),
  d: "00001 00001 01101 10011 10001 10001 01111".split(" "),
  e: "00000 00000 01110 10001 11111 10000 01110".split(" "),
  i: "010 000 110 010 010 010 111".split(" "),
  n: "00000 00000 10110 11001 10001 10001 10001".split(" "),
  o: "00000 00000 01110 10001 10001 10001 01110".split(" "),
  s: "00000 00000 01111 10000 01110 00001 11110".split(" "),
  t: "01000 01000 11100 01000 01000 01001 00110".split(" "),
  u: "00000 00000 10001 10001 10001 10011 01101".split(" "),
};

function render(text: string) {
  let x = LEAD;
  let d = "";
  for (const char of text) {
    const glyph = GLYPHS[char] ?? GLYPHS[" "];
    glyph.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === "1") d += `M${x + i + 0.5} ${y + 1.5}h0`;
      }
    });
    x += glyph[0].length + 1;
  }
  const cols = x + TRAIL;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols} ${ROWS}" fill="none" stroke="#00f249" stroke-linecap="round"><path id="a" d="${d}" stroke-width=".7"/><use href="#a" stroke-width="1" opacity=".3"/></svg>`;
  return {
    cols,
    image: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
  };
}

export default function LedSign(props: { text: string }) {
  const message = () => render(props.text);
  return (
    <div
      class={styles.sign}
      role="img"
      aria-label={props.text}
      style={{ "--cols": `${message().cols}`, "--message": message().image }}
    />
  );
}
