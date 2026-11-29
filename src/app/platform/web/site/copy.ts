// 웹 에디션 정적 페이지 문구(ko/en) — 빌드 때만 쓴다(vite.config.ts 의 페이지 생성기). 앱 번들에는 안 들어간다.
// 페이지마다 다른 것: title · h1 · description · 첫 단락(lead). 나머지 설명 절은 공통이다.
// 설명은 앱 아래에 **보이는 본문**으로 나간다(첫 화면 = 앱, 스크롤하면 설명 — 사용자 결정 2026-11-15).
import type { Lang, RouteId } from "./routes";

export interface RouteCopy {
  title: string;
  h1: string;
  description: string;
  /** 이 페이지 고유의 소개 — 첫 단락이 곧 도움말 첫 단락. */
  lead: string[];
  /** 다른 페이지에서 이 페이지를 가리키는 링크 이름. */
  nav: string;
}

export interface SyntaxItem {
  name: string;
  desc: string;
  code: string;
}

export interface GuideStep {
  name: string;
  text: string;
}

/** 검색어 페이지(md 열기·정리표·표 만들기)에만 있는 본문. */
export interface GuideCopy {
  /** md 파일 열기 — 방법들(HowTo 단계와 같은 원본). */
  openTitle: string;
  openSteps: GuideStep[];
  openOtherTitle: string;
  openOther: string[];
  openStoreCta: string;
  /** 문법 정리표. */
  cheatTitle: string;
  cheatLead: string;
  cheatColSyntax: string;
  cheatColNote: string;
  /** 표 만들기 — 생성기 문구. */
  tableBuilderTitle: string;
  tableBuilderLead: string;
  tableCols: string;
  tableRows: string;
  tableAlign: string;
  tableAlignNames: { none: string; left: string; center: string; right: string };
  tableHeaderRow: string;
  tablePaste: string;
  tablePasteHint: string;
  tableImport: string;
  tableOutput: string;
  tableCopy: string;
  tableCopied: string;
  tableOpen: string;
  tableNoScript: string;
  /** 표 만들기 — 손으로 쓰는 법(HowTo 단계와 같은 원본). */
  tableHowTitle: string;
  tableSteps: GuideStep[];
  tableTipsTitle: string;
  tableTips: string[];
}

export interface LangCopy {
  langName: string;
  ogLocale: string;
  hint: string;
  routes: Record<RouteId, RouteCopy>;
  howTitle: string;
  how: string[];
  syntaxTitle: string;
  syntaxLead: string;
  syntax: SyntaxItem[];
  shareTitle: string;
  share: string[];
  privacyTitle: string;
  privacy: string[];
  desktopTitle: string;
  desktop: string[];
  desktopCta: string;
  guide: GuideCopy;
  pagesTitle: string;
  langTitle: string;
  footer: string;
  rootTitle: string;
  rootLead: string;
  notFoundTitle: string;
  notFoundLead: string;
}

export const SITE_NAME = "README.md";
export const BRAND_NAME = "Ondol Works";
export const BRAND_URL = "https://ondolworks.com";
export const AUTHOR = "slnu21 (SlnU)";

const MERMAID_CODE = "```mermaid\nflowchart LR\n  A[Write] --> B[Preview] --> C[Share]\n```";

