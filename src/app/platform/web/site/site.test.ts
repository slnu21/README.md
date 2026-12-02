// 웹 정적 사이트 생성 — 페이지 표·문구 고유성·hreflang·sitemap·헤더·서비스 워커 목록.
import { describe, expect, it } from "vitest";
import { COPY } from "./copy";
import {
  allPagePaths,
  buildCsp,
  cheatSheetHtml,
  GUIDE_PUBLISHED,
  guideLd,
  headersFile,
  introHtml,
  langRedirectJs,
  manifestJson,
  precacheList,
  SITE_VERIFICATION_FILES,
  redirectsFile,
  render404,
  renderPage,
  renderRootPage,
  robotsTxt,
  serviceWorkerJs,
  sitemapXml,
  tableBuilderHtml,
  versionOf,
} from "./pages";
import { CHEAT_SHEET } from "./cheatsheet";
import { createMarkdown } from "../../../lib/markdown";
import { sampleDoc } from "../samples";
import { LANGS, ROUTES, counterpartPath, normBase, parseRoutePath, routeFile, routePath } from "./routes";

const SITE = "https://md.ondolworks.com";
// Vite 가 내는 index.html 과 같은 모양의 틀
const TEMPLATE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>README.md</title>
    <script type="module" crossorigin src="/assets/index-abc.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-abc.css">
  </head>

  <body>
    <div id="root"></div>

  </body>
