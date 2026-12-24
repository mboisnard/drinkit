import { defineAppConfig } from '#imports';

// The tiles of the folders and the ## headings: a drink family color always means a family, so none is here
const tiles: Record<string, string> = {
  primary: 'bg-(--dk-primary-soft) text-(--dk-on-primary-soft)',
  secondary: 'bg-(--dk-secondary-soft) text-(--dk-on-secondary-soft)',
  neutral: 'bg-elevated text-toned',
};

// The text of primary on the 10 % tint of Nuxt UI falls under 4.5:1 in light: the tonal variants read the soft pairs of
// the tokens, as the layer of the design system does
const tonal = ['primary', 'secondary'].map((color) => ({ color, variant: ['soft', 'subtle'], class: tiles[color] }));

// A ## heading's emoji gives its icon and tile: secondary explains and checks, primary builds, neutral records
const headingIcons: Record<string, { icon: string; tile: string }> = {
  '📚': { icon: 'i-lucide-book-open', tile: 'secondary' },
  '🎓': { icon: 'i-lucide-graduation-cap', tile: 'secondary' },
  '🧭': { icon: 'i-lucide-compass', tile: 'secondary' },
  '🎯': { icon: 'i-lucide-target', tile: 'secondary' },
  '🗺️': { icon: 'i-lucide-map', tile: 'secondary' },
  '🛣️': { icon: 'i-lucide-route', tile: 'secondary' },
  '🛤️': { icon: 'i-lucide-route', tile: 'secondary' },
  '🌐': { icon: 'i-lucide-globe', tile: 'secondary' },
  '⚙️': { icon: 'i-lucide-settings-2', tile: 'primary' },
  '🛠️': { icon: 'i-lucide-wrench', tile: 'primary' },
  '🔧': { icon: 'i-lucide-wrench', tile: 'primary' },
  '🧰': { icon: 'i-lucide-toolbox', tile: 'primary' },
  '🩹': { icon: 'i-lucide-bandage', tile: 'primary' },
  '🍷': { icon: 'i-lucide-wine', tile: 'primary' },
  '🔌': { icon: 'i-lucide-plug', tile: 'primary' },
  '🖥️': { icon: 'i-lucide-monitor', tile: 'primary' },
  '🧑‍💻': { icon: 'i-lucide-monitor', tile: 'primary' },
  '➕': { icon: 'i-lucide-circle-plus', tile: 'primary' },
  '🧩': { icon: 'i-lucide-puzzle', tile: 'secondary' },
  '🗂️': { icon: 'i-lucide-folder', tile: 'secondary' },
  '📁': { icon: 'i-lucide-folder', tile: 'secondary' },
  '🏷️': { icon: 'i-lucide-tag', tile: 'secondary' },
  '🧱': { icon: 'i-lucide-layers', tile: 'secondary' },
  '🔗': { icon: 'i-lucide-link', tile: 'secondary' },
  '📌': { icon: 'i-lucide-pin', tile: 'secondary' },
  '📦': { icon: 'i-lucide-package', tile: 'secondary' },
  '🗄️': { icon: 'i-lucide-database', tile: 'secondary' },
  '🔁': { icon: 'i-lucide-repeat', tile: 'primary' },
  '🔄': { icon: 'i-lucide-repeat', tile: 'primary' },
  '♻️': { icon: 'i-lucide-repeat', tile: 'primary' },
  '🚀': { icon: 'i-lucide-rocket', tile: 'primary' },
  '🔀': { icon: 'i-lucide-git-merge', tile: 'primary' },
  '⚡': { icon: 'i-lucide-zap', tile: 'primary' },
  '🚦': { icon: 'i-lucide-traffic-cone', tile: 'primary' },
  '🔍': { icon: 'i-lucide-search', tile: 'secondary' },
  '🔎': { icon: 'i-lucide-search', tile: 'secondary' },
  '🧐': { icon: 'i-lucide-search', tile: 'secondary' },
  '🩺': { icon: 'i-lucide-stethoscope', tile: 'secondary' },
  '🧪': { icon: 'i-lucide-flask-conical', tile: 'secondary' },
  '✅': { icon: 'i-lucide-circle-check', tile: 'secondary' },
  '🔢': { icon: 'i-lucide-hash', tile: 'secondary' },
  '🔒': { icon: 'i-lucide-lock', tile: 'primary' },
  '🔓': { icon: 'i-lucide-lock-open', tile: 'primary' },
  '🛡️': { icon: 'i-lucide-shield', tile: 'primary' },
  '🔑': { icon: 'i-lucide-key-round', tile: 'primary' },
  '🍪': { icon: 'i-lucide-cookie', tile: 'primary' },
  '🙈': { icon: 'i-lucide-eye-off', tile: 'primary' },
  '⚖️': { icon: 'i-lucide-scale', tile: 'neutral' },
  '🪙': { icon: 'i-lucide-coins', tile: 'neutral' },
  '🧮': { icon: 'i-lucide-calculator', tile: 'neutral' },
  '📈': { icon: 'i-lucide-chart-line', tile: 'neutral' },
  '📏': { icon: 'i-lucide-ruler', tile: 'neutral' },
  '✂️': { icon: 'i-lucide-scissors', tile: 'neutral' },
  '🚧': { icon: 'i-lucide-triangle-alert', tile: 'neutral' },
  '🗣️': { icon: 'i-lucide-message-square', tile: 'primary' },
  '🪨': { icon: 'i-lucide-message-square', tile: 'primary' },
  '🤖': { icon: 'i-lucide-bot', tile: 'primary' },
  '🪝': { icon: 'i-lucide-webhook', tile: 'primary' },
  '🧑‍⚖️': { icon: 'i-lucide-gavel', tile: 'primary' },
  '📜': { icon: 'i-lucide-scroll-text', tile: 'neutral' },
  '📝': { icon: 'i-lucide-notebook-pen', tile: 'neutral' },
  '🧾': { icon: 'i-lucide-receipt', tile: 'neutral' },
  '📋': { icon: 'i-lucide-clipboard-list', tile: 'neutral' },
  '🔤': { icon: 'i-lucide-type', tile: 'neutral' },
  '🐘': { icon: 'i-lucide-box', tile: 'neutral' },
  '🐇': { icon: 'i-lucide-rabbit', tile: 'neutral' },
  '📬': { icon: 'i-lucide-mail', tile: 'neutral' },
};

