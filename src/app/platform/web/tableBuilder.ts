// 마크다운 표 생성기 화면 — /<lang>/markdown-table/ 의 설명 본문에 빌드가 깔아 둔 자리(site/pages.ts tableBuilderHtml)에 붙는다.
// 계산은 전부 table.ts(순수·단위 테스트), 여기는 DOM 배선만. 웹 전용 훅(shell/WebEdition.tsx)이 그 페이지에서만 부른다.
// **모듈 최상위 부작용 금지**(데스크톱 번들에서 import 째 빠져야 한다).
import {
  clampCols,
  clampRows,
  parseDelimited,
  resizeTable,
  sampleTableModel,
  tableFromCells,
  toMarkdownTable,
  type Align,
  type TableModel,
} from "./table";

interface BuilderText {
  align: string;
  alignNames: Record<Align, string>;
  headerRow: string;
  copied: string;
  cols: string;
  rows: string;
}

const ALIGNS: readonly Align[] = ["none", "left", "center", "right"];

/** 생성기를 붙이고 떼는 함수를 돌려준다. 자리가 없으면 아무것도 안 한다. `open` = 결과를 앱 편집기에 새 문서로. */
export function attachTableBuilder(doc: Document, lang: "en" | "ko", open: (markdown: string) => void): () => void {
  const root = doc.getElementById("table-builder");
  const grid = doc.getElementById("mdt-grid");
  const colsIn = doc.getElementById("mdt-cols") as HTMLInputElement | null;
  const rowsIn = doc.getElementById("mdt-rows") as HTMLInputElement | null;
  const out = doc.getElementById("mdt-out") as HTMLTextAreaElement | null;
  const paste = doc.getElementById("mdt-paste") as HTMLTextAreaElement | null;
  const status = doc.getElementById("mdt-status");
  if (!root || !grid || !colsIn || !rowsIn || !out || !paste || !status) return () => {};
  let text: BuilderText;
  try {
    text = JSON.parse(root.dataset.i18n ?? "");
  } catch {
    return () => {};
  }

  let model: TableModel = sampleTableModel(lang);
  const off: (() => void)[] = [];
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
    el.addEventListener(type, fn as EventListener);
    off.push(() => el.removeEventListener(type, fn as EventListener));
  };

  const update = () => {
    out.value = toMarkdownTable(model);
    status.textContent = "";
  };

  // 칸 = <table> 안의 input. 입력 이벤트는 grid 하나가 받는다(칸을 다시 그려도 리스너가 남지 않게).
  const render = () => {
    const cols = model.header.length;
    const t = doc.createElement("table");
    t.className = "mdt-table";
    const head = t.createTHead();
    const alignRow = head.insertRow();
    for (let c = 0; c < cols; c++) {
      const th = doc.createElement("th");
      const sel = doc.createElement("select");
      sel.dataset.align = String(c);
      sel.setAttribute("aria-label", `${text.align} ${c + 1}`);
      for (const a of ALIGNS) {
        const o = doc.createElement("option");
        o.value = a;
        o.textContent = text.alignNames[a];
        o.selected = model.align[c] === a;
        sel.append(o);
      }
      th.append(sel);
      alignRow.append(th);
    }
    const headerRow = head.insertRow();
    headerRow.className = "mdt-head";
    for (let c = 0; c < cols; c++) headerRow.insertCell().append(cellInput(-1, c, model.header[c], `${text.headerRow} ${c + 1}`));
    const body = t.createTBody();
    model.rows.forEach((row, r) => {
      const tr = body.insertRow();
      for (let c = 0; c < cols; c++) tr.insertCell().append(cellInput(r, c, row[c], `${text.rows} ${r + 1}, ${text.cols} ${c + 1}`));
    });
    grid.replaceChildren(t);
    colsIn.value = String(cols);
    rowsIn.value = String(model.rows.length);
    update();
  };

  const cellInput = (r: number, c: number, value: string, label: string) => {
    const i = doc.createElement("input");
    i.type = "text";
    i.value = value;
    i.dataset.r = String(r);
    i.dataset.c = String(c);
    i.setAttribute("aria-label", label);
    return i;
  };

  on(grid, "input", (e) => {
    const el = e.target as HTMLInputElement;
    if (el.dataset.r === undefined) return;
    const r = Number(el.dataset.r);
    const c = Number(el.dataset.c);
    if (r < 0) model.header[c] = el.value;
    else model.rows[r][c] = el.value;
    update();
  });
  on(grid, "change", (e) => {
    const el = e.target as HTMLSelectElement;
    if (el.dataset.align === undefined) return;
    model.align[Number(el.dataset.align)] = el.value as Align;
    update();
  });
  const resize = () => {
    model = resizeTable(model, clampRows(Number(rowsIn.value)), clampCols(Number(colsIn.value)));
    render();
  };
  on(colsIn, "change", resize);
  on(rowsIn, "change", resize);

  const importBtn = doc.getElementById("mdt-import");
  if (importBtn)
    on(importBtn, "click", () => {
      const next = tableFromCells(parseDelimited(paste.value), model.align);
      if (!next) return;
      model = next;
      render();
    });

  const copyBtn = doc.getElementById("mdt-copy");
  if (copyBtn)
    on(copyBtn, "click", () => {
      const done = () => (status.textContent = text.copied);
      // 클립보드 권한이 없으면 글을 선택해 둔다 — 사용자가 Ctrl+C.
      const fallback = () => {
        out.focus();
        out.select();
      };
      const clip = (globalThis.navigator as Navigator | undefined)?.clipboard;
      if (clip?.writeText) clip.writeText(out.value).then(done, fallback);
      else fallback();
    });

  const openBtn = doc.getElementById("mdt-open");
  if (openBtn) on(openBtn, "click", () => open(out.value + "\n"));

  render();
  return () => {
    for (const f of off) f();
  };
}
