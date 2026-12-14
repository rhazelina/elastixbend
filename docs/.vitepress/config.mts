import { fileURLToPath } from "node:url";
import { defineConfig, type HeadConfig } from "vitepress";

/**
 * Production origin. Override with `DOCS_HOSTNAME` when the site moves to a
 * custom domain, so canonical URLs and the sitemap follow without a code edit.
 */
const hostname = process.env.DOCS_HOSTNAME ?? "https://elastixbend.vercel.app";
// The playground is built into the docs at /play, so the default stays on the
// same origin. Override it only when the playground lives on another host.
const playground = process.env.PLAYGROUND_URL ?? "/play";
const repo = "https://github.com/rhazelina/elastixbend";

function pageUrl(relativePath: string): string {
  const path = relativePath
    .replace(/(^|\/)index\.md$/, "$1")
    .replace(/\.md$/, "")
    .replace(/\/$/, "");

  return path ? `${hostname}/${path}` : `${hostname}/`;
}

/** The same page in the other locale. Root is English; Indonesian lives under /id/. */
function alternatePath(relativePath: string): string {
  return relativePath.startsWith("id/")
    ? relativePath.slice(3)
    : `id/${relativePath}`;
}

type Labels = {
  nav: { howto: string; recipes: string; guide: string; reference: string; changelog: string; feedback: string };
  sidebarHowto: string[];
  sidebarGuide: string[];
  sidebarRecipes: string[];
  sidebarReference: string[];
  outline: string;
  lastUpdated: string;
  prev: string;
  next: string;
  editLink: string;
  footer: string;
};

/**
 * Feature status per page path (no locale prefix, so EN and ID share one
 * assignment). Pages declare the same status in frontmatter; a page with no
 * entry here is stable and carries no badge. `docs/scripts/check-status.mjs`
 * fails the docs check when the two disagree.
 */
type FeatureStatus = "new" | "updated" | "reworking" | "experimental" | "deprecated";

const featureStatus: Record<string, FeatureStatus> = {
  "how-to/scroll-cue": "new",
  "guide/getting-started": "updated",
  "guide/device-measurement": "reworking",
  "reference/scroll-indicator": "new",
};

const featureStatusText: Record<FeatureStatus, { en: string; id: string }> = {
  new: { en: "New", id: "Baru" },
  updated: { en: "Updated", id: "Diperbarui" },
  reworking: { en: "Re-Working", id: "Re-Working" },
  experimental: { en: "Experimental", id: "Eksperimental" },
  deprecated: { en: "Deprecated", id: "Deprecated" },
};

const enLabels: Labels = {
  nav: {
    howto: "How-to",
    recipes: "Recipes",
    guide: "Guide",
    reference: "Reference",
    changelog: "Changelog",
    feedback: "Feedback",
  },
  sidebarHowto: [
    "Rubber band at the page edges",
    "Lean behind the scroll",
    "Make a card follow a pointer",
    "Use a horizontal axis",
    "Tune the weight and curve",
    "Read the pull from React",
    "Scroll cue beside the scrollbar",
  ],
  sidebarGuide: [
    "Getting started",
    "How it works",
    "Edge preset",
    "Surface preset",
    "Drag preset",
    "Tuning",
    "React",
    "Scrolling containers",
    "Limitations",
    "Device measurement",
    "Browser support",
  ],
  sidebarRecipes: [
    "iOS-style overscroll",
    "Spring card",
    "Pull to refresh",
    "Swipe to dismiss",
    "Elastic horizontal gallery",
    "Smooth-scroll coexistence",
    "Framer Motion",
    "GSAP ScrollTrigger",
    "Next.js App Router",
  ],
  sidebarReference: ["Options", "Instance & state", "Renderers", "Utilities", "Debug overlay", "Scroll indicator"],
  outline: "On this page",
  lastUpdated: "Updated",
  prev: "Previous",
  next: "Next",
  editLink: "Edit this page on GitHub",
  footer: "Elastic scroll displacement that never touches scroll.",
};

