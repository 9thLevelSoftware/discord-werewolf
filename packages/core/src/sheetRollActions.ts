import { W20_ARMOR_PRESETS, W20_WEAPON_PRESETS } from './catalog/equipmentPresets';
import { W20_GIFT_CATALOG } from './catalog/gifts.data';
import { W20_MERITS_FLAWS_CATALOG } from './catalog/meritsFlaws.data';
import { GIFT_ROLL_OVERRIDES, type CatalogRollFacts } from './catalog/giftSheetRollData';
import { ITEM_ROLL_OVERRIDES } from './catalog/itemSheetRollData';
import { getSheetModifierSources, getSourceModifierRule } from './modifierRules';
import type { ModifierRule, RuleContext, RuleCost, RuleRollSpec, RuleSource } from './ruleTypes';
import { isRuleInstanceActive } from './sharedGifts';
import { cleanOtherTraitDisplayName, resolveOtherTraitKind } from './userCharacterSheet';
import type { SheetRollActionInput, SheetShortcut, ShortcutPoolSource, W20UserCharacterSheet } from './userCharacterSheet';

export interface SheetRollAction {
  id: string;
  label: string;
  kind: 'pool' | 'activation' | 'reroll' | 'reference';
  roller: 'self' | 'target' | 'storyteller';
  source: ModifierRule['source'];
  trigger?: string;
  roll?: RuleRollSpec;
  pool?: ShortcutPoolSource;
  cost?: RuleCost;
  alternativeCost?: RuleCost;
  ruleActionId?: string;
  requiresRange?: boolean;
  extendedFire?: boolean;
  requiresAttackSuccesses?: boolean;
  requiresDamageType?: boolean;
  requiresActive?: boolean;
  rollKind?: 'attack' | 'damage' | 'soak';
  bonusFromWillpower?: boolean;
  poolFromActivationSuccesses?: boolean;
  unavailable?: string;
}

export interface SheetRollEntry {
  sourceEntryId: string;
  name: string;
  group: 'Gifts' | 'Merits' | 'Equipment';
  source?: ModifierRule['source'];
  ruleSource: RuleSource;
  summary?: string;
  status?: 'No separate roll' | 'Source needed';
  actions: SheetRollAction[];
}

function poolFor(spec: RuleRollSpec): ShortcutPoolSource | undefined {
  if (typeof spec.pool === 'number') return { kind: 'static', pool: spec.pool };
  if (spec.attribute || spec.ability)
    return { kind: 'trait_combo', attribute: spec.attribute, ability: spec.ability,
      flatModifier: spec.flatBonus, applyPerceptionFormDiff: spec.attribute === 'perception' };
}

function auditedAction(facts: CatalogRollFacts, label: string, source: ModifierRule['source']): SheetRollAction {
  const roll: RuleRollSpec = {
    attribute: facts.attribute, ability: facts.ability, pool: facts.pool,
    flatBonus: facts.flatBonus, difficulty: facts.difficulty,
    difficultyNote: facts.difficultyNote, difficultyOptions: facts.difficulties,
    selfDifficultyTrait: facts.selfDifficultyTrait, selfDifficultyPermanent: facts.selfDifficultyPermanent,
    difficultyTrait: facts.targetDifficultyTrait, minimumSuccesses: facts.minimumSuccesses, opposed: facts.opposed,
  };
  const pool = facts.poolFromActivationSuccesses ? { kind: 'static' as const, pool: 0 } : poolFor(roll);
  const roller = facts.roller ?? 'self';
  return {
    id: facts.id ?? 'primary', label: facts.label ?? label, roller,
    kind: facts.referenceOnly || roller === 'target' || !pool ? 'reference' : 'pool',
    source: { ...source, page: facts.page ?? source.page }, roll, pool, cost: facts.cost,
    trigger: [facts.trigger, facts.poolNote].filter(Boolean).join(' '),
    requiresActive: facts.requiresActivation, rollKind: facts.rollKind,
    requiresAttackSuccesses: facts.addsAttackSuccesses, bonusFromWillpower: facts.bonusFromWillpower,
    poolFromActivationSuccesses: facts.poolFromActivationSuccesses,
  };
}

