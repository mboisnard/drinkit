import type { ScaleStep } from '@drinkit/design-system/config/scales';
import type {
  AiMention, AlertKind, Allergen, BottleFormat, BottleState, DrinkField, DrinkFamily, DrinkingWindowPhase, Reaction,
} from '@drinkit/design-system/config/vocabulary';
import { useTranslate } from '@drinkit/i18n-starter/translate';

// A family or a phase is named in kebab case, as its token, and a key of the catalog in lowerCamel
type CamelCase<Word extends string> = Word extends `${infer Head}-${infer Tail}` ? `${Head}${Capitalize<CamelCase<Tail>>}` : Word;

function camelCase<Word extends string>(word: Word): CamelCase<Word> {
  return word.replace(/-(?<letter>\w)/g, (_, letter: string) => letter.toUpperCase()) as CamelCase<Word>;
}

export interface DesignSystemLabels {
  family: (family: DrinkFamily) => string;
  drinkingWindowPhase: (phase: DrinkingWindowPhase) => string;
  bottleState: (state: BottleState) => string;
  bottleFormat: (format: BottleFormat) => string;
  scaleStep: (step: ScaleStep) => string;
  allergen: (allergen: Allergen) => string;
  field: (field: DrinkField) => string;
  notAvailable: () => string;
  reaction: (reaction: Reaction) => string;
  alertKind: (kind: AlertKind) => string;
  aiMention: (mention: AiMention) => string;
}

/** The label of each word the Dk components take as a key, from the catalog, in the language of the page */
export function useDesignSystemLabels(): DesignSystemLabels {
  const { t } = useTranslate();

  return {
    family: (family) => t(`drink.family.${camelCase(family)}`),
    drinkingWindowPhase: (phase) => t(`drink.window.${camelCase(phase)}`),
    bottleState: (state) => t(`drink.bottle.${state}`),
    bottleFormat: (format) => t(`drink.format.${format}`),
    scaleStep: (step) => t(`drink.scale.${step}`),
    allergen: (allergen) => t(`drink.allergen.${allergen}`),
    field: (field) => t(`drink.field.${field}`),
    notAvailable: () => t('drink.value.notAvailable'),
    reaction: (reaction) => t(`reaction.name.${reaction}`),
    alertKind: (kind) => t(`alert.kind.${kind}`),
    aiMention: (mention) => t(`ai.mention.${mention}`),
  };
}
