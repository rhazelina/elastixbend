type Language = "id" | "en";

interface Entry {
  id: string;
  en: string;
}

const STORAGE_KEY = "elastixbend-playground-lang";

/**
 * Playground copy is bilingual. The docs and README stay in English, while this
 * tool teaches the feel of a preset, so the reader benefits from both languages.
 * Keys hold HTML because some paragraphs contain inline code elements.
 */
const dictionary: Record<string, Entry> = {
  nav_all: { id: "semua preset", en: "all presets" },
  nav_feedback: { id: "masukan", en: "feedback" },
  feedback_long: {
    id: "Kirim masukan lewat GitHub Issues",
    en: "Send feedback via GitHub Issues",
  },
  pages_label: { id: "Halaman", en: "Pages" },
  language_label: { id: "Bahasa", en: "Language" },
  copy_link: { id: "Salin tautan", en: "Copy link" },
  copied: { id: "Tersalin", en: "Copied" },
  copy_failed: { id: "Gagal menyalin", en: "Copy failed" },

  top_edge: {
    id: "tarik di tepi atas atau bawah",
    en: "pull at the top or bottom edge",
  },
  top_surface: {
    id: "konten tertinggal dari kecepatan scroll",
    en: "content trails scroll velocity",
  },
  top_drag: {
    id: "tarik elemennya, bukan halamannya",
    en: "drag the element, not the page",
  },
  top_nested: {
    id: "galeri lokal dan halaman, masing-masing punya band",
    en: "local gallery and page, each with its own band",
  },
  top_framer: {
    id: "Framer Motion menganimasi anak, band memakai CSS variable",
    en: "Framer Motion animates the child, the band uses a CSS variable",
  },
  top_gsap: {
    id: "ScrollTrigger menganimasi konten, surface membaca scroll",
    en: "ScrollTrigger animates content, surface reads scroll",
  },
  top_lenis: {
    id: "Lenis memiliki scroll, surface membaca kecepatannya",
    en: "Lenis owns scroll, surface reads its velocity",
  },

  edge_h1: {
    id: "Gulir sampai atas, lalu terus gulir",
    en: "Scroll to the top, then keep scrolling",
  },
  edge_lede: {
    id: "Konten tertarik ke bawah dengan tahanan, lalu memantul balik saat gestur berhenti. Scroll tetap native: tidak ada posisi scroll yang ditulis oleh library ini.",
    en: "Content is pulled down with resistance, then springs back when the gesture stops. Scrolling stays native: this library never writes scroll position.",
  },
  edge_note: {
    id: 'Elemen <code>.topbar</code> sengaja berada di luar <code>#stage</code>. Wrapper yang ditransform menjadi containing block, jadi elemen fixed di dalamnya akan ikut bergeser.',
    en: 'The <code>.topbar</code> element sits outside <code>#stage</code> on purpose. The transformed wrapper becomes a containing block, so fixed elements inside it move with the band.',
  },
  edge_mid: {
    id: "Bagian tengah. Di sini tidak ada efek sama sekali.",
    en: "Middle of the page. There is no effect here.",
  },
  edge_bottom: {
    id: "Ujung bawah. Terus gulir ke bawah untuk melihat tarikan.",
    en: "Bottom of the page. Keep scrolling down to see the pull.",
  },

  surface_h1: {
    id: "Gulir cepat, lalu berhenti",
    en: "Scroll fast, then stop",
  },
  surface_lede: {
    id: "Konten tertinggal sedikit di belakang arah gulir dan menyusul beberapa saat kemudian. Tidak ada gestur yang ditahan: scroll tetap native, jadi trackpad, roda mouse, keyboard, dan scrollbar semuanya terasa sama.",
    en: "Content trails slightly behind the scroll direction and catches up a moment later. No gesture is held: scrolling stays native, so trackpad, mouse wheel, keyboard, and scrollbar all feel the same.",
  },
  surface_note: {
    id: "Preset ini membaca kecepatan scroll, bukan gestur. Itu sebabnya ia bekerja sama untuk semua jalur input, dan tidak pernah memanggil <code>preventDefault</code>.",
    en: "This preset reads scroll velocity, not gestures. That is why it behaves the same for every input path, and never calls <code>preventDefault</code>.",
  },
  surface_mid1: {
    id: "Gulir naik-turun di sini dengan cepat untuk melihat efeknya.",
    en: "Scroll up and down quickly here to see the effect.",
  },
  surface_mid2: {
    id: "Makin cepat gulirnya, makin jauh tarikan yang terbentuk.",
    en: "The faster you scroll, the further the band travels.",
  },

  drag_h1: {
    id: "Tarik kartu di bawah",
    en: "Drag the card below",
  },
  drag_lede: {
    id: "Elemen mengikuti pointer 1:1, lalu memantul balik saat dilepas. Mouse, jari, dan pen lewat jalur yang sama.",
    en: "The element follows the pointer 1:1, then springs back on release. Mouse, finger, and pen take the same path.",
  },
  drag_note1: {
    id: 'Halaman ini memberi <code>touch-action: none</code> pada kartu. Itu keputusan CSS halaman, bukan library: library tidak pernah menulis <code>touch-action</code> dan tidak pernah memanggil <code>preventDefault</code>.',
    en: 'This page declares <code>touch-action: none</code> on the card. That is a CSS decision made by the page, not the library: it never writes <code>touch-action</code> and never calls <code>preventDefault</code>.',
  },
  drag_card: { id: "tarik saya", en: "drag me" },
  drag_card_hint: {
    id: "ke atas atau ke bawah",
    en: "up or down",
  },
  drag_note2: {
    id: "Konsekuensinya jujur: selama jari berada di kartu, halaman tidak ikut tergulir. Di luar kartu, scroll tetap native sepenuhnya.",
    en: "The trade is honest: while a finger is on the card, the page does not scroll. Outside the card, scrolling stays fully native.",
  },

  edgex_h1: {
    id: "Gulir ke kiri, lalu terus gulir",
    en: "Scroll left, then keep scrolling",
  },
  edgex_lede: {
    id: "Sumbu horizontal. Konten tertarik ke kanan dengan tahanan, lalu memantul balik saat gestur berhenti. Scroll tetap native.",
    en: "Horizontal axis. Content is pulled right with resistance, then springs back when the gesture stops. Scrolling stays native.",
  },
  edgex_note: {
    id: "Untuk menggeser ke kiri di desktop: <code>Shift</code> + roda mouse, trackpad dua jari, atau scrollbar bawah.",
    en: "To scroll left on desktop: <code>Shift</code> plus mouse wheel, a two-finger trackpad, or the bottom scrollbar.",
  },
  edgex_mid: {
    id: "Bagian tengah. Di sini tidak ada efek.",
    en: "Middle of the rail. There is no effect here.",
  },
  edgex_near: { id: "Hampir ujung kanan.", en: "Almost at the right end." },
  edgex_end_h2: { id: "Ujung kanan", en: "Right end" },
  edgex_end_p: {
    id: "Terus gulir ke kanan untuk melihat tarikan ke arah sebaliknya.",
    en: "Keep scrolling right to see the band pull in the opposite direction.",
  },

  nested_h1: { id: "Dua scroller, satu gestur", en: "Two scrollers, one gesture" },
  nested_lede: {
    id: "Gulir galeri sampai ujungnya, lalu terus gulir ke samping. Hanya band galeri yang bergerak. Di luar galeri, band halaman yang bekerja.",
    en: "Scroll the gallery to its end, then keep scrolling sideways. Only the gallery band moves. Outside the gallery, the page band takes over.",
  },
  nested_note: {
    id: 'Galeri memakai <code>scroller: "self"</code>. Transform menimpa elemen viewport-nya sendiri, sehingga <code>scrollWidth</code> tidak ikut membesar saat tarikan berjalan.',
    en: 'The gallery uses <code>scroller: "self"</code>. The transform applies to the viewport itself, so <code>scrollWidth</code> does not grow while the band moves.',
  },
  nested_bottom: {
    id: "Ujung halaman. Gulir ke bawah untuk band halaman.",
    en: "Bottom of the page. Scroll down for the page band.",
  },

  framer_h1: { id: "Dua transform, satu halaman", en: "Two transforms, one page" },
  framer_lede: {
    id: "Band menulis <code>--bend-pull</code> pada kartu. Framer Motion bebas menganimasi elemen di dalamnya tanpa saling menimpa.",
    en: "The band writes <code>--bend-pull</code> on the card. Framer Motion can animate an element inside it without overwriting the same property.",
  },
  gsap_h1: {
    id: "ScrollTrigger dan band berdampingan",
    en: "ScrollTrigger and the band side by side",
  },
  gsap_lede: {
    id: "GSAP memakai <code>transform</code> pada kotak. Band menulis <code>--bend-pull</code> pada wrapper, lalu CSS yang menyusunnya.",
    en: "GSAP uses <code>transform</code> on the box. The band writes <code>--bend-pull</code> on the wrapper, and CSS composes them.",
  },
  lenis_h1: {
    id: "Lenis di halaman, band di atasnya",
    en: "Lenis on the page, the band above it",
  },
  lenis_lede: {
    id: "Lenis menggerakkan posisi scroll. <code>surface</code> hanya membaca posisi itu lewat event scroll, jadi tidak ada dua pihak yang menulis transform yang sama.",
    en: "Lenis animates scroll position. <code>surface</code> only reads that position through scroll events, so no two parties write the same transform.",
  },
  bottom_page: { id: "Ujung halaman.", en: "Bottom of the page." },

  top_indicator: {
    id: "pil elastis mengikuti scroll, lalu menghilang",
    en: "an elastic pill follows scroll, then fades",
  },
  indicator_h1: { id: "Gulir cepat, pill-nya memanjang", en: "Scroll fast, the pill stretches" },
  indicator_lede: {
    id: "Pill transparan di tepi kanan mengikuti posisi scroll. Makin cepat gulirnya, makin panjang pill dan makin tertinggal lingkaran di dalamnya. Berhenti sebentar, pill memudar. Scrollbar native tidak disentuh dan tetap bisa dipakai seperti biasa.",
    en: "A translucent pill at the right edge follows scroll position. The faster you scroll, the longer the pill and the further its inner dot trails. Pause briefly and the pill fades. The native scrollbar is untouched and keeps working as always.",
  },
  indicator_note: {
    id: "Panel di bawah punya indikatornya sendiri. Keduanya hanya membaca posisi scroll; tidak ada yang menulis posisi scroll atau menahan gestur.",
    en: "The panel below has its own indicator. Both only read scroll position; neither writes scroll position or holds a gesture.",
  },
  indicator_panel: { id: "Panel lokal. Gulir di sini.", en: "Local panel. Scroll here." },
  indicator_panel_end: { id: "Ujung panel.", en: "End of the panel." },
  indicator_mid: {
    id: "Bagian tengah halaman. Gulir cepat ke atas dan ke bawah.",
    en: "Middle of the page. Scroll quickly up and down.",
  },
  indicator_bottom: {
    id: "Ujung bawah. Terus gulir untuk melihat cue tarikan edge.",
    en: "Bottom of the page. Keep scrolling to see the edge-pull cue.",
  },

  hub_lede: {
    id: "Tiga preset, satu inti. Tidak ada yang menulis posisi scroll, dan tidak ada yang memanggil <code>preventDefault</code> pada gestur scroll.",
    en: "Three presets, one core. Nothing writes scroll position, and nothing calls <code>preventDefault</code> on a scroll gesture.",
  },
  hub_edge: {
    id: "Tarikan karet di tepi atas dan bawah dokumen. Wheel dan sentuh.",
    en: "Rubber band at the top and bottom edges of the document. Wheel and touch.",
  },
  hub_edgex: {
    id: "Tarikan yang sama di sumbu horizontal. Satu preset, sumbu lain.",
    en: "The same pull on the horizontal axis. One preset, another axis.",
  },
  hub_surface: {
    id: "Konten tertinggal dari kecepatan scroll lalu menyusul.",
    en: "Content trails scroll velocity and catches up.",
  },
  hub_drag: {
    id: 'Elemen mengikuti pointer 1:1 lalu memantul. Butuh <code>touch-action: none</code> dari CSS halaman.',
    en: 'An element follows the pointer 1:1 and springs back. It needs <code>touch-action: none</code> from the page CSS.',
  },
  hub_nested: {
    id: 'Galeri horizontal dengan <code>scroller: "self"</code> berdampingan dengan band halaman.',
    en: 'A horizontal gallery with <code>scroller: "self"</code> alongside the page band.',
  },
  hub_lenis: {
    id: "Lenis memiliki scroll, <code>surface</code> membaca kecepatannya.",
    en: "Lenis owns scroll, <code>surface</code> reads its velocity.",
  },
  hub_framer: {
    id: "Band memakai CSS variable, Framer Motion menganimasi anaknya.",
    en: "The band uses a CSS variable, Framer Motion animates the child.",
  },
  hub_gsap: {
    id: "ScrollTrigger menganimasi konten, band tetap membaca scroll.",
    en: "ScrollTrigger animates content, the band keeps reading scroll.",
  },
  hub_indicator: {
    id: "Pill elastis transparan mengikuti posisi scroll lalu memudar. Pendamping native scrollbar, bukan penggantinya.",
    en: "A transient elastic pill follows scroll position, then fades. A companion to the native scrollbar, never a replacement.",
  },
  hub_why_h2: { id: "Kenapa tiga", en: "Why three" },
  hub_why: {
    id: 'Semuanya memakai pegas dan renderer yang sama. Bedanya hanya target: <code>edge</code> membaca gestur di tepi dokumen, <code>surface</code> membaca kecepatan scroll, <code>drag</code> mengikuti pointer di dalam elemennya sendiri. Sumbu dipilih lewat <code>axis: "x"</code>. Tidak ada preset yang menulis posisi scroll. <code>drag</code> satu-satunya yang menahan gestur, dan itu hanya bisa karena halaman menyerahkan area kecil lewat <code>touch-action: none</code>.',
    en: 'All three use the same spring and renderer. Only the target differs: <code>edge</code> reads gestures at document edges, <code>surface</code> reads scroll velocity, and <code>drag</code> follows a pointer inside its own element. The axis is chosen with <code>axis: "x"</code>. No preset writes scroll position. <code>drag</code> is the only one that holds a gesture, and it can do so only because the page gives up a small area with <code>touch-action: none</code>.',
  },
  hub_note: {
    id: "Halaman ini bagian dari playground. Pengukuran dan batas ukuran ada di <code>README.md</code>. Punya kasus pakai atau saran?",
    en: "This page is part of the playground. Measurements and size budgets live in <code>README.md</code>. Have a use case or a suggestion?",
  },
};

