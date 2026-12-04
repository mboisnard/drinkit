// The color mode of Nuxt UI reads the helper that the server writes into each page, and Storybook renders none
const root = document.documentElement;

Object.assign(window, {
  __NUXT_COLOR_MODE__: {
    preference: 'light',
    value: 'light',
    getColorScheme: () => 'light',
    addColorScheme: (scheme: string) => {
      root.classList.add(scheme);
    },
    removeColorScheme: (scheme: string) => {
      root.classList.remove(scheme);
    },
  },
});
