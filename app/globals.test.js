import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");

function token(name) {
  const m = css.match(new RegExp(`--${name}:rgba\\((\\d+),(\\d+),(\\d+),([\\d.]+)\\)`));
  return { rgb: m.slice(1, 4).map(Number), alpha: Number(m[4]) };
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast({ rgb, alpha }, bg) {
  const mixed = rgb.map((v, i) => v * alpha + bg[i] * (1 - alpha));
  return (luminance(bg) + 0.05) / (luminance(mixed) + 0.05);
}

/*
 * 회귀 방지: label-assist가 투명도 .28이라 대비가 1.67:1이었고, 작성자·날짜와
 * 도해 설명이 거의 보이지 않았다. WCAG AA 본문 기준은 4.5:1이다.
 */
describe("글자 색 대비", () => {
  const backgrounds = { 흰색: [255, 255, 255], "bg-alt": [247, 247, 248] };

  for (const name of ["label-neutral", "label-alt", "label-assist"]) {
    it.each(Object.entries(backgrounds))(`${name} — %s 배경에서 4.5:1 이상`, (_, bg) => {
      expect(contrast(token(name), bg)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
