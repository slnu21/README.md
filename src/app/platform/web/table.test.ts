// 마크다운 표 만들기 — 순수 로직. 만든 표는 이 뷰어의 렌더러로 그려 칸 수까지 확인한다.
import { describe, expect, it } from "vitest";
import { createMarkdown } from "../../lib/markdown";
import {
  TABLE_LIMITS,
  clampCols,
  clampRows,
  displayWidth,
  emptyTable,
  escapeCell,
  parseDelimited,
  resizeTable,
  tableFromCells,
  toMarkdownTable,
} from "./table";

const md = createMarkdown();

describe("표시 폭", () => {
  it("영문 1칸 · 한글·한자·전각 2칸 · 결합 문자 0칸", () => {
    expect(displayWidth("abc")).toBe(3);
    expect(displayWidth("가나")).toBe(4);
    expect(displayWidth("漢字")).toBe(4);
    expect(displayWidth("ＡＢ")).toBe(4);
    expect(displayWidth("é")).toBe(1);
    expect(displayWidth("")).toBe(0);
  });
});

describe("칸 이스케이프", () => {
  it("| → \\| · 이미 이스케이프된 것은 그대로 · 줄바꿈 → <br> · 앞뒤 공백 정리", () => {
    expect(escapeCell("a|b")).toBe("a\\|b");
    expect(escapeCell("a\\|b")).toBe("a\\|b");
    expect(escapeCell("a\\\\|b")).toBe("a\\\\\\|b");
    expect(escapeCell(" x \r\ny\n\nz ")).toBe("x<br>y<br>z");
  });
});

describe("표 문자열", () => {
  it("정렬 줄 — 없음·왼쪽·가운데·오른쪽, 열 너비 맞춤", () => {
    const out = toMarkdownTable({ header: ["Name", "Qty", "Note", "Price"], rows: [["Apple", "3", "ok", "1.20"]], align: ["none", "left", "center", "right"] });
    expect(out).toBe(
      ["| Name  | Qty | Note | Price |", "| ----- | :-- | :--: | ----: |", "| Apple | 3   |  ok  |  1.20 |"].join("\n"),
    );
  });

  it("한글은 2칸으로 세어 맞춘다", () => {
    const out = toMarkdownTable({ header: ["이름", "x"], rows: [["가", "y"]], align: [] });
    expect(out.split("\n")).toEqual(["| 이름 | x   |", "| ---- | --- |", "| 가   | y   |"]);
  });

  it("pad 끄기 — 너비를 맞추지 않는다 · 모자란 칸은 빈칸", () => {
    expect(toMarkdownTable({ header: ["a", "b"], rows: [["1"]], align: ["right"] }, { pad: false })).toBe("| a | b |\n| --: | --- |\n| 1 |  |");
  });

  it("이 뷰어에서 그대로 표로 그려진다(칸 수·정렬·이스케이프된 | 는 한 칸 안)", () => {
    const out = toMarkdownTable({ header: ["A", "B", "C"], rows: [["x|y", "2", "**b**"], ["", "줄\n바꿈", "3"]], align: ["left", "center", "right"] });
    const html = md.render(out);
    expect(html.match(/<th[\s>]/g)).toHaveLength(3);
    expect(html.match(/<td[\s>]/g)).toHaveLength(6);
    expect(html).toContain(">x|y</td>");
    expect(html).toContain("<strong>b</strong>");
    expect(html).toContain("줄<br>바꿈");
    expect(html).toMatch(/<th style="text-align:center"/);
  });
});

describe("크기", () => {
  it("한도 안으로 자른다", () => {
    expect(clampCols(0)).toBe(TABLE_LIMITS.minCols);
    expect(clampCols(99)).toBe(TABLE_LIMITS.maxCols);
    expect(clampRows(Number.NaN)).toBe(TABLE_LIMITS.minRows);
    expect(clampRows(3.7)).toBe(3);
  });

  it("크기 바꾸기 — 있던 칸 보존, 늘면 빈칸, 줄면 버림", () => {
    const t = { header: ["a", "b"], rows: [["1", "2"], ["3", "4"]], align: ["left" as const, "right" as const] };
    const bigger = resizeTable(t, 3, 3);
    expect(bigger.header).toEqual(["a", "b", ""]);
    expect(bigger.rows).toEqual([["1", "2", ""], ["3", "4", ""], ["", "", ""]]);
    expect(bigger.align).toEqual(["left", "right", "none"]);
    const smaller = resizeTable(t, 1, 1);
    expect(smaller).toEqual({ header: ["a"], rows: [["1"]], align: ["left"] });
    expect(emptyTable(2, 3).rows).toEqual([["", "", ""], ["", "", ""]]);
  });
});

describe("붙여넣기 해석", () => {
  it("스프레드시트(탭) — 빈 줄·끝 줄바꿈 무시", () => {
    expect(parseDelimited("이름\t수량\r\n사과\t3\r\n\r\n배\t5\r\n")).toEqual([["이름", "수량"], ["사과", "3"], ["배", "5"]]);
  });

  it("CSV — 따옴표 안의 쉼표·줄바꿈·\"\" 를 지킨다", () => {
    expect(parseDelimited('a,b\n"x, y","say ""hi"""\n"multi\nline",z')).toEqual([["a", "b"], ["x, y", 'say "hi"'], ["multi\nline", "z"]]);
  });

  it("세미콜론 CSV(유럽식) · 빈 입력", () => {
    expect(parseDelimited("a;b;c\n1;2,5;3")).toEqual([["a", "b", "c"], ["1", "2,5", "3"]]);
    expect(parseDelimited("  \n ")).toEqual([]);
  });

  it("칸 → 표 모델(첫 줄 = 머리) · 열 수는 가장 긴 줄 · 한도 안", () => {
    const t = tableFromCells([["a", "b"], ["1", "2", "3"]])!;
    expect(t.header).toEqual(["a", "b", ""]);
    expect(t.rows).toEqual([["1", "2", "3"]]);
    expect(tableFromCells([["only"]])!.rows).toEqual([[""]]);
    expect(tableFromCells([])).toBeNull();
    expect(tableFromCells([Array.from({ length: 30 }, (_, i) => String(i))])!.header).toHaveLength(TABLE_LIMITS.maxCols);
  });
});