const idLabels: Labels = {
  nav: {
    howto: "How-to",
    recipes: "Resep",
    guide: "Konsep",
    reference: "Referensi",
    changelog: "Changelog",
    feedback: "Umpan balik",
  },
  sidebarHowto: [
    "Tarikan karet di tepi halaman",
    "Miring di belakang scroll",
    "Kartu mengikuti pointer",
    "Sumbu horizontal",
    "Atur bobot dan kurvanya",
    "Baca tarikan dari React",
    "Cue scroll di samping scrollbar",
  ],
  sidebarGuide: [
    "Mulai",
    "Cara kerja",
    "Preset edge",
    "Preset surface",
    "Preset drag",
    "Penyetelan",
    "React",
    "Kontainer scroll",
    "Keterbatasan",
    "Pengukuran perangkat",
    "Dukungan browser",
  ],
  sidebarRecipes: [
    "Overscroll gaya iOS",
    "Kartu pegas",
    "Pull to refresh",
    "Swipe untuk menutup",
    "Galeri horizontal elastis",
    "Hidup berdampingan dengan smooth scroll",
    "Framer Motion",
    "GSAP ScrollTrigger",
    "Next.js App Router",
  ],
  sidebarReference: ["Opsi", "Instance & state", "Renderer", "Utilitas", "Overlay debug", "Indikator scroll"],
  outline: "Di halaman ini",
  lastUpdated: "Diperbarui",
  prev: "Sebelumnya",
  next: "Berikutnya",
  editLink: "Sunting halaman ini di GitHub",
  footer: "Perpindahan scroll elastis yang tidak pernah menyentuh scroll.",
};

