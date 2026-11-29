import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createBlankUserCharacterSheet, W20_GIFT_CATALOG } from '@w20-vtt/core';
import { CharacterRollPanel } from '../CharacterRollPanel';

describe('Character Rolls', () => {
  it('shows both resistance difficulties when another character rolls', () => {
    const sheet = createBlankUserCharacterSheet({ id: 's', ownerDiscordId: 'u' });
    sheet.gifts = [W20_GIFT_CATALOG.find((row) => row.slug === 'clap-of-thunder')!];
    render(<CharacterRollPanel sheet={sheet} seatId="main" mobile={false} connected
      onClose={vi.fn()} onRoll={vi.fn()} secret={false} />);
    fireEvent.click(screen.getByText('Clap of Thunder'));
    fireEvent.click(screen.getByRole('button', { name: 'Resist the thunderclap' }));
    expect(screen.getByText('Foe · Difficulty 8')).toBeVisible();
    expect(screen.getByText('Packmate · Difficulty 4')).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Roll/ })).toBeNull();
  });

  it('rolls an owned weapon only after range selection', () => {
    const sheet = createBlankUserCharacterSheet({ id: 's', ownerDiscordId: 'u', name: 'Character' });
    sheet.abilities.firearms = 3;
    sheet.combatWeapons = [{
      id: 'weapon', name: 'Rifle', ruleId: 'equipment-rifle', rollAttribute: 'dexterity',
      rollAbility: 'firearms', difficulty: 6, damageMode: 'flat', damageDice: 8,
      damageType: 'lethal', range: '200', rate: '1', clip: '5+1',
    }];
    const onRoll = vi.fn();
    render(<CharacterRollPanel sheet={sheet} seatId="main" mobile connected
      onClose={vi.fn()} onRoll={onRoll} secret={false} />);
    fireEvent.click(screen.getByText('Rifle'));
    fireEvent.click(screen.getByRole('button', { name: 'Attack' }));
    expect(screen.getByRole('button', { name: 'Roll' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Range'), { target: { value: 'long' } });
    fireEvent.click(screen.getByRole('button', { name: /Roll \d+ dice/ }));
    expect(onRoll).toHaveBeenCalledWith(expect.objectContaining({
      characterRoll: expect.objectContaining({ sourceEntryId: 'weapon', range: 'long' }),
    }), expect.anything());
  });
});