export const COPY: Record<Lang, LangCopy> = {
  en: {
    langName: "English",
    ogLocale: "en_US",
    hint: "About this tool ↓",
    routes: {
      app: {
        title: "Markdown Editor & Viewer Online — Free, No Upload | README.md",
        h1: "Markdown editor and viewer in your browser",
        description:
          "Open, read and edit Markdown files right in your browser — live preview with Mermaid diagrams, math and code highlighting. Nothing is uploaded, and it works offline.",
        lead: [
          "Drop a .md file onto the page or press Open file. The editor sits on the left and the rendered preview on the right, scrolling together. In Chrome and Edge, Ctrl+S writes back to the same file; other browsers download a copy.",
          "It is the free web edition of README.md, a Markdown reader for Windows: one file at a time, nothing to install, no account.",
        ],
        nav: "Markdown editor",
      },
      "markdown-viewer": {
        title: "Markdown Viewer Online — Open .md Files Instantly | README.md",
        h1: "Open and read .md files online",
        description:
          "A clean reading view for Markdown: open a .md file or a link and read it with a table of contents, diagrams and math. Free, no sign-up, files stay on your device.",
        lead: [
          "This page opens in reading mode — the editor steps aside so the document gets the full width, with its headings listed in the sidebar. Drag a file in, press Open file, or add ?url= followed by a link to a raw Markdown file.",
          "Need to fix a typo? Turn reading mode off from the toolbar and the editor comes back next to the preview; nothing reloads.",
        ],
        nav: "Markdown viewer",
      },
      "mermaid-preview": {
        title: "Mermaid Live Preview — Diagrams Inside Markdown | README.md",
        h1: "Preview Mermaid diagrams as you type",
        description:
          "Write Mermaid flowcharts, sequence and class diagrams inside Markdown and watch them render next to your text. Runs in your browser, no account, works offline.",
        lead: [
          "A sample with a flowchart and a sequence diagram is open in the editor. Change a ```mermaid block and the diagram on the right redraws a moment after you stop typing — errors show up in place instead of blanking the page.",
          "Diagrams sit in the same document as your prose, so you can export the whole page to HTML or PDF, or share it as a link.",
        ],
        nav: "Mermaid preview",
      },
      "readme-preview": {
        title: "README Preview — Check README.md Before You Push | README.md",
        h1: "Preview a README.md before you push",
        description:
          "See how your README.md renders — headings, tables, task lists, code and Mermaid — or open one straight from a GitHub link. Free and private: nothing is uploaded.",
        lead: [
          "Paste your README into the editor, drop the file, or open it from a link: a github.com/…/blob/… address is turned into its raw form automatically, and relative images load from the same repository.",
          "Tables, task lists, footnotes, code blocks and diagrams render the way readers will see them, so you can fix the layout before the commit.",
        ],
        nav: "README preview",
      },
      "open-md-file": {
        title: "How to Open .md Files on Windows — Free, No Install | README.md",
        h1: "How to open .md files on Windows",
        description:
          "An .md file is a Markdown text file. Open it right on this page — drag it in or press Open file — or set a Windows app to open .md files with a double-click.",
        lead: [
          "An .md file is plain text written in Markdown: # for headings, ** for bold, | for tables. Any text editor opens it, but you only see the symbols. To read it formatted, open it in a Markdown viewer — there is one at the top of this page.",
          "Drag the .md file from File Explorer onto this page, or press Open file. Nothing is uploaded; your browser reads the file. Below are the other ways, including making .md files open with a double-click.",
        ],
        nav: "Open .md files on Windows",
      },
      "markdown-cheat-sheet": {
        title: "Markdown Cheat Sheet — Syntax Quick Reference | README.md",
        h1: "Markdown cheat sheet",
        description:
          "Every Markdown syntax on one page: headings, lists, links, code, tables, task lists, footnotes, math and Mermaid — with a live preview to try each one.",
        lead: [
          "The editor above holds every item from the table below as one document, rendered next to it. Change any line and watch the result — it is the quickest way to check how a piece of syntax behaves.",
          "The table lists only what this viewer actually renders: CommonMark, GitHub's extensions (tables, task lists, strikethrough, autolinks, footnotes) and a few extras such as math and diagrams.",
        ],
        nav: "Markdown cheat sheet",
      },
      "markdown-table": {
        title: "Markdown Table Generator — Make Tables Online | README.md",
        h1: "Make a Markdown table",
        description:
          "Build a Markdown table without counting pipes: choose rows and columns, type or paste from a spreadsheet, set alignment, then copy the result. Free, in your browser.",
        lead: [
          "Use the table generator below: set the number of columns and rows, fill in the cells (or paste cells copied from Excel or Google Sheets), pick an alignment for each column, and copy the Markdown. Open in editor puts it in the editor at the top of the page so you can see it rendered.",
          "The editor already holds a sample with aligned columns, formatting inside cells and an escaped pipe, so you can also learn the syntax by editing it.",
        ],
        nav: "Markdown table generator",
      },
    },
    howTitle: "How to use",
    how: [
      "Open: press Open file, drag a .md file onto the window, or open a link (see below). Several files open as tabs.",
      "Edit: type on the left; the preview follows your cursor. Ctrl+Shift+P opens the command palette, F1 lists every shortcut.",
      "Read: the reading-mode button hides the editor. The sidebar's table of contents jumps to any heading.",
      "Save and export: Ctrl+S saves (same file in Chrome/Edge, a download elsewhere). Export the rendered page to HTML or PDF, or copy it as HTML.",
    ],
    syntaxTitle: "Supported Markdown",
    syntaxLead: "CommonMark plus the extensions people actually write in READMEs and notes:",
    syntax: [
      { name: "Tables, task lists, footnotes", desc: "GitHub-style tables (with alignment), - [x] checkboxes, footnotes, definition lists, abbreviations.", code: "| Name | Done |\n|:-----|:----:|\n| Draft | yes |\n\n- [x] Write it down" },
      { name: "Math", desc: "Inline $…$ and display $$…$$ formulas, typeset with KaTeX.", code: "$$\\int_0^1 x^2\\,dx = \\tfrac13$$" },
      { name: "Mermaid diagrams", desc: "Flowcharts, sequence, class, state, ER, Gantt, pie and more, from ```mermaid blocks.", code: MERMAID_CODE },
      { name: "Code", desc: "Syntax highlighting for common languages, with the language taken from the fence.", code: "```ts\nconst ok: boolean = true;\n```" },
      { name: "Extras", desc: "Front matter, ==highlight==, ++inserted++, ~sub~ and ^sup^, custom containers, heading anchors.", code: "---\ntitle: Notes\n---\n==important== H~2~O x^2^" },
    ],
    shareTitle: "Open from a link, share as a link",
    share: [
      "Add ?url= to the address with a link to a Markdown file — for example ?url=https://github.com/owner/repo/blob/main/README.md. GitHub blob and repository links are converted to raw files; the server has to allow cross-origin reads (raw.githubusercontent.com does). If it does not, you get a short explanation and can download and drop the file instead.",
      "Share link puts the whole document, compressed, after the # in the address. That part never reaches a server — whoever opens the link decompresses it in their own browser. Very long documents do not fit in a link; you will be told how long it is and asked to send the file instead.",
    ],
    privacyTitle: "Offline and private",
    privacy: [
      "Files are read and written by your browser. There is no upload and no account; settings and recent files stay in this browser's storage.",
      "Install it from the address bar (Chrome, Edge) and it works offline, opening .md files from Explorer like a desktop app. Your documents are never sent anywhere; visits are counted only with cookie-free Cloudflare Web Analytics.",
    ],
    desktopTitle: "Need folders, search and history?",
    desktop: [
      "README.md for Windows opens whole folders as a workspace, searches every document instantly, keeps earlier versions of each file, highlights what changed overnight, and lets AI agents read your notes through MCP — all offline.",
    ],
    desktopCta: "Get the desktop app (Microsoft Store)",
    guide: {
      openTitle: "Ways to open an .md file",
      openSteps: [
        { name: "Open it on this page", text: "Drag the .md file from File Explorer onto this page, or press Open file at the top. It opens formatted, with a table of contents. In Chrome and Edge, Ctrl+S saves back to the same file." },
        { name: "Open it from a link", text: "If the file is online (for example on GitHub), add ?url= and the file's address to this page's address. GitHub page links are turned into the raw file automatically." },
        { name: "Install the web app for double-click", text: "In Chrome or Edge, install this page from the install icon in the address bar. The installed app can open .md files from File Explorer: right-click the file, Open with, and choose README.md." },
        { name: "Use the Windows app", text: "README.md for Windows (Microsoft Store) is the native option: it opens .md files and whole folders offline, with search and file history. To make it the default, right-click an .md file, choose Open with → Choose another app, pick README.md and select Always." },
      ],
      openOtherTitle: "Other programs",
      openOther: [
        "Notepad, VS Code and other text editors open .md files too — it is plain text. You can read and edit the source, but tables, diagrams and math stay as symbols unless the editor has its own preview (VS Code: Ctrl+Shift+V).",
        "If Windows shows the file without the .md ending, turn on View → Show → File name extensions in File Explorer. Renaming a .txt file to .md does not change its content.",
      ],
      openStoreCta: "Get README.md for Windows (Microsoft Store)",
      cheatTitle: "Markdown syntax at a glance",
      cheatLead: "Copy the left column; the right column says what it does. Everything here renders in the preview above.",
      cheatColSyntax: "Write",
      cheatColNote: "What it does",
      tableBuilderTitle: "Markdown table generator",
      tableBuilderLead: "Set the size, fill in the cells and copy. The Markdown updates as you type.",
      tableCols: "Columns",
      tableRows: "Rows",
      tableAlign: "Alignment",
      tableAlignNames: { none: "Default", left: "Left", center: "Center", right: "Right" },
      tableHeaderRow: "Header row",
      tablePaste: "Paste from a spreadsheet or CSV",
      tablePasteHint: "Copy cells in Excel or Google Sheets (or CSV text) and paste here. The first line becomes the header.",
      tableImport: "Fill the table",
      tableOutput: "Markdown",
      tableCopy: "Copy",
      tableCopied: "Copied",
      tableOpen: "Open in editor",
      tableNoScript: "The generator needs JavaScript. The syntax below works without it.",
      tableHowTitle: "Writing a table by hand",
      tableSteps: [
        { name: "Write the header row", text: "Put the column names between pipes: | Name | Price |." },
        { name: "Add the separator row", text: "Under it, one cell of dashes per column: | --- | --- |. At least three dashes; this row is what makes it a table." },
        { name: "Set alignment", text: "Colons in the separator row align the column: :--- left, :---: center, ---: right." },
        { name: "Add the rows", text: "One line per row, cells between pipes. The columns do not have to line up in the source." },
      ],
      tableTipsTitle: "Good to know",
      tableTips: [
        "A | inside a cell must be written as \\| or it starts a new column. The generator does this for you.",
        "A cell is one line. For a line break inside a cell, write <br>.",
        "Bold, italic, inline code and links work inside cells; lists and code blocks do not.",
        "Leave a blank line before the table when it follows a paragraph.",
      ],
    },
    pagesTitle: "More tools on this site",
    langTitle: "Language",
    footer: "Runs entirely in your browser · documents stay on this device",
    rootTitle: "README.md — Markdown viewer & editor",
    rootLead: "Choose a language:",
    notFoundTitle: "Page not found",
    notFoundLead: "This address does not exist. Open documents and recent files are still saved in your browser.",
  },
  ko: {
    langName: "한국어",
    ogLocale: "ko_KR",
    hint: "아래에 설명 ↓",
    routes: {
      app: {
        title: "마크다운 에디터·뷰어 온라인 — 무료, 업로드 없음 | README.md",
        h1: "브라우저에서 쓰는 마크다운 에디터·뷰어",
        description:
          "마크다운 파일을 브라우저에서 바로 열고 읽고 고치세요. Mermaid 다이어그램·수식·코드 하이라이트까지 실시간 미리보기. 업로드 없이, 오프라인에서도.",
        lead: [
          ".md 파일을 이 페이지에 끌어다 놓거나 [파일 열기]를 누르세요. 왼쪽은 편집기, 오른쪽은 조판된 미리보기이고 스크롤이 함께 움직입니다. Chrome·Edge 에서는 Ctrl+S 가 같은 파일에 저장하고, 다른 브라우저는 사본을 내려받습니다.",
          "Windows 마크다운 리더 README.md 의 무료 웹판입니다 — 파일 하나씩, 설치·가입 없이.",
        ],
        nav: "마크다운 에디터",
      },
      "markdown-viewer": {
        title: "마크다운 뷰어 온라인 — .md 파일 바로 열기 | README.md",
        h1: ".md 파일을 온라인에서 바로 열어 읽기",
        description:
          "마크다운을 깔끔한 읽기 화면으로. .md 파일이나 링크를 열면 목차·다이어그램·수식과 함께 읽을 수 있습니다. 무료, 가입 없음, 파일은 내 기기에.",
        lead: [
          "이 페이지는 리딩 모드로 열립니다 — 편집기가 비켜서 문서가 화면 폭을 다 쓰고, 헤딩은 사이드바 목차에 나열됩니다. 파일을 끌어다 놓거나 [파일 열기], 또는 주소 뒤에 ?url= 과 원문(raw) 마크다운 링크를 붙이세요.",
          "오타를 고치고 싶으면 툴바에서 리딩 모드를 끄세요. 편집기가 미리보기 옆에 돌아오고, 페이지는 새로고침되지 않습니다.",
        ],
        nav: "마크다운 뷰어",
      },
      "mermaid-preview": {
        title: "Mermaid 실시간 미리보기 — 마크다운 속 다이어그램 | README.md",
        h1: "Mermaid 다이어그램을 치는 대로 미리보기",
        description:
          "마크다운 안에 Mermaid 순서도·시퀀스·클래스 다이어그램을 쓰면 글 옆에서 바로 그려집니다. 브라우저에서 동작, 가입 없음, 오프라인 지원.",
        lead: [
          "순서도와 시퀀스 다이어그램이 든 견본이 편집기에 열려 있습니다. ```mermaid 블록을 고치면 손을 멈춘 직후 오른쪽 그림이 다시 그려지고, 문법이 틀리면 화면을 비우는 대신 그 자리에 오류를 보여 줍니다.",
          "다이어그램이 글과 같은 문서 안에 있으니 페이지 전체를 HTML·PDF 로 내보내거나 링크로 공유할 수 있습니다.",
        ],
        nav: "Mermaid 미리보기",
      },
      "readme-preview": {
        title: "README 미리보기 — 푸시 전에 README.md 확인 | README.md",
        h1: "푸시하기 전에 README.md 미리보기",
        description:
          "README.md 가 어떻게 보일지 확인하세요 — 헤딩·표·체크리스트·코드·Mermaid 까지. GitHub 링크로 바로 열 수도 있습니다. 무료, 업로드 없음.",
        lead: [
          "README 를 편집기에 붙여넣거나, 파일을 끌어다 놓거나, 링크로 여세요. github.com/…/blob/… 주소는 원문(raw) 주소로 자동으로 바뀌고, 상대경로 이미지는 같은 저장소에서 불러옵니다.",
          "표·체크리스트·각주·코드 블록·다이어그램이 읽는 사람이 볼 모양 그대로 그려지니, 커밋 전에 배치를 고칠 수 있습니다.",
        ],
        nav: "README 미리보기",
      },
      "open-md-file": {
        title: "md 파일 열기 — 윈도우에서 .md 파일 여는 법 | README.md",
        h1: "윈도우에서 md 파일 열기",
        description:
          ".md 파일은 마크다운으로 쓴 텍스트 파일입니다. 이 페이지에 끌어다 놓으면 바로 열리고, 윈도우에서 두 번 클릭으로 열리게 설정하는 법도 정리했습니다.",
        lead: [
          ".md 파일은 마크다운 문법(# 은 제목, ** 는 굵게, | 는 표)으로 쓴 평범한 텍스트 파일입니다. 메모장 같은 텍스트 편집기로도 열리지만 기호가 그대로 보입니다. 서식이 입혀진 모양으로 읽으려면 마크다운 뷰어로 여세요 — 이 페이지 맨 위에 있습니다.",
          "파일 탐색기에서 .md 파일을 이 페이지로 끌어다 놓거나 [파일 열기]를 누르세요. 업로드는 없고, 브라우저가 파일을 직접 읽습니다. 아래에 다른 방법과 두 번 클릭으로 열리게 하는 법을 정리했습니다.",
        ],
        nav: "md 파일 열기(윈도우)",
      },
      "markdown-cheat-sheet": {
        title: "마크다운 문법 정리표 — 한 장으로 보는 치트시트 | README.md",
        h1: "마크다운 문법 정리표",
        description:
          "마크다운 문법을 한 장에: 제목·목록·링크·코드·표·체크리스트·각주·수식·Mermaid 까지. 위 편집기에서 하나씩 고쳐 보며 바로 확인하세요.",
        lead: [
          "위 편집기에는 아래 표의 항목이 전부 한 문서로 들어 있고, 옆에서 그려진 모양을 보여 줍니다. 아무 줄이나 고쳐 보세요 — 문법이 어떻게 동작하는지 확인하는 가장 빠른 길입니다.",
          "표에는 이 뷰어가 실제로 그리는 것만 실었습니다: CommonMark, GitHub 확장(표·체크리스트·취소선·자동 링크·각주), 그리고 수식·다이어그램 같은 몇 가지 확장.",
        ],
        nav: "마크다운 문법 정리표",
      },
      "markdown-table": {
        title: "마크다운 표 만들기 — 표 생성기와 정렬 문법 | README.md",
        h1: "마크다운 표 만들기",
        description:
          "세로줄(|)을 세지 않고 마크다운 표를 만드세요. 행·열 수를 고르고 칸을 채우거나 엑셀에서 붙여넣고, 정렬을 정한 뒤 복사하면 끝. 무료, 브라우저에서.",
        lead: [
          "아래 표 생성기를 쓰세요: 열·행 수를 정하고 칸을 채우거나(엑셀·구글 시트에서 복사한 칸을 붙여넣어도 됩니다) 열마다 정렬을 고른 뒤 마크다운을 복사합니다. [편집기에서 열기]를 누르면 페이지 맨 위 편집기에 들어가 그려진 모양을 바로 볼 수 있습니다.",
          "편집기에는 정렬한 열·칸 안의 서식·이스케이프한 세로줄이 든 견본이 열려 있어, 고쳐 보며 문법을 익힐 수도 있습니다.",
        ],
        nav: "마크다운 표 만들기",
      },
    },
    howTitle: "사용법",
    how: [
      "열기: [파일 열기]를 누르거나 .md 파일을 창에 끌어다 놓거나, 링크로 엽니다(아래). 여러 파일은 탭으로 열립니다.",
      "편집: 왼쪽에 입력하면 미리보기가 커서를 따라옵니다. Ctrl+Shift+P 는 명령 팔레트, F1 은 단축키 전체.",
      "읽기: 리딩 모드 버튼이 편집기를 숨깁니다. 사이드바 목차로 어느 헤딩이든 바로 이동합니다.",
      "저장·내보내기: Ctrl+S 로 저장(Chrome·Edge 는 같은 파일에, 그 밖은 내려받기). 조판된 페이지를 HTML·PDF 로 내보내거나 HTML 로 복사합니다.",
    ],
    syntaxTitle: "지원하는 마크다운",
    syntaxLead: "CommonMark 에 README·메모에서 실제로 쓰는 확장을 더했습니다:",
    syntax: [
      { name: "표·체크리스트·각주", desc: "GitHub 식 표(정렬 포함), - [x] 체크박스, 각주, 정의 목록, 약어.", code: "| 이름 | 완료 |\n|:-----|:----:|\n| 초안 | 예 |\n\n- [x] 적어 두기" },
      { name: "수식", desc: "인라인 $…$ 과 블록 $$…$$ 수식을 KaTeX 로 조판합니다.", code: "$$\\int_0^1 x^2\\,dx = \\tfrac13$$" },
      { name: "Mermaid 다이어그램", desc: "순서도·시퀀스·클래스·상태·ER·간트·파이 등, ```mermaid 블록에서.", code: MERMAID_CODE },
      { name: "코드", desc: "널리 쓰는 언어의 문법 강조 — 언어는 펜스에 적은 이름으로.", code: "```ts\nconst ok: boolean = true;\n```" },
      { name: "그 밖에", desc: "front matter, ==형광펜==, ++삽입++, ~아래~·^위^ 첨자, 사용자 컨테이너, 헤딩 앵커.", code: "---\ntitle: 메모\n---\n==중요== H~2~O x^2^" },
    ],
    shareTitle: "링크로 열기, 링크로 공유",
    share: [
      "주소 뒤에 ?url= 과 마크다운 파일 링크를 붙이세요 — 예: ?url=https://github.com/owner/repo/blob/main/README.md. GitHub 의 blob·저장소 링크는 원문(raw) 파일로 바뀝니다. 서버가 교차 출처 읽기를 허용해야 하며(raw.githubusercontent.com 은 허용), 안 되면 이유를 짧게 알려 드립니다 — 그때는 파일을 내려받아 끌어다 놓으세요.",
      "[공유 링크]는 문서 전체를 압축해 주소의 # 뒤에 담습니다. 이 부분은 서버로 가지 않습니다 — 링크를 연 사람의 브라우저가 직접 풀어 엽니다. 너무 긴 문서는 링크에 들어가지 않으며, 그때는 길이를 알려 드리고 파일로 보내시길 권합니다.",
    ],
    privacyTitle: "오프라인·개인정보",
    privacy: [
      "파일은 브라우저가 읽고 씁니다. 업로드도 계정도 없고, 설정과 최근 파일은 이 브라우저 저장소에만 남습니다.",
      "주소창에서 앱으로 설치하면(Chrome·Edge) 오프라인에서도 동작하고, 탐색기에서 .md 파일을 데스크톱 앱처럼 엽니다. 문서 내용은 어디에도 보내지 않고, 방문 수만 쿠키 없는 Cloudflare Web Analytics 로 셉니다.",
    ],
    desktopTitle: "폴더·검색·기록이 필요하다면",
    desktop: [
      "Windows 용 README.md 는 폴더째 워크스페이스로 열고, 모든 문서를 즉시 검색하고, 파일마다 이전 판을 보관하고, 밤사이 바뀐 문서를 알려 주며, MCP 로 AI 에이전트가 내 노트를 읽게 합니다 — 전부 오프라인으로.",
    ],
    desktopCta: "데스크톱 앱 받기(Microsoft Store)",
    guide: {
      openTitle: ".md 파일을 여는 방법",
      openSteps: [
        { name: "이 페이지에서 열기", text: "파일 탐색기에서 .md 파일을 이 페이지로 끌어다 놓거나 맨 위의 [파일 열기]를 누르세요. 서식과 목차가 갖춰진 모양으로 열립니다. Chrome·Edge 에서는 Ctrl+S 가 같은 파일에 저장합니다." },
        { name: "링크로 열기", text: "파일이 온라인(예: GitHub)에 있으면 이 페이지 주소 뒤에 ?url= 과 파일 주소를 붙이세요. GitHub 페이지 링크는 원문(raw) 파일 주소로 자동으로 바뀝니다." },
        { name: "웹 앱으로 설치해 두 번 클릭으로 열기", text: "Chrome·Edge 주소창의 설치 아이콘으로 이 페이지를 앱으로 설치하세요. 설치한 앱은 파일 탐색기에서 .md 파일을 엽니다 — 파일을 오른쪽 클릭하고 [연결 프로그램]에서 README.md 를 고르세요." },
        { name: "윈도우 앱으로 열기", text: "Windows 용 README.md(Microsoft Store)가 기본 앱 방식입니다. .md 파일과 폴더째 오프라인으로 열고, 검색과 파일 기록도 됩니다. 기본 앱으로 정하려면 .md 파일을 오른쪽 클릭 → [연결 프로그램] → [다른 앱 선택]에서 README.md 를 고르고 [항상]을 누르세요." },
      ],
      openOtherTitle: "다른 프로그램",
      openOther: [
        "메모장·VS Code 같은 텍스트 편집기로도 .md 파일이 열립니다 — 평범한 텍스트라서요. 원문을 읽고 고칠 수는 있지만, 편집기에 미리보기가 따로 없으면 표·다이어그램·수식은 기호 그대로 보입니다(VS Code 는 Ctrl+Shift+V 로 미리보기).",
        "파일 이름에 .md 가 안 보이면 파일 탐색기에서 [보기] → [표시] → [파일 확장명]을 켜세요. .txt 파일의 이름을 .md 로 바꿔도 내용은 그대로입니다.",
      ],
      openStoreCta: "Windows 용 README.md 받기(Microsoft Store)",
      cheatTitle: "마크다운 문법 한눈에 보기",
      cheatLead: "왼쪽 칸을 그대로 쓰면 되고, 오른쪽 칸은 무엇을 하는지입니다. 여기 있는 것은 모두 위 미리보기에서 그려집니다.",
      cheatColSyntax: "쓰는 법",
      cheatColNote: "설명",
      tableBuilderTitle: "마크다운 표 생성기",
      tableBuilderLead: "크기를 정하고 칸을 채운 뒤 복사하세요. 입력하는 대로 마크다운이 바뀝니다.",
      tableCols: "열",
      tableRows: "행",
      tableAlign: "정렬",
      tableAlignNames: { none: "기본", left: "왼쪽", center: "가운데", right: "오른쪽" },
      tableHeaderRow: "머리 행",
      tablePaste: "스프레드시트·CSV 에서 붙여넣기",
      tablePasteHint: "엑셀·구글 시트에서 칸을 복사하거나(CSV 글도 됩니다) 여기에 붙여넣으세요. 첫 줄이 머리 행이 됩니다.",
      tableImport: "표에 채우기",
      tableOutput: "마크다운",
      tableCopy: "복사",
      tableCopied: "복사했습니다",
      tableOpen: "편집기에서 열기",
      tableNoScript: "표 생성기는 자바스크립트가 필요합니다. 아래 문법은 없이도 쓸 수 있습니다.",
      tableHowTitle: "손으로 표 쓰기",
      tableSteps: [
        { name: "머리 행 쓰기", text: "열 이름을 세로줄 사이에 씁니다: | 이름 | 가격 |." },
        { name: "구분 행 넣기", text: "그 아래에 열마다 하이픈 칸 하나: | --- | --- |. 하이픈은 세 개 이상, 이 줄이 있어야 표가 됩니다." },
        { name: "정렬 정하기", text: "구분 행의 콜론이 열을 정렬합니다: :--- 왼쪽, :---: 가운데, ---: 오른쪽." },
        { name: "행 채우기", text: "한 줄에 한 행, 칸은 세로줄 사이에. 원문에서 열이 나란히 맞지 않아도 됩니다." },
      ],
      tableTipsTitle: "알아 두면 좋은 점",
      tableTips: [
        "칸 안의 | 는 \\| 로 써야 합니다 — 아니면 새 열이 시작됩니다. 생성기는 알아서 바꿔 줍니다.",
        "칸은 한 줄입니다. 칸 안에서 줄을 바꾸려면 <br> 을 쓰세요.",
        "칸 안에서도 굵게·기울임·인라인 코드·링크는 되지만, 목록과 코드 블록은 안 됩니다.",
        "문단 바로 뒤에 표를 쓸 때는 사이에 빈 줄을 두세요.",
      ],
    },
    pagesTitle: "이 사이트의 다른 도구",
    langTitle: "언어",
    footer: "모든 처리가 브라우저 안에서 · 문서는 이 기기에 남습니다",
    rootTitle: "README.md — 마크다운 뷰어·에디터",
    rootLead: "언어를 고르세요:",
    notFoundTitle: "페이지를 찾을 수 없어요",
    notFoundLead: "없는 주소입니다. 열어 둔 문서와 최근 파일은 브라우저에 그대로 남아 있습니다.",
  },
};
