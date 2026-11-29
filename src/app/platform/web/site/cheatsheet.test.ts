// 문법 정리표 — 싣는 항목은 이 뷰어의 렌더러(lib/markdown.ts)가 실제로 그리는 것만. 항목마다 그려 보고 기대한 태그를 확인한다.
import { describe, expect, it } from "vitest";
import { createMarkdown } from "../../../lib/markdown";
import { CHEAT_GROUPS, CHEAT_SHEET, cheatSheetMarkdown } from "./cheatsheet";
import { LANGS } from "./routes";

const md = createMarkdown();
const render = (src: string) => md.render(src);

/** 항목 id → 그려진 HTML 이 가져야 할 것(정규식 전부) · 가지면 안 되는 것. */
const EXPECT: Record<string, { has: RegExp[]; not?: RegExp[] }> = {
  heading: { has: [/<h1[\s>]/, /<h2[\s>]/, /<h3[\s>]/] },
  emphasis: { has: [/<strong>/, /<em>/, /<em><strong>|<strong><em>/] },
  "code-inline": { has: [/<code>npm install<\/code>/] },
  link: { has: [/<a href="https:\/\/ondolworks\.com">/] },
  image: { has: [/<img src="image\.png" alt="[^"]+"/] },
  quote: { has: [/<blockquote[\s>]/] },
  ul: { has: [/<ul[\s>][\s\S]*<ul[\s>]/] },
  ol: { has: [/<ol[\s>]/] },
  fence: { has: [/class="hljs language-js"/] },
  hr: { has: [/<hr[\s>]/] },
  break: { has: [/<br>/] },
  escape: { has: [/\*/], not: [/<em>/] },
  table: { has: [/<table[\s>]/, /<th[^>]*text-align:\s*left/, /<th[^>]*text-align:\s*center/, /<th[^>]*text-align:\s*right/] },
  task: { has: [/type="checkbox"[^>]*checked|checked[^>]*type="checkbox"/, /type="checkbox"/] },
  strike: { has: [/<s>/] },
  autolink: { has: [/<a href="https:\/\/md\.ondolworks\.com">/] },
  footnote: { has: [/class="footnote-ref"/, /class="footnotes"/] },
  math: { has: [/<math[\s>]/, /display="block"/] },
  mermaid: { has: [/<pre class="mermaid" data-src="/] },
  mark: { has: [/<mark>/] },
  subsup: { has: [/<sub>2<\/sub>/, /<sup>2<\/sup>/] },
  ins: { has: [/<ins>/] },
  deflist: { has: [/<dl[\s>]/, /<dt[\s>]/, /<dd[\s>]/] },
  abbr: { has: [/<abbr title="HyperText Markup Language">HTML<\/abbr>/] },
  callout: { has: [/<div class="callout note"/] },
  frontmatter: { has: [/^$/], not: [/title:/] },
};

describe("문법 정리표 — 실린 항목은 실제로 그려진다", () => {
  for (const lang of LANGS) {
    for (const item of CHEAT_SHEET[lang]) {
      it(`${lang}: ${item.id} (${item.name})`, () => {
        const exp = EXPECT[item.id];
        expect(exp, `기대 결과가 없는 항목: ${item.id}`).toBeDefined();
        const html = render(item.md).trim();
        for (const re of exp.has) expect(html).toMatch(re);
        for (const re of exp.not ?? []) expect(html).not.toMatch(re);
      });
    }
  }

  it("ko/en 이 같은 항목·같은 순서 · id 고유 · 모든 묶음에 항목", () => {
    const ids = (l: "en" | "ko") => CHEAT_SHEET[l].map((x) => `${x.group}:${x.id}`);
    expect(ids("ko")).toEqual(ids("en"));
    expect(new Set(ids("en")).size).toBe(ids("en").length);
    for (const g of Object.keys(CHEAT_GROUPS.en)) expect(CHEAT_SHEET.en.some((x) => x.group === g)).toBe(true);
    expect(Object.keys(EXPECT).sort()).toEqual(CHEAT_SHEET.en.map((x) => x.id).sort());
  });

  for (const lang of LANGS) {
    it(`${lang}: 견본 문서 — 묶음 절 셋 · 항목마다 소절 · 그려 보면 표·수식·각주·mermaid 가 다 있다`, () => {
      const src = cheatSheetMarkdown(lang);
      const html = render(src);
      for (const g of Object.values(CHEAT_GROUPS[lang])) expect(html).toContain(`>${g}</h2>`);
      expect(html.match(/<h3[\s>]/g)!.length).toBeGreaterThanOrEqual(CHEAT_SHEET[lang].length);
      for (const re of [/<table[\s>]/, /<math[\s>]/, /class="footnotes"/, /class="mermaid"/, /<abbr /, /<div class="callout note"/, /type="checkbox"/]) expect(html).toMatch(re);
      // 설명 줄의 기호(<ins> 등)는 글자로 남는다 — 태그로 새지 않는다
      expect(html).toContain("&lt;ins&gt;");
    });
  }
});
