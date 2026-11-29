// 마크다운 표 만들기 — 순수 로직(DOM 없음 · 모듈 최상위 부작용 없음). 화면은 platform/web/tableBuilder.ts.
//
//   · 칸 → GFM 표 문자열(정렬 줄 포함). 칸 안의 `|` 는 `\|`, 줄바꿈은 `<br>` — 그래야 표가 깨지지 않는다.
//   · 열 너비는 고정폭 글꼴의 **표시 폭**으로 맞춘다(한글·한자·전각은 2칸) — 원문이 편집기에서도 줄이 맞게.
//   · 스프레드시트에서 복사한 내용(탭 구분) · CSV(쉼표, 따옴표 규칙) 를 칸으로.

export type Align = "none" | "left" | "center" | "right";

export const TABLE_LIMITS = { minCols: 1, maxCols: 12, minRows: 1, maxRows: 50 } as const;

export interface TableModel {
  /** 머리 줄. 길이 = 열 수. */
  header: string[];
  /** 본문 줄들. 각 줄 길이 = 열 수. */
  rows: string[][];
  /** 열마다 정렬. 길이 = 열 수. */
  align: Align[];
}

const clampInt = (n: number, lo: number, hi: number): number => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.trunc(n))) : lo);

export function clampCols(n: number): number {
  return clampInt(n, TABLE_LIMITS.minCols, TABLE_LIMITS.maxCols);
}

export function clampRows(n: number): number {
  return clampInt(n, TABLE_LIMITS.minRows, TABLE_LIMITS.maxRows);
}

/** 고정폭 글꼴에서 2칸을 차지하는 글자(동아시아 넓은 글자의 흔한 범위). */
function isWide(cp: number): boolean {
  return (
    (cp >= 0x1100 && cp <= 0x115f) || // 한글 자모(초성)
    (cp >= 0x2e80 && cp <= 0x303e) || // CJK 부수·기호
    (cp >= 0x3041 && cp <= 0x33ff) || // 가나·호환 자모·CJK 기호
    (cp >= 0x3400 && cp <= 0x4dbf) || // 한자 확장 A
    (cp >= 0x4e00 && cp <= 0x9fff) || // 한자
    (cp >= 0xa960 && cp <= 0xa97f) || // 한글 자모 확장 A
    (cp >= 0xac00 && cp <= 0xd7a3) || // 한글 음절
    (cp >= 0xf900 && cp <= 0xfaff) || // 한자 호환
    (cp >= 0xfe30 && cp <= 0xfe4f) || // CJK 호환 꼴
    (cp >= 0xff00 && cp <= 0xff60) || // 전각 꼴
    (cp >= 0xffe0 && cp <= 0xffe6) ||
    (cp >= 0x1f300 && cp <= 0x1faff) || // 그림 문자
    (cp >= 0x20000 && cp <= 0x3fffd) // 한자 확장 B~
  );
}

/** 고정폭 표시 폭 — 결합 문자(U+0300~036F·한글 중성/종성 자모 U+1160~11FF)는 0. */
export function displayWidth(s: string): number {
  let w = 0;
  for (const ch of s) {
    const cp = ch.codePointAt(0)!;
    if ((cp >= 0x300 && cp <= 0x36f) || (cp >= 0x1160 && cp <= 0x11ff) || cp === 0x200d || (cp >= 0xfe00 && cp <= 0xfe0f)) continue;
    w += isWide(cp) ? 2 : 1;
  }
  return w;
}

/** 칸 하나를 표 안에 안전한 한 줄로 — 앞뒤 공백 정리, `|` → `\|`(이미 `\|` 면 그대로), 줄바꿈 → `<br>`. */
export function escapeCell(s: string): string {
  return s
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "")
    .join("<br>")
    .replace(/(\\*)\|/g, (m, bs: string) => (bs.length % 2 === 1 ? m : `${bs}\\|`));
}

const padTo = (s: string, width: number, align: Align): string => {
  const gap = Math.max(0, width - displayWidth(s));
  if (align === "right") return " ".repeat(gap) + s;
  if (align === "center") {
    const l = Math.floor(gap / 2);
    return " ".repeat(l) + s + " ".repeat(gap - l);
  }
  return s + " ".repeat(gap);
};

const rule = (width: number, align: Align): string => {
  const w = Math.max(3, width);
  if (align === "left") return `:${"-".repeat(w - 1)}`;
  if (align === "right") return `${"-".repeat(w - 1)}:`;
  if (align === "center") return `:${"-".repeat(w - 2)}:`;
  return "-".repeat(w);
};