function ruleAction(
  label: string, source: ModifierRule['source'], activation: NonNullable<ModifierRule['activation']>,
  facts?: CatalogRollFacts, id?: string
): SheetRollAction {
  const audited = facts && auditedAction(facts, label, source);
  const roll = activation.roll ? { ...audited?.roll, ...activation.rollSpec } : undefined;
  return {
    id: id ?? 'primary', label: audited?.label ?? label,
    kind: audited?.roller === 'storyteller' ? 'pool' :
      (audited?.roller === 'target' || activation.rollSpec?.actor === 'target') ? 'reference' : 'activation',
    roller: audited?.roller ?? (activation.rollSpec?.actor === 'target' ? 'target' : 'self'),
    source: audited?.source ?? source, roll, pool: roll && poolFor(roll),
    trigger: audited?.trigger || activation.condition || activation.preparation,
    ruleActionId: id, cost: activation.cost, alternativeCost: activation.alternativeCost,
  };
}

export function listSheetRollActions(sheet: W20UserCharacterSheet): SheetRollEntry[] {
  const merits = new Map(sheet.otherTraits.filter((trait) => resolveOtherTraitKind(trait) === 'merit')
    .map((trait) => [trait.id, trait]));
  const sources = getSheetModifierSources(sheet);
  for (const instance of sheet.activeRuleEffects ?? []) {
    if (!instance.rule?.actions?.length || !isRuleInstanceActive(instance)) continue;
    const id = instance.sourceId.startsWith(sheet.id + ':') ? instance.sourceId.slice(sheet.id.length + 1) : '';
    if (id && !sources.some((source) => source.id === id) && /^talen-/.test(instance.ruleId))
      sources.push({ id, kind: 'active-effect', name: instance.sourceName ?? instance.rule.name,
        ruleId: instance.ruleId, customRule: instance.rule });
  }
  return sources.flatMap((entry): SheetRollEntry[] => {
    const gift = entry.kind === 'gift';
    const merit = merits.get(entry.id);
    const equipment = ['fetish', 'weapon', 'armor', 'equipment', 'active-effect'].includes(entry.kind ?? '');
    if (!(gift || merit || equipment) || entry.carried === false) return [];
    const weapon = sheet.combatWeapons.find((row) => row.id === entry.id);
    const item = sheet.fetishes.find((row) => row.id === entry.id);
    const giftRow = gift ? sheet.gifts.find((row) => row.id === entry.id) : undefined;
    const rule = getSourceModifierRule(merit ? { ...entry, kind: 'merit' } : entry);
    const giftCatalog = gift && !entry.customRule
      ? W20_GIFT_CATALOG.find((row) => row.id === (entry.ruleId ?? entry.id) ||
        (!entry.ruleId && row.name.toLowerCase() === entry.name.toLowerCase()))
      : undefined;
    const meritCatalog = merit && !entry.customRule
      ? W20_MERITS_FLAWS_CATALOG.find((row) => row.kind === 'merit' &&
        (row.id === (entry.ruleId ?? entry.id) || row.id === rule?.id))
      : undefined;
    const preset = W20_WEAPON_PRESETS.find((row) => row.id === rule?.id);
    const armor = entry.kind === 'armor';
    if (armor && !sheet.armor.rating && !sheet.armor.description && !rule) return [];
    const armorPreset = armor && W20_ARMOR_PRESETS.find((row) => row.id === rule?.id);
    const source = rule?.source ?? giftCatalog?.source ?? meritCatalog?.source ?? preset?.source ??
      (armorPreset ? armorPreset.source : undefined);
    const reference = source ?? { book: 'Character sheet' };
    const override = !entry.customRule && (giftCatalog ? GIFT_ROLL_OVERRIDES[giftCatalog.slug] :
      rule ? ITEM_ROLL_OVERRIDES[rule.id] : undefined);
    const primaryFacts = override ? override.primary : undefined;
    const primary = primaryFacts && giftCatalog ? {
      attribute: giftCatalog.rollAttribute ?? undefined, ability: giftCatalog.rollAbility ?? undefined,
      ...(!primaryFacts.difficultyNote && !primaryFacts.difficulties && !primaryFacts.targetDifficultyTrait &&
        !primaryFacts.selfDifficultyTrait && primaryFacts.difficulty === undefined &&
        !Object.prototype.hasOwnProperty.call(primaryFacts, 'difficultyNote') && {
          difficultyNote: giftCatalog.difficultyNote,
          difficulty: giftCatalog.difficultyNote ? undefined : giftCatalog.defaultDifficulty,
        }),
      ...primaryFacts,
    } : primaryFacts;
    const name = merit ? cleanOtherTraitDisplayName(entry.name) : entry.name;
    const actions: SheetRollAction[] = [];
    const add = (action: SheetRollAction) => { if (!actions.some((row) => row.id === action.id)) actions.push(action); };
    const active = (sheet.activeRuleEffects ?? []).find((effect) =>
      (effect.sourceId === entry.id || effect.sourceId === sheet.id + ':' + entry.id) && isRuleInstanceActive(effect));
    const addActive = (action: SheetRollAction, condition?: boolean) =>
      add({ ...action, ...(condition && !active && { unavailable: 'Activate this power first.' }) });

    const talen = item && (item.level === 0 || rule?.id.startsWith('talen-'));
    const unattuned = item && !talen && item.isAttuned === false;
    if (unattuned && rule) {
      add({ id: 'attune', label: 'Attune', kind: 'activation', roller: 'self',
        source: { book: 'W20', page: 221 }, ruleActionId: 'attune',
        roll: { attribute: 'gnosis', difficulty: item.gnosisRating } });
    }
    if (rule?.activation && entry.kind !== 'active-effect' && (primary !== false || !rule.activation.roll) && !(primary && primary.referenceOnly)) {
      const action = ruleAction(rule.activation.roll ? 'Roll to activate' : 'Activate', reference, rule.activation, primary || undefined);
      if (primary && primary.difficulty !== undefined) action.roll = { ...action.roll, difficulty: primary.difficulty };
      if (item && action.roll?.itemDifficulty)
        action.roll = { ...action.roll, difficulty: item.gnosisRating };
      if (unattuned) action.unavailable = 'Attune this fetish first.';
      add(action);
    } else if (primary && !primary.cost && rule?.id !== 'merit-mixed-morph') {
      const action = auditedAction(primary, 'Roll', reference);
      if (rule?.id === 'merit-silver-tolerance') {
        action.pool = { kind: 'soak', includeArmor: true };
        action.id = 'silver-soak';
      }
      addActive(action, primary.requiresActivation);
    } else if (gift && primary !== false) {
      const attribute = giftCatalog?.rollAttribute ?? (!giftCatalog ? giftRow?.rollAttribute : undefined);
      if (attribute) add(auditedAction({
        attribute, ability: (giftCatalog?.rollAbility ?? giftRow?.rollAbility) ?? undefined,
        difficulty: giftCatalog?.difficultyNote ? undefined : giftCatalog?.defaultDifficulty ?? giftRow?.difficulty ?? 6,
        difficultyNote: giftCatalog?.difficultyNote,
        trigger: giftCatalog?.summary,
      }, 'Roll', reference));
    }
    for (const action of rule?.actions ?? []) {
      if (action.id === 'attune') continue;
      const facts = override ? override.additional?.find((row) => row.id === action.id) : undefined;
      addActive(ruleAction(action.name, reference, action.activation, facts, action.id), action.requiresActive);
    }
    for (const facts of (override ? override.additional : undefined) ?? []) {
      const action = auditedAction(facts, 'Roll', reference);
      if (facts.forms && !facts.forms.includes(sheet.activeForm)) action.unavailable = 'This roll is for ' +
        facts.forms.map((form) => form[0]!.toUpperCase() + form.slice(1)).join(' or ') + ' form.';
      if (action.poolFromActivationSuccesses) action.pool = { kind: 'static', pool: active?.successes ?? 0 };
      addActive(action, facts.requiresActivation);
    }
    if (rule?.id === 'merit-lucky' || giftCatalog?.slug === 'fair-fortune') {
      actions.splice(0, actions.length, { id: 'reroll', label: 'Replace a failed roll', kind: 'reroll', roller: 'self',
        source: reference, trigger: rule?.id === 'merit-lucky' ? 'Up to three replacements per story, once per failed roll.' :
          'Once per scene. Spend one Gnosis.', ...(rule?.id !== 'merit-lucky' && { cost: { gnosis: 1 } }) });
    }

    const fetishWeapon = item && rule?.effects.some((effect) =>
      !effect.duration && effect.when?.includes('item:selected') &&
      ['weapon:strength_damage_bonus', 'weapon:flat_damage'].includes(effect.target));
    const simple = (id: string, label: string, pool: ShortcutPoolSource, page: number) => ({
      id, label, pool, kind: 'pool' as const, roller: 'self' as const, source: { book: 'W20', page },
    });
    if (weapon || fetishWeapon) {
      const ranged = Boolean(weapon && ['firearms', 'archery'].includes(weapon.rollAbility) && weapon.range);
      const extendedFire = Boolean(rule?.effects.some((effect) => effect.when?.includes('action:full_auto')));
      const attack = simple('attack', 'Attack', weapon ? { kind: 'weapon_attack', weaponId: entry.id } :
        { kind: 'trait_combo', attribute: 'dexterity', ability: 'melee' }, source?.page ?? 302);
      const damage = simple('damage', 'Damage', weapon ? { kind: 'weapon_damage', weaponId: entry.id } :
        { kind: 'static', pool: 0 }, 290);
      add({ ...attack, source: source ?? attack.source, requiresRange: ranged, extendedFire,
        trigger: preset?.notes, roll: { difficulty: weapon?.difficulty ?? 6 } });
      add({ ...damage, requiresAttackSuccesses: !rule?.effects.some((effect) =>
        effect.target === 'damage:attack_success_bonus' && effect.operation === 'set' && effect.value === 0),
        trigger: 'Resolve after a hit.', roll: { difficulty: 6 } });
      if (weapon?.rollAbility === 'firearms') {
        add(auditedAction({ id: 'refill', label: 'Refill magazine or speedloader', attribute: 'dexterity',
          ability: 'firearms', difficulty: 6, page: 295, trigger: 'Load fresh rounds; takes a whole turn.' }, name, reference));
        add(auditedAction({ id: 'reload', label: 'Reload under complications', attribute: 'dexterity',
          ability: 'firearms', difficultyNote: 'Storyteller sets difficulty.', page: 295,
          trigger: 'Use only when circumstances make a normal reload difficult.' }, name, reference));
      }
      if (weapon?.rollAbility === 'archery') {
        for (const ability of ['archery', 'crafts']) add(auditedAction({
          id: 'bowstring-' + ability, label: 'Replace bowstring using ' + (ability === 'archery' ? 'Archery' : 'Crafts'),
          attribute: 'wits', ability, difficultyNote: ability === 'crafts' ? 'Use the Storyteller’s Archery difficulty plus one.' :
            'Storyteller sets difficulty from the circumstances.', page: 294, trigger: 'Use after breaking the bowstring.',
        }, name, reference));
      }
      if (['equipment-whip', 'equipment-chain'].includes(rule?.id ?? '') && weapon)
        add({ ...attack, id: 'entangle', label: 'Entangle a limb', roll: { difficulty: weapon.difficulty + 1 } });
    }
    if (armor) {
      add({ ...simple('soak', 'Soak with armor', { kind: 'soak', includeArmor: true }, 291),
        requiresDamageType: true, roll: { difficulty: 6 }, ...(sheet.armor.worn === false && { unavailable: 'Wear this armor first.' }) });
    }
    const confirmedW20 = source?.book === 'W20' || Boolean(entry.customRule);
    return [{
      sourceEntryId: entry.id, name, group: gift ? 'Gifts' : merit ? 'Merits' : 'Equipment',
      ruleSource: merit ? { ...entry, kind: 'merit' } : entry, source, actions,
      summary: giftCatalog?.summary ?? giftRow?.summary ?? meritCatalog?.summary ?? rule?.note ?? item?.power,
      ...(!actions.length && { status: confirmedW20 ? 'No separate roll' : 'Source needed' }),
    }];
  });
}

