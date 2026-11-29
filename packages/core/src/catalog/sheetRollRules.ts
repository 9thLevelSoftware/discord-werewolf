import { W20_GIFT_CATALOG } from './gifts.data';
import { GIFT_MODIFIER_RULES } from './giftModifierRules';
import { ITEM_MODIFIER_RULES } from './itemModifierRules';
import { GIFT_ROLL_OVERRIDES, type CatalogRollFacts } from './giftSheetRollData';
import { ITEM_ROLL_OVERRIDES } from './itemSheetRollData';
import type { ModifierRule, RuleCost, RuleRollSpec } from '../ruleTypes';

function checkedSpec(spec: RuleRollSpec = {}, facts?: CatalogRollFacts): RuleRollSpec {
  if (!facts) return spec;
  const modeChanged = facts.difficulties || facts.selfDifficultyTrait || facts.targetDifficultyTrait
    || facts.difficulty !== undefined || Object.prototype.hasOwnProperty.call(facts, 'difficultyNote');
  return {
    ...spec,
    ...(facts.attribute && { attribute: facts.attribute }),
    ...(facts.ability && { ability: facts.ability }),
    ...(facts.flatBonus !== undefined && { flatBonus: facts.flatBonus }),
    ...(facts.pool !== undefined && { pool: facts.pool }),
    ...(modeChanged && { difficulty: facts.difficulty, difficultyTrait: facts.targetDifficultyTrait,
      difficultyNote: facts.difficultyNote, difficultyOptions: facts.difficulties,
      selfDifficultyTrait: facts.selfDifficultyTrait, selfDifficultyPermanent: facts.selfDifficultyPermanent }),
    ...(facts.minimumSuccesses !== undefined && { minimumSuccesses: facts.minimumSuccesses }),
    ...(facts.opposed !== undefined && { opposed: facts.opposed }),
  };
}

function addAuditedActions(
  rule: ModifierRule,
  additional: CatalogRollFacts[] = []
): ModifierRule {
  const actions = additional.filter((facts) =>
    facts.id && facts.cost && !facts.referenceOnly && (!facts.roller || facts.roller === 'self') &&
    !rule.actions?.some((action) => action.id === facts.id)
  ).map((facts) => ({
    id: facts.id!,
    name: facts.label ?? rule.name,
    activation: { roll: true, rollSpec: checkedSpec({}, facts), cost: facts.cost,
      duration: 'instant', condition: facts.trigger },
    effects: [],
    requiresActive: facts.requiresActivation,
  }));
  const updated = (rule.actions ?? []).map((action) => {
    const facts = additional.find((entry) => entry.id === action.id);
    return facts ? { ...action, activation: {
      ...action.activation, rollSpec: checkedSpec(action.activation.rollSpec, facts),
    } } : action;
  });
  return actions.length || updated.length ? { ...rule, actions: [...updated, ...actions] } : rule;
}

const trackedGiftDurations: Readonly<Record<string, string>> = {
  'spirit-of-the-lizard': 'scene',
  'coils-of-the-serpent': 'scene',
  'venom-blood': 'scene',
  'wall-of-granite': 'scene',
  'invoke-the-spirits-of-the-storm': 'until-ended',
};

/** Rolls that use the existing activation lifecycle, including cost-only definitions. */
export const SHEET_ROLL_RULES: Readonly<Record<string, ModifierRule>> = Object.fromEntries([
  ...W20_GIFT_CATALOG.flatMap((gift): Array<[string, ModifierRule]> => {
    const base = GIFT_MODIFIER_RULES[gift.id];
    const override = GIFT_ROLL_OVERRIDES[gift.slug];
    const primary = override?.primary || undefined;
    const cost: RuleCost = primary?.cost ?? { rage: gift.rageCost, gnosis: gift.gnosisCost, willpower: gift.willpowerCost };
    const requiresPayment = Object.values(cost).some((value) => value > 0);
    const hasPool = primary?.attribute || primary?.pool !== undefined || gift.rollAttribute;
    const canRoll = override?.primary !== false && !primary?.referenceOnly &&
      (!primary?.roller || primary.roller === 'self') && hasPool;
    const hasCostedAction = override?.additional?.some((action) => action.cost && !action.referenceOnly);
    const trackedUse = override?.additional?.some((action) => action.requiresActivation && !action.referenceOnly &&
      (!action.roller || action.roller === 'self'));
    const needsLifecycle = (canRoll && requiresPayment) || trackedUse;
    if (!base && !needsLifecycle && !hasCostedAction) return [];
    const rule = base ?? { id: gift.id, name: gift.name, source: gift.source, effects: [] };
    const activation = rule.activation ?? (needsLifecycle ? {
      roll: Boolean(canRoll), cost, duration: trackedUse ? trackedGiftDurations[gift.slug] ?? 'until-ended' : 'instant',
      rollSpec: {
        attribute: gift.rollAttribute ?? undefined,
        ability: gift.rollAbility ?? undefined,
        ...(gift.difficultyNote ? { difficultyNote: gift.difficultyNote } : { difficulty: gift.defaultDifficulty }),
      },
    } : undefined);
    return [[gift.id, addAuditedActions({
      ...rule,
      ...(trackedUse && !rule.effects.some((effect) => (effect.recipient ?? 'self') === 'self' &&
        (effect.duration ?? activation?.duration ?? 'instant') !== 'instant') && {
        effects: [...rule.effects, { target: 'power:active', operation: 'allow', value: 1,
          duration: trackedGiftDurations[gift.slug] ?? 'until-ended' }],
      }),
      ...(activation && { activation: {
        ...activation,
        ...(activation.roll && canRoll && { rollSpec: checkedSpec(activation.rollSpec, primary) }),
        ...(!base?.activation && primary?.trigger && !primary.difficulties && { condition: primary.trigger }),
      } }),
    }, override?.additional)]];
  }),
  ...Object.entries(ITEM_ROLL_OVERRIDES).flatMap(([id, override]): Array<[string, ModifierRule]> => {
    const base = ITEM_MODIFIER_RULES[id];
    if (!base) return [];
    const primary = override.primary || undefined;
    const existing = base.activation;
    const activation = primary && !primary.referenceOnly && (!primary.roller || primary.roller === 'self') &&
      (existing?.roll || primary.cost)
      ? {
          duration: 'instant',
          ...existing,
          roll: true,
          rollSpec: checkedSpec(existing?.rollSpec, primary),
          ...(primary.cost && { cost: primary.cost, condition: primary.trigger }),
        }
      : existing;
    const rule = addAuditedActions({ ...base, activation }, override.additional);
    if (id === 'fetish-harmony-flute') {
      rule.actions = rule.actions?.map((action) => action.id === 'play' ? {
        ...action, activation: { ...action.activation,
          rollSpec: { ...action.activation.rollSpec, chooseAttribute: true } },
        choiceFields: [...(action.choiceFields ?? []), { key: 'roll_attribute', label: 'Attribute chosen by the Storyteller', kind: 'attribute' }],
      } : action);
    }
    if (id === 'merit-mixed-morph') {
      rule.actions = [...(rule.actions ?? []), { id: 'partial-transformation', name: 'Partial transformation',
        activation: { roll: true, duration: 'instant', condition: primary?.trigger, rollSpec: checkedSpec({}, primary) },
        effects: [],
      }];
    }
    return [[id, rule]];
  }),
]);