</html>`;

describe("routes — 언어 × 랜딩 경로", () => {
  it("경로 모양: /<lang>/<slug>/ · base 반영", () => {
    expect(routePath("app", "en")).toBe("/en/");
    expect(routePath("mermaid-preview", "ko")).toBe("/ko/mermaid-preview/");
    expect(routePath("readme-preview", "en", "/sub")).toBe("/sub/en/readme-preview/");
    expect(routeFile("markdown-viewer", "ko")).toBe("ko/markdown-viewer/index.html");
    expect(normBase("sub/")).toBe("/sub/");
    expect(normBase("")).toBe("/");
  });

  it("경로 해석 — 끝 슬래시·index.html 없어도, 모르는 경로는 null", () => {
    expect(parseRoutePath("/ko/mermaid-preview/")).toMatchObject({ lang: "ko", route: { id: "mermaid-preview" } });
    expect(parseRoutePath("/en/readme-preview")).toMatchObject({ lang: "en", route: { id: "readme-preview" } });
    expect(parseRoutePath("/en/index.html")).toMatchObject({ lang: "en", route: { id: "app" } });
    expect(parseRoutePath("/fr/")).toBeNull();
    expect(parseRoutePath("/en/nope/")).toBeNull();
    expect(parseRoutePath("/en/a/b/")).toBeNull();
    expect(parseRoutePath("/sub/ko/", "/sub/")).toMatchObject({ lang: "ko" });
  });

  it("다른 언어 짝 — 같은 랜딩, 모르면 앱 첫 화면", () => {
    expect(counterpartPath("/en/markdown-viewer/", "ko")).toBe("/ko/markdown-viewer/");
    expect(counterpartPath("/ko/", "en")).toBe("/en/");
    expect(counterpartPath("/weird", "ko")).toBe("/ko/");
  });
});

describe("문구 — 랜딩마다 다르게(같은 앱, 다른 소개)", () => {
  for (const lang of LANGS) {
    it(`${lang}: title·h1·description·첫 단락이 페이지마다 고유`, () => {
      for (const key of ["title", "h1", "description"] as const) {
        const vals = ROUTES.map((r) => COPY[lang].routes[r.id][key]);
        expect(new Set(vals).size).toBe(vals.length);
      }
      const leads = ROUTES.map((r) => COPY[lang].routes[r.id].lead[0]);
      expect(new Set(leads).size).toBe(leads.length);
    });
    it(`${lang}: description 은 검색 결과에 맞는 길이(50~200자)`, () => {
      for (const r of ROUTES) {
        const d = COPY[lang].routes[r.id].description;
        expect(d.length).toBeGreaterThan(50);
        expect(d.length).toBeLessThanOrEqual(200);
      }
    });
  }
  it("ko/en 은 같은 구성(절 수·문법 항목 수)", () => {
    expect(COPY.ko.how.length).toBe(COPY.en.how.length);
    expect(COPY.ko.syntax.length).toBe(COPY.en.syntax.length);
    expect(COPY.ko.share.length).toBe(COPY.en.share.length);
  });
});

describe("페이지 생성", () => {
  const page = renderPage(TEMPLATE, { id: "mermaid-preview", lang: "ko", siteUrl: SITE });

  it("html 속성 — 언어·랜딩·기본 모드·base", () => {
    expect(page).toContain(`<html lang="ko" data-route="mermaid-preview" data-mode="split" data-base="/">`);
  });

  it("self-canonical + hreflang 셋(ko·en·x-default=en)", () => {
    expect(page).toContain(`<link rel="canonical" href="${SITE}/ko/mermaid-preview/" />`);
    expect(page).toContain(`hreflang="en" href="${SITE}/en/mermaid-preview/"`);
    expect(page).toContain(`hreflang="ko" href="${SITE}/ko/mermaid-preview/"`);
    expect(page).toContain(`hreflang="x-default" href="${SITE}/en/mermaid-preview/"`);
  });

  it("title·description 이 그 랜딩 것 · Vite 아이콘 대신 앱 아이콘 · manifest 는 언어별", () => {
    expect(page).toContain(`<title>${COPY.ko.routes["mermaid-preview"].title}</title>`);
    expect(page).not.toContain("vite.svg");
    expect(page).toContain(`href="/manifest-ko.webmanifest"`);
    expect(page.match(/<title>/g)).toHaveLength(1);
  });

  it("앱 스크립트·스타일은 그대로, 설명 본문은 #root 뒤에(보이는 DOM)", () => {
    expect(page).toContain(`src="/assets/index-abc.js"`);
    expect(page).toContain(`href="/assets/index-abc.css"`);
    expect(page.indexOf('<div id="root"></div>')).toBeLessThan(page.indexOf('id="web-intro"'));
    expect(page).toContain(`<h1>${COPY.ko.routes["mermaid-preview"].h1}</h1>`);
    expect(page).not.toMatch(/<script>(?!<)/); // 인라인 실행 스크립트 없음(JSON-LD 데이터 블록만)
    expect(page).not.toMatch(/\shidden[\s>]/);
  });

  it("설명 본문 — 다른 랜딩·다른 언어 링크, 브랜드·Store 링크", () => {
    const intro = introHtml("app", "en");
    expect(intro).toContain(`href="/en/markdown-viewer/"`);
    expect(intro).toContain(`href="/ko/" hreflang="ko"`);
    expect(intro).toContain(`href="https://ondolworks.com"`);
    expect(intro).toContain("apps.microsoft.com/detail/9N9QMXQPND3H");
    expect(intro).not.toContain(`href="/en/"`); // 자기 자신은 목록에 없다
    expect(intro).toContain("A[Write] --&gt; B"); // 코드 예시는 이스케이프(mermaid 화살표가 태그로 읽히지 않게)
  });

  it("JSON-LD 는 데이터 블록 · '<' 이스케이프", () => {
    const m = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(page);
    expect(m).not.toBeNull();
    expect(JSON.parse(m![1])).toMatchObject({ "@type": "WebApplication", inLanguage: "ko" });
  });

  it("루트 = 언어 고르기(스크립트 파일로 이동 · 링크 폴백), 404 = noindex", () => {
    const root = renderRootPage(SITE);
    expect(root).toContain(`<script src="/lang-redirect.js"></script>`);
    expect(root).toContain(`href="/ko/"`);
    expect(render404()).toContain(`noindex`);
    const js = langRedirectJs();
    expect(js).toContain("location.search+location.hash");
    expect(js).toContain("readme-md.web.lang");
  });
});

describe("배포 파일", () => {
  it("sitemap — 14 URL(7 랜딩 × 2 언어), 모든 페이지가 들어 있고 각자 hreflang 대안", () => {
    const xml = sitemapXml(SITE);
    expect(ROUTES).toHaveLength(7);
    expect(xml.match(/<loc>/g)).toHaveLength(ROUTES.length * LANGS.length);
    expect(xml).toContain(`<loc>${SITE}/ko/readme-preview/</loc>`);
    expect(xml.match(/hreflang="x-default"/g)).toHaveLength(14);
    expect(allPagePaths()).toHaveLength(14);
    for (const pg of allPagePaths()) expect(xml, pg.path).toContain(`<loc>${SITE}${pg.path}</loc>`);
    for (const slug of ["open-md-file", "markdown-cheat-sheet", "markdown-table"])
      for (const l of LANGS) expect(xml).toContain(`<loc>${SITE}/${l}/${slug}/</loc>`);
  });

  it("robots — sitemap 절대 주소", () => {
    expect(robotsTxt(SITE)).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    expect(robotsTxt("https://x.dev/", "/sub/")).toContain("Sitemap: https://x.dev/sub/sitemap.xml");
  });

  it("_headers — 보안 헤더 + 자산 1년 immutable + HTML·sw no-cache", () => {
    const h = headersFile();
    expect(h).toMatch(/^\/\*\n {2}X-Content-Type-Options: nosniff$/m);
    expect(h).toContain("Referrer-Policy: strict-origin-when-cross-origin");
    expect(h).toContain(`Content-Security-Policy: ${buildCsp()}`);
    expect(h).toMatch(/^\/assets\/\*\n {2}Cache-Control: public, max-age=31536000, immutable$/m);
    expect(h).toMatch(/^\/sw\.js\n {2}Cache-Control: no-cache$/m);
    expect(h).toMatch(/^\/ko\/\*\n {2}Cache-Control: no-cache$/m);
    // 자산 경로가 no-cache 규칙에 같이 걸리면 Pages 가 값을 쉼표로 합친다 — 겹치는 패턴이 없어야 한다
    expect(h).not.toMatch(/^\/\*\n {2}Cache-Control/m);
    // Pages 매칭: `*` 는 빈 문자열도 받는다(`/ko/*` ⊃ `/ko/`) → 실제 경로마다 Cache-Control 규칙은 정확히 하나
    const rules = h.split("\n\n").map((b) => b.trim().split("\n").filter((l) => !l.startsWith("#"))).filter((r) => r.length > 0);
    const hits = (path: string) =>
      rules.filter(([p, ...lines]) => (p.endsWith("*") ? path.startsWith(p.slice(0, -1)) : path === p) && lines.some((l) => l.includes("Cache-Control"))).length;
    for (const path of ["/", "/ko/", "/en/mermaid-preview/", "/sw.js", "/assets/a.js"]) expect(hits(path), path).toBe(1);
  });

  it("CSP — 인라인 스크립트 금지, 바깥 스크립트는 Cloudflare 분석 비콘만, 원격은 이미지·연결(https)만", () => {
    const c = buildCsp();
    expect(c).toContain("script-src 'self' https://static.cloudflareinsights.com;");
    expect(c).not.toContain("unsafe-eval");
    expect(c).toContain("img-src 'self' data: blob: https:");
    expect(c).toContain("connect-src 'self' https:");
    expect(c).toContain("frame-ancestors 'none'");
    expect(c).not.toMatch(/\bhttp:/);
    expect(buildCsp(["http://127.0.0.1:1"])).toContain("connect-src 'self' https: http://127.0.0.1:1");
  });

  it("_redirects — 언어 없는 랜딩 → en", () => {
    const r = redirectsFile();
    expect(r).toContain("/mermaid-preview/  /en/mermaid-preview/  301");
    expect(r).not.toMatch(/^\/ /m); // 루트는 언어 고르기 페이지가 맡는다
  });

  it("manifest — 언어별 시작 주소, 같은 id, .md 파일 핸들러", () => {
    const m = JSON.parse(manifestJson("ko"));
    expect(m.start_url).toBe("/ko/");
    expect(m.id).toBe("/");
    expect(JSON.parse(manifestJson("en")).id).toBe(m.id);
    expect(m.file_handlers[0].accept["text/markdown"]).toContain(".md");
    expect(m.file_handlers[0].action).toBe("/ko/");
    expect(m.launch_handler.client_mode).toBe("focus-existing");
    expect(m.icons.some((i: { sizes: string }) => i.sizes === "512x512")).toBe(true);
  });

  it("미리 받기 목록 — 페이지는 디렉터리 주소, 배포 설정 파일 제외", () => {
    const list = precacheList(["index.html", "en/index.html", "ko/mermaid-preview/index.html", "assets/a-1.js", "_headers", "sw.js", "sitemap.xml", "404.html", "vite.svg"]);
    expect(list).toEqual(["/", "/404.html", "/assets/a-1.js", "/en/", "/ko/mermaid-preview/"]);
  });

  it("소유 확인 파일 — 네이버 형식(파일명 = 본문의 값) · 미리 받기에서 제외", () => {
    const names = Object.keys(SITE_VERIFICATION_FILES);
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) {
      expect(n).toMatch(/^naver[0-9a-f]{32}\.html$/);
      expect(SITE_VERIFICATION_FILES[n]).toBe(`naver-site-verification: ${n}`);
    }
    expect(precacheList(["index.html", ...names])).toEqual(["/"]);
  });

  it("서비스 워커 — 판 이름·목록이 박히고 문법이 맞다", () => {
    const sw = serviceWorkerJs({ version: versionOf(["a"]), precache: ["/en/"] });
    expect(sw).toContain(`readme-md-${versionOf(["a"])}`);
    expect(() => new Function(sw)).not.toThrow();
    expect(versionOf(["a"])).not.toBe(versionOf(["b"]));
    expect(versionOf(["a"])).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe("전 페이지 메타데이터 — 생성된 HTML 기준", () => {
  const pages = allPagePaths().map((pg) => ({ ...pg, html: renderPage(TEMPLATE, { id: pg.id, lang: pg.lang, siteUrl: SITE }) }));
  const grab = (html: string, re: RegExp) => re.exec(html)?.[1];
  const lds = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

  it("title·description·canonical·h1 이 14장 모두 고유 · canonical = 자기 주소", () => {
    for (const re of [/<title>(.*?)<\/title>/, /name="description" content="(.*?)"/, /rel="canonical" href="(.*?)"/, /<h1>(.*?)<\/h1>/]) {
      const vals = pages.map((pg) => grab(pg.html, re));
      expect(vals.every(Boolean), String(re)).toBe(true);
      expect(new Set(vals).size, String(re)).toBe(pages.length);
    }
    for (const pg of pages) expect(grab(pg.html, /rel="canonical" href="(.*?)"/)).toBe(`${SITE}${pg.path}`);
  });

  it("og:url = canonical · title 은 60자 안팎(검색 결과에서 안 잘리게, 75자 이하)", () => {
    for (const pg of pages) {
      expect(grab(pg.html, /property="og:url" content="(.*?)"/)).toBe(`${SITE}${pg.path}`);
      expect(grab(pg.html, /<title>(.*?)<\/title>/)!.length).toBeLessThanOrEqual(75);
    }
  });

  it("JSON-LD — 모든 블록이 파싱되고 WebApplication 필수 필드 · url = canonical", () => {
    for (const pg of pages) {
      const blocks = lds(pg.html);
      expect(blocks.length).toBeGreaterThanOrEqual(1);
      const app = blocks[0];
      expect(app).toMatchObject({ "@context": "https://schema.org", "@type": "WebApplication", name: "README.md", url: `${SITE}${pg.path}`, inLanguage: pg.lang });
      expect(app.offers).toMatchObject({ "@type": "Offer", price: "0" });
      expect(typeof app.applicationCategory).toBe("string");
      for (const b of blocks) expect(b["@context"]).toBe("https://schema.org");
    }
  });

  it("JSON-LD — 검색어 페이지만 둘째 블록(HowTo·TechArticle), 단계 = 본문 목록", () => {
    const by = (id: string, lang: string) => lds(pages.find((pg) => pg.id === id && pg.lang === lang)!.html);
    for (const l of LANGS) {
      for (const id of ["app", "markdown-viewer", "mermaid-preview", "readme-preview"]) expect(by(id, l)).toHaveLength(1);
      const open = by("open-md-file", l)[1];
      expect(open["@type"]).toBe("HowTo");
      expect(open.step.map((st: { name: string }) => st.name)).toEqual(COPY[l].guide.openSteps.map((st) => st.name));
      expect(open.step.every((st: { "@type": string; text: string; position: number }, i: number) => st["@type"] === "HowToStep" && st.text && st.position === i + 1)).toBe(true);
      const table = by("markdown-table", l)[1];
      expect(table["@type"]).toBe("HowTo");
      expect(table.step).toHaveLength(COPY[l].guide.tableSteps.length);
      const art = by("markdown-cheat-sheet", l)[1];
      expect(art).toMatchObject({ "@type": "TechArticle", headline: COPY[l].routes["markdown-cheat-sheet"].h1, datePublished: GUIDE_PUBLISHED, inLanguage: l });
      expect(art.image).toMatch(/^https:\/\/.*\.png$/);
      expect(art.author.name).toBeTruthy();
      expect(art.publisher["@type"]).toBe("Organization");
    }
    expect(guideLd(SITE, "/", "app", "en")).toBeNull();
  });

  it("형제 페이지 링크 — 모든 페이지가 나머지 6장을 같은 언어로 가리킨다 · 다른 언어 짝", () => {
    for (const pg of pages) {
      for (const r of ROUTES) {
        const href = `href="${routePath(r.id, pg.lang)}"`;
        if (r.id === pg.id) continue;
        expect(pg.html, `${pg.path} → ${r.id}`).toContain(href);
      }
      const other = LANGS.find((l) => l !== pg.lang)!;
      expect(pg.html).toContain(`href="${routePath(pg.id, other)}" hreflang="${other}"`);
    }
  });

  it("인라인 실행 스크립트·hidden 없음(CSP · 보이는 본문)", () => {
    for (const pg of pages) {
      expect(pg.html).not.toMatch(/<script>(?!<)/);
      expect(pg.html).not.toMatch(/<script(?![^>]*(type="application\/ld\+json"|src=))[^>]*>/);
      expect(pg.html).not.toMatch(/\shidden[\s>]/);
      expect(pg.html).not.toMatch(/\son[a-z]+="/); // 인라인 이벤트 처리기 없음
    }
  });
});

describe("검색어 페이지 본문", () => {
  it("md 파일 열기 — 방법 목록 + Store(네이티브) 링크 · 공통 안내 절은 앱 첫 화면에만", () => {
    for (const l of LANGS) {
      const intro = introHtml("open-md-file", l);
      expect(intro).toContain('id="how-to-open"');
      expect(intro.match(/apps\.microsoft\.com\/detail\/9N9QMXQPND3H/g)!.length).toBeGreaterThanOrEqual(2);
      for (const st of COPY[l].guide.openSteps) expect(intro).toContain(st.name);
      expect(intro).not.toContain(`<h2>${COPY[l].syntaxTitle}</h2>`);
      expect(introHtml("app", l)).toContain(`<h2>${COPY[l].syntaxTitle}</h2>`);
    }
  });

  it("문법 정리표 — 항목마다 한 줄, 원문은 이스케이프 · 공통 문법 절은 빠진다", () => {
    for (const l of LANGS) {
      const html = cheatSheetHtml(l);
      expect(html.match(/<tr><th scope="row">/g)).toHaveLength(CHEAT_SHEET[l].length);
      expect(html).toContain("A --&gt; B --&gt; C");
      expect(html.match(/<h3>/g)).toHaveLength(3);
      expect(introHtml("markdown-cheat-sheet", l)).not.toContain(`<h2>${COPY[l].syntaxTitle}</h2>`);
    }
  });

  it("표 만들기 — 생성기 자리(ids) · 첫 표 마크다운이 정적으로 · 문구 JSON 은 속성 안에서 파싱된다", () => {
    for (const l of LANGS) {
      const html = tableBuilderHtml(l);
      for (const id of ["table-builder", "mdt-cols", "mdt-rows", "mdt-grid", "mdt-paste", "mdt-import", "mdt-out", "mdt-copy", "mdt-open", "mdt-status", "table-syntax"])
        expect(html, id).toContain(`id="${id}"`);
      const attr = /data-i18n="([^"]*)"/.exec(html)![1].replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      const t = JSON.parse(attr);
      expect(t.alignNames.center).toBe(COPY[l].guide.tableAlignNames.center);
      const out = /<textarea id="mdt-out"[^>]*>([\s\S]*?)<\/textarea>/.exec(html)![1];
      expect(out.split("\n")[1]).toMatch(/^\| :-+ \| :-+: \| -+: \|$/);
      expect(introHtml("markdown-table", l)).not.toContain(`<h2>${COPY[l].syntaxTitle}</h2>`);
    }
  });

  it("견본 문서 — 정리표·표 랜딩은 그려 보면 표가 나온다", () => {
    const md = createMarkdown();
    for (const l of LANGS) {
      const t = sampleDoc("table", l);
      expect(t.path).toMatch(/^\/web\/sample-table-/);
      const html = md.render(t.text);
      expect(html.match(/<table[\s>]/g)!.length).toBeGreaterThanOrEqual(3);
      expect(html).toMatch(/\| /); // 이스케이프한 세로줄은 칸 안의 글자
      expect(html).toContain('style="text-align:right"');
      const c = sampleDoc("cheatsheet", l);
      expect(c.text).toContain(COPY[l].routes["markdown-cheat-sheet"].h1);
      expect(md.render(c.text)).toContain("<table");
    }
  });
});

// 랜딩 본문 고유성 — 2026-11-24 md 랜딩들이 "크롤링됨 – 현재 색인이 생성되지 않음"으로 빠졌다. 제목·첫 단락만 다르고
// 본문 59줄 중 53줄이 같았다(데브로그 12-02 (01)). 페이지끼리 겹치는 본문 글자 비율로 다시 그렇게 되는 것을 막는다.
/** 보이는 본문 덩어리(태그 사이 글) — 짧은 라벨(링크 이름 등)은 뺀다. */
function textBlocks(html: string): string[] {
  return html
    .replace(/<pre>[\s\S]*?<\/pre>/g, " ")
    .split(/<[^>]+>/)
    .map((x) => x.replace(/\s+/g, " ").trim())
    .filter((x) => x.length >= 30);
}
/** a 의 본문 중 b 에도 똑같이 있는 덩어리의 글자 비율. */
function sharedRatio(a: string[], b: string[]): number {
  const inB = new Set(b);
  const total = a.reduce((n, x) => n + x.length, 0);
  const shared = a.filter((x) => inB.has(x)).reduce((n, x) => n + x.length, 0);
  return total ? shared / total : 0;
}