const titles: Record<string, Entry> = {
  "drag.html": { id: "elastixbend · drag", en: "elastixbend · drag" },
  "edge.html": { id: "elastixbend · edge", en: "elastixbend · edge" },
  "edge-x.html": { id: "elastixbend · edge x", en: "elastixbend · edge x" },
  "surface.html": { id: "elastixbend · surface", en: "elastixbend · surface" },
  "nested.html": {
    id: "elastixbend · nested scroller",
    en: "elastixbend · nested scroller",
  },
  "scroll-indicator.html": {
    id: "elastixbend · scroll indicator",
    en: "elastixbend · scroll indicator",
  },
  "index.html": {
    id: "elastixbend playground",
    en: "elastixbend playground",
  },
  "interop-framer.html": {
    id: "elastixbend · interop Framer Motion",
    en: "elastixbend · interop Framer Motion",
  },
  "interop-gsap.html": {
    id: "elastixbend · interop GSAP ScrollTrigger",
    en: "elastixbend · interop GSAP ScrollTrigger",
  },
  "interop-lenis.html": {
    id: "elastixbend · interop Lenis",
    en: "elastixbend · interop Lenis",
  },
};

let language: Language = "id";

function readInitialLanguage(): Language {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (fromUrl === "id" || fromUrl === "en") return fromUrl;
  try {
    if (localStorage.getItem(STORAGE_KEY) === "en") return "en";
  } catch {
    // Storage can be unavailable in private mode. The default is still valid.
  }
  return "id";
}