export default defineAppConfig({
  header: {
    title: 'DrinkIt',
    logo: {
      light: '/drinkit/brand/logo.svg',
      dark: '/drinkit/brand/logo-dark.svg',
      alt: 'DrinkIt',
      favicon: '/drinkit/brand/symbol.svg',
    },
  },
  github: {
    url: 'https://github.com/mboisnard/drinkit',
    branch: 'master',
    rootDir: 'docs',
  },
  navigation: {
    sub: 'header',
  },
  tiles,
  headingIcons,
  ui: {
    colors: {
      primary: 'cognac',
      secondary: 'night',
      neutral: 'oak',
    },
    button: { compoundVariants: tonal },
    badge: { compoundVariants: tonal },
    kbd: { compoundVariants: tonal },
    pageHeader: {
      slots: {
        title: 'font-extrabold tracking-tight',
      },
    },
    pageHero: {
      slots: {
        title: 'font-extrabold tracking-tight',
      },
    },
    pageSection: {
      slots: {
        headline: 'text-xs font-mono uppercase tracking-wider text-primary',
        title: 'font-extrabold tracking-tight',
      },
      variants: {
        orientation: {
          vertical: { headline: 'justify-start', title: 'text-left', description: 'text-left' },
        },
      },
    },
    pageCard: {
      slots: {
        leadingIcon: 'size-9 shrink-0 rounded-lg p-2',
      },
    },
    prose: {
      h1: { slots: { base: 'font-extrabold tracking-tight' } },
      h2: { slots: { base: 'font-extrabold tracking-tight' } },
      h3: { slots: { base: 'font-bold tracking-tight' } },
    },
  },
});