describe("랜딩 본문 고유성(색인)", () => {
  const MAX_SHARED = 0.4;
  for (const l of LANGS) {
    it(`${l}: 어느 두 랜딩도 본문의 ${MAX_SHARED * 100}% 이상을 공유하지 않는다`, () => {
      const blocks = Object.fromEntries(ROUTES.map((r) => [r.id, textBlocks(introHtml(r.id, l))]));
      const worst: string[] = [];
      for (const a of ROUTES)
        for (const b of ROUTES) {
          if (a.id === b.id) continue;
          const ratio = sharedRatio(blocks[a.id], blocks[b.id]);
          if (ratio >= MAX_SHARED) worst.push(`${a.id}↔${b.id} ${(ratio * 100).toFixed(0)}%`);
        }
      expect(worst).toEqual([]);
    });
    it(`${l}: 모든 랜딩에 FAQ 가 있고, 질문은 사이트 안에서 고유`, () => {
      const qs = ROUTES.flatMap((r) => COPY[l].routes[r.id].faq.map((f) => f.q));
      expect(new Set(qs).size).toBe(qs.length);
      for (const r of ROUTES) {
        expect(COPY[l].routes[r.id].faq.length).toBeGreaterThanOrEqual(2);
        expect(introHtml(r.id, l)).toContain('id="faq"');
      }
    });
  }
  it("ko/en 은 같은 구성(랜딩마다 절·FAQ 수)", () => {
    for (const r of ROUTES) {
      const [ko, en] = [COPY.ko.routes[r.id], COPY.en.routes[r.id]];
      expect(ko.faq.length).toBe(en.faq.length);
      expect(ko.sections.map((s) => [s.list?.length, s.steps?.length, s.paras?.length, !!s.code])).toEqual(
        en.sections.map((s) => [s.list?.length, s.steps?.length, s.paras?.length, !!s.code]),
      );
    }
  });
});