function translate(key: string): string | undefined {
  return dictionary[key]?.[language];
}

const languageListeners = new Set<(language: Language) => void>();

/**
 * Elements created after initI18n() ran miss the one-time apply(), so they
 * subscribe here and re-render themselves on every language change.
 */
export function onLanguageChange(callback: (language: Language) => void): void {
  languageListeners.add(callback);
}

function apply(): void {
  document.documentElement.lang = language;

  for (const node of document.querySelectorAll<HTMLElement>("[data-i18n]")) {
    const key = node.dataset.i18n;
    if (!key) continue;
    const value = translate(key);
    if (value !== undefined) node.innerHTML = value;
  }

  for (const node of document.querySelectorAll<HTMLElement>("[data-i18n-aria]")) {
    const key = node.dataset.i18nAria;
    if (!key) continue;
    const value = translate(key);
    if (value !== undefined) node.setAttribute("aria-label", value);
  }

  const page = location.pathname.split("/").pop() ?? "index.html";
  const title = titles[page]?.[language];
  if (title) document.title = title;

  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-lang-choice]")) {
    const chosen = button.dataset.langChoice === language;
    button.setAttribute("aria-pressed", String(chosen));
    button.classList.toggle("is-active", chosen);
  }

  for (const callback of languageListeners) callback(language);
}

function setLanguage(next: Language): void {
  language = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // A blocked storage still allows the current page to switch language.
  }
  apply();
}

function installToggle(): void {
  const group = document.createElement("div");
  group.className = "lang-toggle";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", translate("language_label") ?? "Language");

  for (const choice of ["id", "en"] as const) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.langChoice = choice;
    button.textContent = choice.toUpperCase();
    button.setAttribute("aria-label", choice === "id" ? "Bahasa Indonesia" : "English");
    button.addEventListener("click", () => setLanguage(choice));
    group.append(button);
  }

  const topbar = document.querySelector<HTMLElement>(".topbar");
  if (topbar) {
    topbar.append(group);
    return;
  }

  const axisNav = document.querySelector<HTMLElement>(".axis-nav");
  if (axisNav) {
    const item = document.createElement("li");
    item.append(group);
    axisNav.append(item);
    return;
  }

  document.body.append(group);
}

/** Called once from the shared playground harness. */
export function initI18n(): void {
  language = readInitialLanguage();
  installToggle();
  apply();
}

export function t(key: string): string {
  return translate(key) ?? key;
}
