// 마크다운 문법 정리표 — 한 원본에서 정리표 페이지(빌드)와 그 페이지의 견본 문서(런타임 samples.ts)가 같이 나온다.
// **이 뷰어가 실제로 그리는 것만** 싣는다 — cheatsheet.test.ts 가 항목마다 lib/markdown.ts 렌더러로 그려 기대한 태그가 나오는지 본다.
// 순수 데이터 + 문자열 함수(부작용 없음).
import type { Lang } from "./routes";

export type CheatGroup = "basic" | "gfm" | "extra";

export interface CheatItem {
  /** 테스트가 기대 결과를 찾는 키. */
  id: string;
  group: CheatGroup;
  name: string;
  /** 쓰는 법(원문). */
  md: string;
  /** 짧은 설명. */
  note: string;
}

export const CHEAT_GROUPS: Record<Lang, Record<CheatGroup, string>> = {
  en: { basic: "Basics (CommonMark)", gfm: "GitHub Flavored Markdown (GFM)", extra: "Extras this viewer renders" },
  ko: { basic: "기본 문법(CommonMark)", gfm: "GitHub 확장(GFM)", extra: "이 뷰어가 더 그리는 것" },
};

const FENCE = "```";

export const CHEAT_SHEET: Record<Lang, CheatItem[]> = {
  en: [
    { id: "heading", group: "basic", name: "Headings", md: "# Title\n## Section\n### Subsection", note: "One to six # signs, then a space." },
    { id: "emphasis", group: "basic", name: "Bold and italic", md: "**bold** *italic* ***both***", note: "Underscores work too: __bold__ _italic_." },
    { id: "code-inline", group: "basic", name: "Inline code", md: "Run `npm install` first.", note: "Wrap in backticks." },
    { id: "link", group: "basic", name: "Link", md: "[Ondol Works](https://ondolworks.com)", note: "Bare URLs become links too." },
    { id: "image", group: "basic", name: "Image", md: "![alt text](image.png)", note: "Like a link, with ! in front." },
    { id: "quote", group: "basic", name: "Blockquote", md: "> Quoted text\n> continues here", note: "Nest with >>." },
    { id: "ul", group: "basic", name: "Bulleted list", md: "- Apples\n- Pears\n  - nested item", note: "-, * or +. Indent two spaces to nest." },
    { id: "ol", group: "basic", name: "Numbered list", md: "1. First\n2. Second\n3. Third", note: "The first number sets the start." },
    { id: "fence", group: "basic", name: "Code block", md: `${FENCE}js\nconsole.log("hi");\n${FENCE}`, note: "Three backticks; add a language for highlighting." },
    { id: "hr", group: "basic", name: "Horizontal rule", md: "Above\n\n---\n\nBelow", note: "Three or more -, * or _ on a line of their own, with a blank line above (right under text, --- makes a heading instead)." },
    { id: "break", group: "basic", name: "Line break", md: "first line\\\nsecond line", note: "End a line with \\ (or two spaces). A blank line starts a new paragraph." },
    { id: "escape", group: "basic", name: "Escaping", md: "\\*not italic\\*", note: "A backslash shows the symbol itself." },
    { id: "table", group: "gfm", name: "Table", md: "| Left | Center | Right |\n|:-----|:------:|------:|\n| a    |   b    |     c |", note: "Colons in the second line set alignment." },
    { id: "task", group: "gfm", name: "Task list", md: "- [x] Done\n- [ ] To do", note: "Checkboxes are shown, not clickable." },
    { id: "strike", group: "gfm", name: "Strikethrough", md: "~~no longer true~~", note: "Two tildes on each side." },
    { id: "autolink", group: "gfm", name: "Autolink", md: "https://md.ondolworks.com", note: "Web addresses link themselves." },
    { id: "footnote", group: "gfm", name: "Footnote", md: "A claim.[^1]\n\n[^1]: The source.", note: "Notes are collected at the bottom." },
    { id: "math", group: "extra", name: "Math", md: "Inline $E = mc^2$ and\n\n$$\n\\sum_{i=1}^n i = \\frac{n(n+1)}{2}\n$$", note: "KaTeX: $…$ inline, $$…$$ display." },
    { id: "mermaid", group: "extra", name: "Mermaid diagram", md: `${FENCE}mermaid\nflowchart LR\n  A --> B --> C\n${FENCE}`, note: "Flowchart, sequence, class, state, ER, Gantt, pie…" },
    { id: "mark", group: "extra", name: "Highlight", md: "==highlighted==", note: "Two equals signs on each side." },
    { id: "subsup", group: "extra", name: "Subscript, superscript", md: "H~2~O and x^2^", note: "One tilde / one caret on each side." },
    { id: "ins", group: "extra", name: "Inserted text", md: "++added++", note: "Rendered as underlined (<ins>)." },
    { id: "deflist", group: "extra", name: "Definition list", md: "Term\n: Its definition", note: "Definition lines start with a colon." },
    { id: "abbr", group: "extra", name: "Abbreviation", md: "HTML is everywhere.\n\n*[HTML]: HyperText Markup Language", note: "Hover the word to see the full form." },
    { id: "callout", group: "extra", name: "Callout box", md: "::: note\nWorth knowing.\n:::", note: "note, tip or warning." },
    { id: "frontmatter", group: "extra", name: "Front matter", md: "---\ntitle: Notes\n---", note: "YAML at the very top is read, not shown." },
  ],
  ko: [
    { id: "heading", group: "basic", name: "제목(헤딩)", md: "# 제목\n## 절\n### 소절", note: "# 를 1~6개, 그리고 한 칸 띄웁니다." },
    { id: "emphasis", group: "basic", name: "굵게·기울임", md: "**굵게** *기울임* ***둘 다***", note: "밑줄도 됩니다: __굵게__ _기울임_." },
    { id: "code-inline", group: "basic", name: "인라인 코드", md: "먼저 `npm install` 을 실행", note: "백틱(`)으로 감쌉니다." },
    { id: "link", group: "basic", name: "링크", md: "[온돌웍스](https://ondolworks.com)", note: "주소만 적어도 링크가 됩니다." },
    { id: "image", group: "basic", name: "이미지", md: "![대체 글](image.png)", note: "링크 앞에 ! 를 붙입니다." },
    { id: "quote", group: "basic", name: "인용", md: "> 인용한 글\n> 이어지는 줄", note: ">> 로 겹칩니다." },
    { id: "ul", group: "basic", name: "글머리 목록", md: "- 사과\n- 배\n  - 하위 항목", note: "-, *, + 중 하나. 두 칸 들여 쓰면 하위 목록." },
    { id: "ol", group: "basic", name: "번호 목록", md: "1. 첫째\n2. 둘째\n3. 셋째", note: "첫 번호가 시작 번호가 됩니다." },
    { id: "fence", group: "basic", name: "코드 블록", md: `${FENCE}js\nconsole.log("안녕");\n${FENCE}`, note: "백틱 세 개. 언어 이름을 적으면 문법 강조." },
    { id: "hr", group: "basic", name: "가로줄", md: "위 문단\n\n---\n\n아래 문단", note: "-, *, _ 를 세 개 이상 한 줄에, 위에 빈 줄을 두고(글 바로 아래의 --- 는 제목이 됩니다)." },
    { id: "break", group: "basic", name: "줄바꿈", md: "첫 줄\\\n둘째 줄", note: "줄 끝에 \\ (또는 공백 두 칸). 빈 줄은 새 문단." },
    { id: "escape", group: "basic", name: "기호 그대로 쓰기", md: "\\*기울임 아님\\*", note: "역슬래시를 앞에 붙이면 기호가 그대로 보입니다." },
    { id: "table", group: "gfm", name: "표", md: "| 왼쪽 | 가운데 | 오른쪽 |\n|:-----|:------:|-------:|\n| 가   |   나   |     다 |", note: "둘째 줄의 콜론(:)이 정렬을 정합니다." },
    { id: "task", group: "gfm", name: "체크리스트", md: "- [x] 끝난 일\n- [ ] 할 일", note: "체크박스는 표시만 됩니다(클릭 안 됨)." },
    { id: "strike", group: "gfm", name: "취소선", md: "~~이제 아님~~", note: "물결표 두 개씩 양쪽에." },
    { id: "autolink", group: "gfm", name: "자동 링크", md: "https://md.ondolworks.com", note: "웹 주소는 저절로 링크가 됩니다." },
    { id: "footnote", group: "gfm", name: "각주", md: "주장 한 줄.[^1]\n\n[^1]: 출처.", note: "각주는 문서 아래에 모입니다." },
    { id: "math", group: "extra", name: "수식", md: "인라인 $E = mc^2$ 과\n\n$$\n\\sum_{i=1}^n i = \\frac{n(n+1)}{2}\n$$", note: "KaTeX — $…$ 는 문장 안, $$…$$ 는 블록." },
    { id: "mermaid", group: "extra", name: "Mermaid 다이어그램", md: `${FENCE}mermaid\nflowchart LR\n  A --> B --> C\n${FENCE}`, note: "순서도·시퀀스·클래스·상태·ER·간트·파이 등." },
    { id: "mark", group: "extra", name: "형광펜", md: "==강조==", note: "등호 두 개씩 양쪽에." },
    { id: "subsup", group: "extra", name: "아래·위 첨자", md: "H~2~O 와 x^2^", note: "물결표 하나 / 캐럿 하나씩 양쪽에." },
    { id: "ins", group: "extra", name: "삽입(밑줄)", md: "++추가한 글++", note: "밑줄로 표시됩니다(<ins>)." },
    { id: "deflist", group: "extra", name: "정의 목록", md: "용어\n: 그 뜻", note: "뜻 줄은 콜론으로 시작합니다." },
    { id: "abbr", group: "extra", name: "약어", md: "HTML 은 어디에나 있다.\n\n*[HTML]: HyperText Markup Language", note: "낱말에 마우스를 올리면 풀이가 보입니다." },
    { id: "callout", group: "extra", name: "콜아웃 상자", md: "::: note\n알아 두면 좋은 점.\n:::", note: "note, tip, warning." },
    { id: "frontmatter", group: "extra", name: "front matter", md: "---\ntitle: 메모\n---", note: "맨 위의 YAML 은 읽기만 하고 보이지 않습니다." },
  ],
};

