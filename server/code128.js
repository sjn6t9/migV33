/* Code 128 barcode (the kind the KSA embassy reads on a visa file): the bars as widths, from a number or text.
   Digits only (an even count) use set C, anything else set B. */
const P = ("212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 " +
  "221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 " +
  "231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 " +
  "314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 " +
  "111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 " +
  "114131 311141 411131 211412 211214 211232").split(" ");
const STOP = "2331112";
export const CODE128 = P;
/** the symbol values (start, data, check) for a text */
export function code128Values(text) {
  const t = String(text || "");
  if (!t) throw new Error("Nothing to put in the barcode.");
  let vals;
  if (/^\d+$/.test(t) && t.length % 2 === 0) vals = [105, ...t.match(/\d\d/g).map(Number)];
  else { if (/[^\x20-\x7e]/.test(t)) throw new Error("The barcode takes letters, numbers and common signs only."); vals = [104, ...[...t].map(c => c.charCodeAt(0) - 32)]; }
  const check = vals.reduce((s, v, i) => s + v * (i || 1), 0) % 103;
  return [...vals, check];
}
/** the bars and spaces as widths in modules (bar, space, bar, …), quiet zones not included */
export function code128Widths(text) { return (code128Values(text).map(v => P[v]).join("") + STOP).split("").map(Number); }
/** an SVG of the barcode, width × height in the given units */
export function code128Svg(text, w, h) {
  const W = code128Widths(text), total = W.reduce((a, b) => a + b, 0); let x = 0, rects = "";
  W.forEach((m, i) => { if (i % 2 === 0) rects += `<rect x="${x}" y="0" width="${m}" height="1"/>`; x += m; });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${total} 1" preserveAspectRatio="none" shape-rendering="crispEdges">${rects}</svg>`;
}