function themeFor(prefix: string, labels: Labels, withPlayground = false) {
  const p = (path: string) => `${prefix}${path}`;
  const locale = prefix === "/id" ? "id" : "en";
  // Sidebar text is rendered with v-html, so the badge rides along as a
  // styled span; the accessible name of the link includes the status text.
  const withStatus = (text: string, path: string): string => {
    const status = featureStatus[path];
    return status
      ? `${text}<span class="eb-status eb-status--${status}">${featureStatusText[status][locale]}</span>`
      : text;
  };
  return {
    nav: [
      { text: labels.nav.howto, link: p("/how-to/rubber-band-at-the-edge"), activeMatch: p("/how-to/") },
      { text: labels.nav.recipes, link: p("/recipes/ios-style-overscroll"), activeMatch: p("/recipes/") },
      { text: labels.nav.guide, link: p("/guide/getting-started"), activeMatch: p("/guide/") },
      {
        text: labels.nav.reference,
        link: p("/reference/options"),
        activeMatch: p("/reference/"),
      },
      // Same-origin playground; not a docs locale page, so no prefix.
      ...(withPlayground ? [{ text: "Playground", link: playground }] : []),
      { text: labels.nav.changelog, link: `${repo}/blob/main/CHANGELOG.md` },
      { text: labels.nav.feedback, link: `${repo}/issues/new/choose` },
    ],
    sidebar: {
      [p("/how-to/")]: [
        {
          text: labels.nav.howto,
          items: [
            { text: labels.sidebarHowto[0], link: p("/how-to/rubber-band-at-the-edge") },
            { text: labels.sidebarHowto[1], link: p("/how-to/lean-behind-scroll") },
            { text: labels.sidebarHowto[2], link: p("/how-to/draggable-card") },
            { text: labels.sidebarHowto[3], link: p("/how-to/horizontal-scroll") },
            { text: labels.sidebarHowto[4], link: p("/how-to/tune-the-feel") },
            { text: labels.sidebarHowto[5], link: p("/how-to/react-without-re-renders") },
            {
              text: withStatus(labels.sidebarHowto[6], "how-to/scroll-cue"),
              link: p("/how-to/scroll-cue"),
            },
          ],
        },
      ],
      [p("/guide/")]: [
        {
          text: labels.nav.guide,
          items: [
            { text: withStatus(labels.sidebarGuide[0], "guide/getting-started"), link: p("/guide/getting-started") },
            { text: labels.sidebarGuide[1], link: p("/guide/how-it-works") },
            { text: labels.sidebarGuide[2], link: p("/guide/edge") },
            { text: labels.sidebarGuide[3], link: p("/guide/surface") },
            { text: labels.sidebarGuide[4], link: p("/guide/drag") },
            { text: labels.sidebarGuide[5], link: p("/guide/tuning") },
            { text: labels.sidebarGuide[6], link: p("/guide/react") },
            { text: labels.sidebarGuide[7], link: p("/guide/scrolling-containers") },
            { text: labels.sidebarGuide[8], link: p("/guide/limitations") },
            {
              text: withStatus(labels.sidebarGuide[9], "guide/device-measurement"),
              link: p("/guide/device-measurement"),
            },
            { text: labels.sidebarGuide[10], link: p("/guide/browser-support") },
          ],
        },
      ],
      [p("/recipes/")]: [
        {
          text: labels.nav.recipes,
          items: [
            { text: labels.sidebarRecipes[0], link: p("/recipes/ios-style-overscroll") },
            { text: labels.sidebarRecipes[1], link: p("/recipes/spring-card") },
            { text: labels.sidebarRecipes[2], link: p("/recipes/pull-to-refresh") },
            { text: labels.sidebarRecipes[3], link: p("/recipes/swipe-to-dismiss") },
            { text: labels.sidebarRecipes[4], link: p("/recipes/elastic-horizontal-gallery") },
            { text: labels.sidebarRecipes[5], link: p("/recipes/smooth-scroll-coexistence") },
            { text: labels.sidebarRecipes[6], link: p("/recipes/framer-motion") },
            { text: labels.sidebarRecipes[7], link: p("/recipes/gsap-scrolltrigger") },
            { text: labels.sidebarRecipes[8], link: p("/recipes/nextjs-app-router") },
          ],
        },
      ],
      [p("/reference/")]: [
        {
          text: labels.nav.reference,
          items: [
            { text: labels.sidebarReference[0], link: p("/reference/options") },
            { text: labels.sidebarReference[1], link: p("/reference/instance") },
            { text: labels.sidebarReference[2], link: p("/reference/renderers") },
            { text: labels.sidebarReference[3], link: p("/reference/utilities") },
            { text: labels.sidebarReference[4], link: p("/reference/debug-overlay") },
            {
              text: withStatus(labels.sidebarReference[5], "reference/scroll-indicator"),
              link: p("/reference/scroll-indicator"),
            },
          ],
        },
      ],
    },
    outline: { level: [2, 3] as [2, 3], label: labels.outline },
    lastUpdated: {
      text: labels.lastUpdated,
      formatOptions: { dateStyle: "medium", timeStyle: "short" } as Intl.DateTimeFormatOptions,
    },
    docFooter: { prev: labels.prev, next: labels.next },
    editLink: {
      pattern: `${repo}/edit/main/docs/:path`,
      text: labels.editLink,
    },
    footer: {
      message: labels.footer,
      copyright: "BSD-3-Clause · © 2026 Rhazelina Putri",
    },
  };
}

