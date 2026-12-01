type Rgb = [number, number, number];

const MINIMUM_CONTRAST = { 'text': 4.5, 'non-text': 3, 'none': 0 };

// Machado, Oliveira and Fernandes 2009, severity 1, applied to linear sRGB
const COLOR_BLINDNESS: Record<string, number[]> = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};

export interface ModeValue { value: string; aliasOf?: string }
export interface BuiltToken {
  type: string;
  cssVariable: string;
  description?: string;
  useFor?: string;
  doNotUseFor?: string;
  pairWith?: string[];
  contrast?: keyof typeof MINIMUM_CONTRAST;
  light: ModeValue;
  dark: ModeValue;
}
export type Theme = 'light' | 'dark';
export const THEMES: Theme[] = ['light', 'dark'];

function linearRgbOf(hex: string): Rgb {
  return [1, 3, 5].map((i) => {
    const channel = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.040_45 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
}

export function luminanceOf(hex: string): number {
  const [r, g, b] = linearRgbOf(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastOf(a: string, b: string): number {
  const [lighter, darker] = [luminanceOf(a), luminanceOf(b)].sort((x, y) => y - x) as [number, number];
  return (lighter + 0.05) / (darker + 0.05);
}

/** A color laid at an opacity over a background, blended in sRGB as browsers do */
export function tintOf(color: string, background: string, opacity: number): string {
  return `#${[1, 3, 5].map((i) => {
    const [over, under] = [color, background].map((hex) => Number.parseInt(hex.slice(i, i + 2), 16));
    return Math.round(over * opacity + under * (1 - opacity)).toString(16).padStart(2, '0');
  }).join('')}`;
}

export function contrastFailures(tokens: Record<string, BuiltToken>): string[] {
  return Object.entries(tokens).flatMap(([id, token]) => THEMES.flatMap((theme) => (token.pairWith ?? [])
    .flatMap((background) => {
      const minimum = MINIMUM_CONTRAST[token.contrast ?? 'text'];
      const ratio = contrastOf(token[theme].value, tokens[background][theme].value);
      return ratio < minimum ? [`${id} on ${background} in ${theme}: ${ratio.toFixed(2)}:1, under ${String(minimum)}:1`] : [];
    })));
}

function oklabOf([r, g, b]: Rgb): Rgb {
  const l = Math.cbrt(0.412_221_470_8 * r + 0.536_332_536_3 * g + 0.051_445_992_9 * b);
  const m = Math.cbrt(0.211_903_498_2 * r + 0.680_699_545_1 * g + 0.107_396_956_6 * b);
  const s = Math.cbrt(0.088_302_461_9 * r + 0.281_718_837_6 * g + 0.629_978_700_5 * b);
  return [
    0.210_454_255_3 * l + 0.793_617_785 * m - 0.004_072_046_8 * s,
    1.977_998_495_1 * l - 2.428_592_205 * m + 0.450_593_709_9 * s,
    0.025_904_037_1 * l + 0.782_771_766_2 * m - 0.808_675_766 * s,
  ];
}

function simulated(hex: string, matrix: number[]): Rgb {
  const rgb = linearRgbOf(hex);
  function channelOf(row: number): number {
    return rgb.reduce((sum, channel, column) => sum + matrix[3 * row + column] * channel, 0);
  }

  return [0, 1, 2].map((row) => Math.min(1, Math.max(0, channelOf(row)))) as Rgb;
}

/** The smallest OKLab distance between two colors, as each color blindness sees them */
export function colorBlindDistanceOf(a: string, b: string): number {
  return Math.min(...Object.values(COLOR_BLINDNESS).map((matrix) => {
    const [x, y] = [oklabOf(simulated(a, matrix)), oklabOf(simulated(b, matrix))];
    return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
  }));
}