/** 정리표 견본 문서 — 같은 항목을 한 문서로 이어 붙여 미리보기에서 그려진 모양을 바로 보게 한다. */
export function cheatSheetMarkdown(lang: Lang): string {
  const title = lang === "ko" ? "마크다운 문법 정리표" : "Markdown cheat sheet";
  const lead =
    lang === "ko"
      ? "왼쪽 원문을 고치면 오른쪽 미리보기가 바로 바뀝니다. 항목마다 원문과 결과를 나란히 보세요."
      : "Edit the source on the left and the preview on the right follows. Each item shows the source and its result.";
  const parts = [`# ${title}`, "", lead, ""];
  for (const g of ["basic", "gfm", "extra"] as const) {
    parts.push(`## ${CHEAT_GROUPS[lang][g]}`, "");
    for (const it of CHEAT_SHEET[lang].filter((x) => x.group === g)) {
      // front matter 는 문서 맨 위에서만 front matter 다 — 견본에서는 코드로만 보여 준다.
      if (it.id === "frontmatter") {
        parts.push(`### ${it.name}`, "", `${FENCE}yaml\n${it.md}\n${FENCE}`, "", it.note, "");
        continue;
      }
      // 각주·약어 정의 줄은 문서 어디에 있어도 되지만, 머리가 있는 표·목록 바로 뒤에 붙지 않게 빈 줄로 띄운다.
      parts.push(`### ${it.name}`, "", it.md, "", `> ${escapeQuote(it.note)}`, "");
    }
  }
  return parts.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

/** 설명 줄을 인용으로 낼 때 마크다운으로 읽히면 안 되는 글자(백틱·별표·밑줄·꺾쇠·달러·물결·등호 짝)를 그대로 보이게. */
function escapeQuote(s: string): string {
  return s.replace(/([\\`*_<>$~=^[\]+])/g, "\\$1");
}