/** 표 모델 → GFM 마크다운. `pad` 를 끄면 열 너비를 맞추지 않는다(짧은 원문). */
export function toMarkdownTable(model: TableModel, opts: { pad?: boolean } = {}): string {
  const pad = opts.pad ?? true;
  const cols = Math.max(1, model.header.length, ...model.rows.map((r) => r.length));
  const cell = (row: string[], c: number) => escapeCell(row[c] ?? "");
  const header = Array.from({ length: cols }, (_, c) => cell(model.header, c));
  const body = model.rows.map((r) => Array.from({ length: cols }, (_, c) => cell(r, c)));
  const align = Array.from({ length: cols }, (_, c) => model.align[c] ?? "none");
  const widths = Array.from({ length: cols }, (_, c) =>
    pad ? Math.max(3, displayWidth(header[c]), ...body.map((r) => displayWidth(r[c]))) : 3,
  );
  const line = (cells: string[]) => `| ${cells.map((s, c) => (pad ? padTo(s, widths[c], align[c]) : s)).join(" | ")} |`;
  return [line(header), `| ${widths.map((w, c) => rule(w, align[c])).join(" | ")} |`, ...body.map(line)].join("\n");
}

/** 크기를 바꾼 새 모델 — 있던 칸은 지키고, 늘어난 칸은 비우고, 줄어든 칸은 버린다. */
export function resizeTable(model: TableModel, rows: number, cols: number): TableModel {
  const r = clampRows(rows);
  const c = clampCols(cols);
  const fit = (row: string[] | undefined) => Array.from({ length: c }, (_, i) => row?.[i] ?? "");
  return {
    header: fit(model.header),
    rows: Array.from({ length: r }, (_, i) => fit(model.rows[i])),
    align: Array.from({ length: c }, (_, i) => model.align[i] ?? "none"),
  };
}

export function emptyTable(rows: number, cols: number): TableModel {
  return resizeTable({ header: [], rows: [], align: [] }, rows, cols);
}

/** CSV 한 덩어리 → 줄·칸(RFC 4180: 큰따옴표로 감싼 칸 안의 쉼표·줄바꿈·"" 를 지킨다). */
function parseCsv(text: string, sep: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cur += '"';
          i++;
        } else quoted = false;
      } else cur += ch;
    } else if (ch === '"' && cur === "") quoted = true;
    else if (ch === sep) {
      row.push(cur);
      cur = "";
    } else if (ch === "\n") {
      row.push(cur);
      out.push(row);
      row = [];
      cur = "";
    } else cur += ch;
  }
  row.push(cur);
  out.push(row);
  return out;
}

/** 스프레드시트 복사(탭) 또는 CSV(쉼표·세미콜론) → 칸. 첫 줄에 탭이 있으면 탭, 없으면 쉼표/세미콜론 중 많은 쪽. 빈 줄은 버린다. */
export function parseDelimited(text: string): string[][] {
  const src = text.replace(/\r\n?/g, "\n").replace(/^﻿/, "").replace(/\n+$/, "");
  if (!src.trim()) return [];
  const first = src.split("\n", 1)[0];
  const count = (ch: string) => first.split(ch).length - 1;
  const sep = count("\t") > 0 ? "\t" : count(";") > count(",") ? ";" : ",";
  return parseCsv(src, sep).filter((r) => r.some((c) => c.trim() !== ""));
}

/** 붙여 넣은 칸들 → 표 모델(첫 줄 = 머리). 크기는 한도 안으로 자른다. */
export function tableFromCells(cells: string[][], align: Align[] = []): TableModel | null {
  if (!cells.length) return null;
  const cols = clampCols(Math.max(...cells.map((r) => r.length)));
  const [header, ...rows] = cells;
  return resizeTable({ header, rows: rows.length ? rows : [[]], align }, Math.max(1, rows.length), cols);
}

/** 생성기의 첫 표(페이지 언어별) — 빌드가 정적 출력에, 화면이 첫 칸에 같은 것을 쓴다. */
export function sampleTableModel(lang: "en" | "ko"): TableModel {
  return lang === "ko"
    ? { header: ["품목", "수량", "가격"], rows: [["사과", "3", "1,200"], ["배", "12", "14,400"]], align: ["left", "center", "right"] }
    : { header: ["Item", "Qty", "Price"], rows: [["Apples", "3", "1.20"], ["Pears", "12", "14.40"]], align: ["left", "center", "right"] };
}
