import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import { h } from "vue";
import BendDemo from "./components/BendDemo.vue";
import DocStatus from "./components/DocStatus.vue";
import ScrollIndicator from "./components/ScrollIndicator.vue";
import HeroInfo from "./components/HeroInfo.vue";
import HeroProof from "./components/HeroProof.vue";
import HeroStage from "./components/HeroStage.vue";
import PlaygroundEmbed from "./components/PlaygroundEmbed.vue";
import PlaygroundLink from "./components/PlaygroundLink.vue";
import "./css/tokens.css";
import "./css/hero.css";
import "./css/doc.css";
import "./css/components.css";

/**
 * Keep the familiar VitePress navigation and search. The hero carries the
 * wordmark, tagline, actions, and contract strip; the live preset stage
 * follows it, and each doc page ends with a contextual next step.
 * BendDemo, HeroStage, and PlaygroundEmbed are registered globally so
 * authors can use them in Markdown without importing.
 */
export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("BendDemo", BendDemo);
    app.component("HeroInfo", HeroInfo);
    app.component("HeroStage", HeroStage);
    app.component("PlaygroundEmbed", PlaygroundEmbed);
    app.component("PlaygroundLink", PlaygroundLink);
  },
  Layout() {
    return h(DefaultTheme.Layout, null, {
      "home-hero-info": () => h(HeroInfo),
      "home-hero-actions-after": () => h(HeroProof),
      "home-hero-after": () => [h(HeroStage)],
      "doc-before": () => h(DocStatus),
      "layout-top": () => h(ScrollIndicator),
      "doc-after": () => h(PlaygroundLink),
    });
  },
} satisfies Theme;
