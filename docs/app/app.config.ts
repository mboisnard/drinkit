import { defineAppConfig } from '#imports';

// The tiles of the folders: a section takes a topic hue, never a drink family color, which always means a family
const tiles: Record<string, string> = {
  primary: 'bg-(--dk-primary-soft) text-(--dk-on-primary-soft)',
  secondary: 'bg-(--dk-secondary-soft) text-(--dk-on-secondary-soft)',
  neutral: 'bg-elevated text-toned',
  rosewood: 'bg-(--topic-rosewood-soft) text-(--topic-rosewood-ink)',
  plum: 'bg-(--topic-plum-soft) text-(--topic-plum-ink)',
  cognac: 'bg-(--topic-cognac-soft) text-(--topic-cognac-ink)',
  olive: 'bg-(--topic-olive-soft) text-(--topic-olive-ink)',
  night: 'bg-(--topic-night-soft) text-(--topic-night-ink)',
  verdigris: 'bg-(--topic-verdigris-soft) text-(--topic-verdigris-ink)',
};

// The text of primary on the 10 % tint of Nuxt UI falls under 4.5:1 in light: the tonal variants read the soft pairs of
// the tokens, as the layer of the design system does
const tonal = ['primary', 'secondary'].map((color) => ({ color, variant: ['soft', 'subtle'], class: tiles[color] }));

// A ## heading's emoji gives its icon, its folder gives the tile
const headingIcons: Record<string, string> = {
  '📚': 'i-lucide-book-open',
  '🎓': 'i-lucide-graduation-cap',
  '🧭': 'i-lucide-compass',
  '🎯': 'i-lucide-target',
  '🗺️': 'i-lucide-map',
  '🛣️': 'i-lucide-route',
  '🛤️': 'i-lucide-route',
  '🌐': 'i-lucide-globe',
  '⚙️': 'i-lucide-settings-2',
  '🛠️': 'i-lucide-wrench',
  '🔧': 'i-lucide-wrench',
  '🧰': 'i-lucide-toolbox',
  '🩹': 'i-lucide-bandage',
  '🍷': 'i-lucide-wine',
  '🔌': 'i-lucide-plug',
  '🖥️': 'i-lucide-monitor',
  '🧑‍💻': 'i-lucide-monitor',
  '➕': 'i-lucide-circle-plus',
  '🧩': 'i-lucide-puzzle',
  '🗂️': 'i-lucide-folder',
  '📁': 'i-lucide-folder',
  '🏷️': 'i-lucide-tag',
  '🧱': 'i-lucide-layers',
  '🔗': 'i-lucide-link',
  '📌': 'i-lucide-pin',
  '📦': 'i-lucide-package',
  '🗄️': 'i-lucide-database',
  '🔁': 'i-lucide-repeat',
  '🔄': 'i-lucide-repeat',
  '♻️': 'i-lucide-repeat',
  '🚀': 'i-lucide-rocket',
  '🔀': 'i-lucide-git-merge',
  '⚡': 'i-lucide-zap',
  '🚦': 'i-lucide-traffic-cone',
  '🔍': 'i-lucide-search',
  '🔎': 'i-lucide-search',
  '🧐': 'i-lucide-search',
  '🩺': 'i-lucide-stethoscope',
  '🧪': 'i-lucide-flask-conical',
  '✅': 'i-lucide-circle-check',
  '🔢': 'i-lucide-hash',
  '🔒': 'i-lucide-lock',
  '🔓': 'i-lucide-lock-open',
  '🛡️': 'i-lucide-shield',
  '🔑': 'i-lucide-key-round',
  '🍪': 'i-lucide-cookie',
  '🙈': 'i-lucide-eye-off',
  '⚖️': 'i-lucide-scale',
  '🪙': 'i-lucide-coins',
  '🧮': 'i-lucide-calculator',
  '📈': 'i-lucide-chart-line',
  '📏': 'i-lucide-ruler',
  '✂️': 'i-lucide-scissors',
  '🚧': 'i-lucide-triangle-alert',
  '🗣️': 'i-lucide-message-square',
  '🪨': 'i-lucide-message-square',
  '🤖': 'i-lucide-bot',
  '🪝': 'i-lucide-webhook',
  '🧑‍⚖️': 'i-lucide-gavel',
  '📜': 'i-lucide-scroll-text',
  '📝': 'i-lucide-notebook-pen',
  '🧾': 'i-lucide-receipt',
  '📋': 'i-lucide-clipboard-list',
  '🔤': 'i-lucide-type',
  '🐘': 'i-lucide-box',
  '🐇': 'i-lucide-rabbit',
  '📬': 'i-lucide-mail',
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