export function buildSheetRollShortcut(
  sheet: W20UserCharacterSheet, input: SheetRollActionInput, roller: 'self' | 'storyteller' = 'self'
): SheetShortcut | undefined {
  const entry = listSheetRollActions(sheet).find((row) => row.sourceEntryId === input.sourceEntryId);
  const action = entry?.actions.find((row) => row.id === input.actionId);
  if (!entry || !action?.pool || action.kind !== 'pool' || action.roller !== roller || action.unavailable)
    return undefined;
  const tags: string[] = [];
  const ruleContext: RuleContext = {};
  let difficulty = action.id === 'silver-soak' ? 6 : action.roll?.difficulty ?? 6;
  const options = Object.values(action.roll?.difficultyOptions ?? {});
  if (options.length) {
    if (input.difficulty === undefined || !options.includes(input.difficulty)) return undefined;
    difficulty = input.difficulty;
  } else if (action.roll?.selfDifficultyTrait) {
    const trait = sheet[action.roll.selfDifficultyTrait];
    difficulty = action.roll.selfDifficultyPermanent === false ? trait.temporary : trait.permanent;
  } else if (action.roll?.difficultyNote || action.roll?.difficultyTrait) {
    if (!validDifficulty(input.difficulty)) return undefined;
    difficulty = input.difficulty;
  }
  if (action.requiresRange) {
    if (!input.range) return undefined;
    tags.push('range:' + input.range);
    if (!entry.source || entry.source.book !== 'W20')
      difficulty += input.range === 'long' ? 2 : input.range === 'point_blank' ? -2 : 0;
  }
  if (action.extendedFire && input.fireMode && input.fireMode !== 'single') {
    tags.push('action:' + (input.fireMode === 'spray' ? 'full_auto' : input.fireMode));
  }
  if (action.requiresAttackSuccesses &&
    !(Number.isInteger(input.attackSuccesses) && input.attackSuccesses! >= 1 && input.attackSuccesses! <= 60)) return undefined;
  if (action.requiresDamageType && !input.damageType) return undefined;
  const soakType = action.id === 'silver-soak' ? 'silver' : input.damageType;
  if (action.pool.kind === 'soak' && (soakType === 'silver' || soakType === 'aggravated') && input.armorApplies === undefined)
    return undefined;
  const actionId = input.actionId;
  if (['attack', 'entangle', 'throw', 'damage', 'damage-bane'].includes(actionId)) {
    ruleContext.rollKind = actionId.startsWith('damage') ? 'damage' : 'attack';
    ruleContext.selectedItemId = input.sourceEntryId;
  }
  if (action.rollKind) ruleContext.rollKind = action.rollKind;
  if (action.pool.kind === 'soak') {
    ruleContext.rollKind = 'soak';
    if (soakType) tags.push('damage:' + soakType);
  }
  if (tags.length) ruleContext.tags = tags;
  return {
    id: ('character-roll:' + input.sourceEntryId + ':' + actionId).slice(0, 120),
    name: (entry.name + ' · ' + action.label).slice(0, 120),
    characterRoll: { ...input,
      ...(action.pool.kind === 'soak' && { damageType: soakType }),
      attackSuccesses: action.requiresAttackSuccesses ? input.attackSuccesses : undefined },
    source: action.bonusFromWillpower && action.pool.kind === 'trait_combo'
      ? { ...action.pool, flatModifier: Math.ceil(sheet.willpower.permanent / 2) }
      : action.pool,
    ruleContext, difficulty: Math.max(2, Math.min(10, difficulty)),
    applyWoundPenalty: !['damage', 'soak'].includes(ruleContext.rollKind ?? ''),
    isSecretRoll: roller === 'storyteller', rageDiceCount: 0,
  };
}

function validDifficulty(value?: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 2 && value <= 10;
}
