import { defineAppConfig } from '#imports';

// The text of primary and secondary on the 10 % tint of Nuxt UI falls under 4.5:1 in light: their tonal variants read
// the soft pairs of the tokens instead
const TONAL = ['soft', 'subtle'];
const SOFT = {
  primary: 'bg-(--dk-primary-soft) text-(--dk-on-primary-soft)',
  secondary: 'bg-(--dk-secondary-soft) text-(--dk-on-secondary-soft)',
};
function tonal(slot?: string) {
  return Object.entries(SOFT)
    .map(([color, classes]) => ({ color, variant: TONAL, class: slot ? { [slot]: classes } : classes }));
}

export default defineAppConfig({
  ui: {
    button: { compoundVariants: tonal() },
    badge: { compoundVariants: tonal() },
    kbd: { compoundVariants: tonal() },
    // A description at 90 % opacity falls under 4.5:1 on a solid or tonal primary
    alert: { slots: { description: 'opacity-100' }, compoundVariants: tonal('root') },
  },
});
