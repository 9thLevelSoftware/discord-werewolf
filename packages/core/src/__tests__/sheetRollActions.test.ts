import { describe, expect, it } from 'vitest';
import { createBlankUserCharacterSheet, resolveSheetShortcut } from '../userCharacterSheet';
import { getSourceModifierRule } from '../modifierRules';
import { W20_GIFT_CATALOG } from '../catalog/gifts.data';
import { W20_MERITS_FLAWS_CATALOG } from '../catalog/meritsFlaws.data';
import { listSheetRollActions, buildSheetRollShortcut } from '../sheetRollActions';

describe('character roll actions', () => {
  it('includes each existing Gift and Merit and flags compilation entries', () => {
    const sheet = createBlankUserCharacterSheet({ id: 's', ownerDiscordId: 'u' });
    const merits = W20_MERITS_FLAWS_CATALOG.filter((row) => row.kind === 'merit');
    sheet.gifts = [...W20_GIFT_CATALOG];
    sheet.otherTraits = merits.map((merit) => ({
      id: merit.id, name: merit.name, dots: merit.pointValue, kind: 'merit', ruleId: merit.id,
    }));
    const entries = listSheetRollActions(sheet);
    expect(entries.filter((entry) => entry.group === 'Gifts')).toHaveLength(368);
    expect(entries.filter((entry) => entry.group === 'Merits')).toHaveLength(135);
    expect(entries.filter((entry) => entry.status === 'Source needed')).toHaveLength(73);
    expect(entries.filter((entry) => entry.source?.book === 'W20').every((entry) => entry.source?.page)).toBe(true);
    expect(entries.flatMap((entry) => entry.actions).every((action) => action.source.page)).toBe(true);
  });

  it('shows attunement and blocks activation until an item is attuned', () => {
    const sheet = createBlankUserCharacterSheet({ id: 's', ownerDiscordId: 'u' });
    sheet.fetishes = [{ id: 'cloak', name: 'Feathered Cloak', level: 4, gnosisRating: 5,
      power: '', ruleId: 'fetish-feathered-cloak', isAttuned: false }];
    const [entry] = listSheetRollActions(sheet);
    expect(entry?.actions).toContainEqual(expect.objectContaining({ id: 'attune', roll: { attribute: 'gnosis', difficulty: 5 } }));
    expect(entry?.actions).toContainEqual(expect.objectContaining({ id: 'primary', unavailable: 'Attune this fetish first.' }));
  });
  it('tracks a spend-only Gift so its follow-up can be unlocked', () => {
    const sheet = createBlankUserCharacterSheet({ id: 's', ownerDiscordId: 'u' });
    const gift = W20_GIFT_CATALOG.find((row) => row.slug === 'spirit-of-the-lizard')!;
    sheet.gifts = [gift];
    const [row] = listSheetRollActions(sheet);
    expect(row?.actions).toContainEqual(expect.objectContaining({ id: 'primary', kind: 'activation', cost: { rage: 0, gnosis: 1, willpower: 0 } }));
    const input = { sourceEntryId: gift.id, actionId: 'strenuous-clinging' };
    expect(buildSheetRollShortcut(sheet, input)).toBeUndefined();
    const rule = getSourceModifierRule(row!.ruleSource)!;
    expect(rule.effects).toContainEqual(expect.objectContaining({ target: 'power:active', duration: 'scene' }));
    sheet.activeRuleEffects = [{ id: 'effect', sourceId: gift.id, ruleId: gift.id, duration: 'scene', remainingScenes: 1 }];
    expect(buildSheetRollShortcut(sheet, input)).toMatchObject({ source: { attribute: 'stamina', ability: 'athletics' }, difficulty: 7 });
  });

  it('uses armor only when a Homid cannot naturally soak the damage', () => {
    const sheet = createBlankUserCharacterSheet({ id: 's', ownerDiscordId: 'u' });
    sheet.baseAttributes.stamina = 4;
    sheet.armor = { ...sheet.armor, description: 'Kevlar Vest', rating: 3, worn: true };
    const request = { sourceEntryId: 'armor', actionId: 'soak' };
    expect(buildSheetRollShortcut(sheet, { ...request, damageType: 'aggravated' })).toBeUndefined();
    const lethal = buildSheetRollShortcut(sheet, { ...request, damageType: 'lethal' })!;
    expect(resolveSheetShortcut(sheet, lethal).effectivePool).toBe(3);
    const aggravated = buildSheetRollShortcut(sheet, { ...request, damageType: 'aggravated', armorApplies: false })!;
    expect(resolveSheetShortcut(sheet, aggravated).effectivePool).toBe(0);
  });

  it('refreshes owned entries and prompts for their documented difficulty', () => {
    const sheet = createBlankUserCharacterSheet({ id: 's', ownerDiscordId: 'u' });
    const gift = W20_GIFT_CATALOG.find((row) => row.slug === 'jam-technology')!;
    sheet.gifts = [{ ...gift, id: 'legacy', difficulty: 6 }];
    const entry = listSheetRollActions(sheet).find((row) => row.sourceEntryId === 'legacy')!;
    expect(entry.actions[0]).toMatchObject({ kind: 'activation', source: { page: 154 } });
    expect(entry.actions[0].trigger).toMatch(/device/i);
    sheet.gifts = [];
    expect(listSheetRollActions(sheet)).toEqual([]);
  });

  it('resolves weapon range and rolled attack successes against the current sheet', () => {
    const sheet = createBlankUserCharacterSheet({ id: 's', ownerDiscordId: 'u' });
    sheet.abilities.firearms = 3;
    sheet.combatWeapons = [{
      id: 'weapon', name: 'Rifle', ruleId: 'equipment-rifle',
      rollAttribute: 'dexterity', rollAbility: 'firearms', difficulty: 6,
      damageMode: 'flat', damageDice: 8, damageType: 'lethal', range: '200', rate: '1', clip: '5+1',
    }];
    expect(buildSheetRollShortcut(sheet, { sourceEntryId: 'weapon', actionId: 'attack' })).toBeUndefined();
    const attack = buildSheetRollShortcut(sheet, { sourceEntryId: 'weapon', actionId: 'attack', range: 'long' })!;
    expect(resolveSheetShortcut(sheet, attack).difficulty).toBe(8);
    const damage = buildSheetRollShortcut(sheet, { sourceEntryId: 'weapon', actionId: 'damage', attackSuccesses: 3 })!;
    expect(resolveSheetShortcut(sheet, damage).effectivePool).toBe(10);
    sheet.combatWeapons[0]!.carried = false;
    expect(buildSheetRollShortcut(sheet, { sourceEntryId: 'weapon', actionId: 'attack', range: 'medium' })).toBeUndefined();
  });
});
