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

export default defineConfig({
  // The docs demonstrate the package from this repo. Alias the public entry to
  // source so a doc build never depends on a prior library build.
  vite: {
    define: {
      __PLAYGROUND_URL__: JSON.stringify(playground),
    },
    resolve: {
      alias: {
        elastixbend: fileURLToPath(new URL("../../src/index.ts", import.meta.url)),
      },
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

  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    ["meta", { name: "theme-color", content: "#f4f1ea" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: "elastixbend" }],
    ["meta", { name: "twitter:card", content: "summary" }],
  ],

  transformHead({ pageData }): HeadConfig[] {
    const url = pageUrl(pageData.relativePath);
    const title = pageData.frontmatter.title ?? pageData.title;

    const tags: HeadConfig[] = [
      ["link", { rel: "canonical", href: url }],
      ["meta", { property: "og:url", content: url }],
      ["meta", { property: "og:title", content: title }],
    ];

    if (pageData.description) {
      tags.push([
        "meta",
        { property: "og:description", content: pageData.description },
      ]);
    }

    return tags;
  },

  markdown: {
    lineNumbers: true,
    theme: { light: "github-light", dark: "github-dark" },
  },

  themeConfig: {
    logo: "/favicon.svg",
    siteTitle: "elastixbend",

    nav: [
      { text: "How-to", link: "/how-to/rubber-band-at-the-edge", activeMatch: "/how-to/" },
      { text: "Recipes", link: "/recipes/ios-style-overscroll", activeMatch: "/recipes/" },
      { text: "Guide", link: "/guide/getting-started", activeMatch: "/guide/" },
      {
        text: "Reference",
        link: "/reference/options",
        activeMatch: "/reference/",
      },
      { text: "Playground", link: playground },
      { text: "Changelog", link: `${repo}/blob/main/CHANGELOG.md` },
      { text: "Feedback", link: `${repo}/issues/new/choose` },
    ],

    sidebar: {
      "/how-to/": [
        {
          text: "How-to",
          items: [
            { text: "Rubber band at the page edges", link: "/how-to/rubber-band-at-the-edge" },
            { text: "Lean behind the scroll", link: "/how-to/lean-behind-scroll" },
            { text: "Make a card follow a pointer", link: "/how-to/draggable-card" },
            { text: "Use a horizontal axis", link: "/how-to/horizontal-scroll" },
            { text: "Tune the weight and curve", link: "/how-to/tune-the-feel" },
            { text: "Read the pull from React", link: "/how-to/react-without-re-renders" },
          ],
        },
      ],
      "/guide/": [
        {
          text: "Guide",
          items: [
            { text: "Getting started", link: "/guide/getting-started" },
            { text: "How it works", link: "/guide/how-it-works" },
            { text: "Edge preset", link: "/guide/edge" },
            { text: "Surface preset", link: "/guide/surface" },
            { text: "Drag preset", link: "/guide/drag" },
            { text: "Tuning", link: "/guide/tuning" },
            { text: "React", link: "/guide/react" },
            { text: "Scrolling containers", link: "/guide/scrolling-containers" },
            { text: "Limitations", link: "/guide/limitations" },
            { text: "Device measurement", link: "/guide/device-measurement" },
          ],
        },
      ],
      "/recipes/": [
        {
          text: "Recipes",
          items: [
            { text: "iOS-style overscroll", link: "/recipes/ios-style-overscroll" },
            { text: "Spring card", link: "/recipes/spring-card" },
            { text: "Pull to refresh", link: "/recipes/pull-to-refresh" },
            { text: "Swipe to dismiss", link: "/recipes/swipe-to-dismiss" },
            { text: "Elastic horizontal gallery", link: "/recipes/elastic-horizontal-gallery" },
            { text: "Smooth-scroll coexistence", link: "/recipes/smooth-scroll-coexistence" },
            { text: "Framer Motion", link: "/recipes/framer-motion" },
            { text: "GSAP ScrollTrigger", link: "/recipes/gsap-scrolltrigger" },
            { text: "Next.js App Router", link: "/recipes/nextjs-app-router" },
          ],
        },
      ],
      "/reference/": [
        {
          text: "Reference",
          items: [
            { text: "Options", link: "/reference/options" },
            { text: "Instance & state", link: "/reference/instance" },
            { text: "Renderers", link: "/reference/renderers" },
            { text: "Utilities", link: "/reference/utilities" },
            { text: "Debug overlay", link: "/reference/debug-overlay" },
          ],
        },
      ],
    },

    socialLinks: [{ icon: "github", link: repo }],

    editLink: {
      pattern: `${repo}/edit/main/docs/:path`,
      text: "Edit this page on GitHub",
    },

    search: { provider: "local" },

    outline: { level: [2, 3], label: "On this page" },

    lastUpdated: {
      text: "Updated",
      formatOptions: { dateStyle: "medium", timeStyle: "short" },
    },

    docFooter: { prev: "Previous", next: "Next" },

    footer: {
      message: "Elastic scroll displacement that never touches scroll.",
      copyright: "BSD-3-Clause · © 2026 Rhazelina Putri",
    },
  },
});