export default defineConfig({
  // The docs demonstrate the package from this repo. Alias the public entry to
  // source so a doc build never depends on a prior library build.
  vite: {
    define: {
      __PLAYGROUND_URL__: JSON.stringify(playground),
    },
    resolve: {
      alias: [
        {
          find: /^elastixbend\/scroll-indicator$/,
          replacement: fileURLToPath(new URL("../../src/scroll-indicator.ts", import.meta.url)),
        },
        {
          find: "elastixbend",
          replacement: fileURLToPath(new URL("../../src/index.ts", import.meta.url)),
        },
      ],
    },
    server: { fs: { allow: [".."] } },
  },
  title: "elastixbend",
  titleTemplate: ":title · elastixbend",
  description:
    "Elastic scroll displacement that never touches scroll. A small spring-driven offset at document edges, behind scroll velocity, or under a pointer.",
  lang: "en",
  cleanUrls: true,
  lastUpdated: true,
  // Deployment notes live next to the site, not on it.
  srcExclude: ["README.md"],
  sitemap: { hostname },

  locales: {
    root: { label: "English", lang: "en" },
    id: {
      label: "Bahasa Indonesia",
      lang: "id",
      title: "elastixbend",
      description:
        "Perpindahan scroll elastis yang tidak pernah menyentuh scroll. Offset pegas kecil di tepi dokumen, di belakang kecepatan scroll, atau di bawah pointer.",
      themeConfig: themeFor("/id", idLabels, true),
    },
  },

  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    ["meta", { name: "theme-color", content: "#f4f1ea" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: "elastixbend" }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
  ],

  transformHead({ pageData }): HeadConfig[] {
    const url = pageUrl(pageData.relativePath);
    const altUrl = pageUrl(alternatePath(pageData.relativePath));
    const isId = pageData.relativePath.startsWith("id/");
    const title = pageData.frontmatter.title ?? pageData.title;
    const isHomePage =
      pageData.relativePath === "index.md" || pageData.relativePath === "id/index.md";
    const description =
      pageData.description ||
      (isHomePage
        ? isId
          ? "Perpindahan scroll elastis yang tidak pernah menyentuh scroll. Offset pegas kecil di tepi dokumen, di belakang kecepatan scroll, atau di bawah pointer."
          : "Elastic scroll displacement that never touches scroll. A small spring-driven offset at document edges, behind scroll velocity, or under a pointer."
        : undefined);
    const image = `${hostname}/og.png`;

    const tags: HeadConfig[] = [
      ["link", { rel: "canonical", href: url }],
      ["link", { rel: "alternate", hreflang: isId ? "en" : "id", href: altUrl }],
      ["link", { rel: "alternate", hreflang: "x-default", href: isId ? altUrl : url }],
      ["meta", { property: "og:url", content: url }],
      ["meta", { property: "og:title", content: title }],
      ["meta", { property: "og:image", content: image }],
      ["meta", { property: "og:locale", content: isId ? "id_ID" : "en_US" }],
      ["meta", { name: "twitter:image", content: image }],
    ];

    if (description) {
      tags.push(["meta", { property: "og:description", content: description }]);
      tags.push(["meta", { name: "twitter:description", content: description }]);
    }

    const isHome = pageData.relativePath === "index.md" || pageData.relativePath === "id/index.md";
    const graph: Record<string, unknown>[] = [
      isHome
        ? {
            "@type": "SoftwareSourceCode",
            name: "elastixbend",
            url,
            description: description ?? undefined,
            codeRepository: repo,
            programmingLanguage: "TypeScript",
            license: "https://opensource.org/license/bsd-3-clause",
            inLanguage: isId ? "id" : "en",
            image,
          }
        : {
            "@type": "TechArticle",
            headline: title,
            url,
            description: description ?? undefined,
            inLanguage: isId ? "id" : "en",
            image,
            author: { "@type": "Person", name: "Rhazelina Putri", url: "https://github.com/rhazelina" },
            publisher: { "@type": "Organization", name: "elastixbend", url: `${hostname}/` },
            isPartOf: { "@type": "WebSite", name: "elastixbend", url: `${hostname}/` },
          },
    ];

    const segments = pageData.relativePath
      .replace(/\.md$/, "")
      .split("/")
      .filter((s) => s && s !== "index" && s !== "id");
    if (segments.length > 1) {
      const crumbs: Record<string, unknown> = {
        "@type": "BreadcrumbList",
        itemListElement: segments.map((seg, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: i === segments.length - 1 ? title : seg,
          item: `${hostname}/${isId ? "id/" : ""}${segments.slice(0, i + 1).join("/")}`,
        })),
      };
      graph.push(crumbs);
    }

    tags.push([
      "script",
      { type: "application/ld+json" },
      JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
    ]);

    return tags;
  },

  markdown: {
    lineNumbers: true,
    theme: { light: "github-light", dark: "github-dark" },
  },

  themeConfig: {
    logo: "/favicon.svg",
    siteTitle: "elastixbend",
    ...themeFor("", enLabels),
    // The playground is a same-origin build, not a docs locale page.
    nav: [
      ...themeFor("", enLabels).nav.slice(0, 4),
      { text: "Playground", link: playground },
      ...themeFor("", enLabels).nav.slice(4),
    ],

    socialLinks: [{ icon: "github", link: repo }],

    search: { provider: "local" },
  },
});
