import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Diagram, DIAGRAM_KINDS } from "./Diagram";

/*
 * 회귀 방지: Box에 좌표를 문자열로 넘겨 "8" + 65 가 "865"로 이어붙었고,
 * 박스 이름이 전부 그림 밖에 그려져 8개 페이지에서 빈 상자만 보였다.
 */
describe("본문 도해", () => {
  it.each(DIAGRAM_KINDS)("%s — 모든 글자가 그림 안에 있다", (kind) => {
    const { container } = render(<Diagram kind={kind} />);
    const [, , width, height] = container
      .querySelector("svg")
      .getAttribute("viewBox")
      .split(" ")
      .map(Number);

    for (const text of container.querySelectorAll("text")) {
      const x = Number(text.getAttribute("x"));
      const y = Number(text.getAttribute("y"));
      expect(x >= 0 && x <= width, `"${text.textContent}" x=${x}`).toBe(true);
      expect(y >= 0 && y <= height, `"${text.textContent}" y=${y}`).toBe(true);
    }
  });
});
