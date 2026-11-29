import React, { useState } from 'react';
import {
  buildSheetRollShortcut, getSourceModifierRule, listSheetRollActions, resolveSheetShortcut,
  type RuleContext, type SheetRollAction, type SheetRollActionInput, type SheetRollEntry, type SheetShortcut,
  type W20UserCharacterSheet,
} from '@w20-vtt/core';
import { useVttRoomStore } from '../../store/useVttRoomStore';
import { useCharacterSheetStore } from '../../store/useCharacterSheetStore';
import { formatTraitName, openSheetRule, useRuleTargetOptions } from '../character-sheet/sheetShared';
import { RuleEntry } from '../character-sheet/SheetRules';
import { Button, Modal } from '../ui';
import { canResolveWithoutDice } from './RuleRollReview';
import { RollReplacementActions } from './RollReplacementActions';

const GROUPS = ['Gifts', 'Merits', 'Equipment'] as const;
const INPUT = 'min-h-11 w-full rounded-lg border border-stone-700 bg-obsidian-950 px-2 text-base text-parchment';

function costText(cost: SheetRollAction['cost']) {
  return Object.entries(cost ?? {}).filter(([, amount]) => amount > 0)
    .map(([trait, amount]) => amount + ' ' + formatTraitName(trait)).join(', ');
}

function poolText(action: SheetRollAction) {
  if (action.pool?.kind === 'soak') return 'Stamina + eligible armor';
  if (action.pool?.kind === 'weapon_attack') return 'Weapon attack pool';
  if (action.pool?.kind === 'weapon_damage') return 'Weapon damage pool';
  if (typeof action.roll?.pool === 'number') return action.roll.pool + ' dice';
  return [action.roll?.attribute, action.roll?.ability].filter(Boolean).map((trait) => formatTraitName(trait!))
    .concat(action.roll?.flatBonus !== undefined ? [String(action.roll.flatBonus)] : []).join(' + ');
}

function ActionDetails({ action }: { action: SheetRollAction }) {
  const pool = poolText(action);
  const cost = costText(action.cost);
  const alternative = costText(action.alternativeCost);
  return (
    <div className="space-y-1 text-sm text-stone-300">
      <p>{[pool, action.roll?.difficulty && !action.requiresRange && 'Difficulty ' + action.roll.difficulty,
        action.roll?.minimumSuccesses && action.roll.minimumSuccesses + ' successes required',
        cost && 'Cost ' + cost, alternative && 'Or spend ' + alternative,
        action.roller === 'storyteller' && 'Storyteller rolls in secret from the Players tab',
        action.roller === 'target' && 'Affected character rolls',
      ].filter(Boolean).join(' · ')}</p>
      {action.trigger && <p>{action.trigger}</p>}
      {action.roll?.difficultyNote && <p>{action.roll.difficultyNote}</p>}
      {action.kind === 'reference' && action.roll?.difficultyOptions && (
        <ul>{Object.entries(action.roll.difficultyOptions).map(([label, difficulty]) =>
          <li key={label}>{label} · Difficulty {difficulty}</li>)}</ul>
      )}
      {action.roll?.selfDifficultyTrait && <p>Difficulty equals your {formatTraitName(action.roll.selfDifficultyTrait)}.</p>}
      {action.roll?.difficultyTrait && <p>Difficulty equals the target’s {formatTraitName(action.roll.difficultyTrait)}.</p>}
      {action.unavailable && <p role="status">{action.unavailable}</p>}
      <p className="text-xs text-stone-400">{action.source.book}{action.source.page ? ' p. ' + action.source.page : ''}</p>
    </div>
  );
}

export function CharacterRollPoolForm({ entry, action, sheet, connected, secret = false, onRoll }: {
  entry: SheetRollEntry;
  action: SheetRollAction;
  sheet: W20UserCharacterSheet;
  connected: boolean;
  secret?: boolean;
  onRoll: (shortcut: SheetShortcut, context: RuleContext) => void;
}) {
  const [input, setInput] = useState<SheetRollActionInput>({ sourceEntryId: entry.sourceEntryId, actionId: action.id });
  const [target, setTarget] = useState('');
  const [specialty, setSpecialty] = useState(false);
  const [opposition, setOpposition] = useState('');
  const peers = useRuleTargetOptions().filter((peer) => peer.id !== sheet.id);
  const shortcut = buildSheetRollShortcut(sheet, input, action.roller === 'storyteller' ? 'storyteller' : 'self');
  const context: RuleContext = { specialtyOverride: specialty,
    ...(target && { targetIds: [target] }) };
  const resolved = shortcut && resolveSheetShortcut(sheet, shortcut, context);
  const options = Object.entries(action.roll?.difficultyOptions ?? {});
  const armorDecision = action.id === 'silver-soak' || input.damageType === 'silver' || input.damageType === 'aggravated';
  const needsDifficulty = !action.roll?.selfDifficultyTrait && (action.roll?.difficultyNote || action.roll?.difficultyTrait);
  const canRoll = Boolean(resolved && (resolved.effectivePool > 0 || canResolveWithoutDice(resolved.modifiers)));
  const ready = connected && canRoll && (!action.roll?.opposed || opposition !== '');
  return (
    <form className="space-y-3" onSubmit={(event) => {
      event.preventDefault();
      if (ready && shortcut) onRoll({ ...shortcut, isSecretRoll: secret || shortcut.isSecretRoll }, context);
    }}>
      <ActionDetails action={action} />
      {options.length > 0 ? <label className="grid gap-1 text-sm">Circumstance
        <select className={INPUT} value={input.difficulty ?? ''} onChange={(e) =>
          setInput({ ...input, difficulty: e.target.value ? Number(e.target.value) : undefined })}>
          <option value="">Choose a circumstance</option>
          {options.map(([label, difficulty]) => <option key={label} value={difficulty}>{label} · Difficulty {difficulty}</option>)}
        </select>
      </label> : needsDifficulty && <label className="grid gap-1 text-sm">Difficulty
        <input className={INPUT} type="number" min={2} max={10} value={input.difficulty ?? ''} onChange={(e) =>
          setInput({ ...input, difficulty: e.target.value ? Number(e.target.value) : undefined })} />
      </label>}
      {action.requiresRange && <label className="grid gap-1 text-sm">Range
        <select className={INPUT} value={input.range ?? ''} onChange={(e) =>
          setInput({ ...input, range: e.target.value as SheetRollActionInput['range'] || undefined })}>
          <option value="">Choose range</option><option value="point_blank">Point-blank</option>
          <option value="medium">Medium</option><option value="long">Long</option>
        </select>
      </label>}
      {action.extendedFire && <label className="grid gap-1 text-sm">Fire mode
        <select className={INPUT} value={input.fireMode ?? 'single'} onChange={(e) =>
          setInput({ ...input, fireMode: e.target.value as SheetRollActionInput['fireMode'] })}>
          <option value="single">Single shot</option><option value="three_round_burst">Three-round burst</option>
          <option value="full_auto">Full auto</option><option value="spray">Spray</option>
        </select>
      </label>}
      {action.requiresAttackSuccesses && <label className="grid gap-1 text-sm">Attack successes
        <input className={INPUT} type="number" min={1} max={60} value={input.attackSuccesses ?? ''}
          onChange={(e) => setInput({ ...input, attackSuccesses: e.target.value ? Number(e.target.value) : undefined })} />
      </label>}
      {action.requiresDamageType && <label className="grid gap-1 text-sm">Damage type
        <select className={INPUT} value={input.damageType ?? ''} onChange={(e) =>
          setInput({ ...input, armorApplies: undefined, damageType: e.target.value as SheetRollActionInput['damageType'] || undefined })}>
          <option value="">Choose damage type</option>
          {['bashing', 'lethal', 'aggravated', 'silver'].map((type) =>
            <option key={type} value={type}>{formatTraitName(type)}</option>)}
        </select>
      </label>}
      {armorDecision && <label className="grid gap-1 text-sm">Can the armor absorb this hit?
        <select className={INPUT} value={input.armorApplies === undefined ? '' : String(input.armorApplies)}
          onChange={(e) => setInput({ ...input, armorApplies: e.target.value ? e.target.value === 'true' : undefined })}>
          <option value="">Confirm with the Storyteller</option><option value="true">Yes</option><option value="false">No</option>
        </select>
      </label>}
      {action.roller === 'self' && peers.length > 0 && (action.id === 'attack' || action.id === 'damage' || Boolean(needsDifficulty)) &&
        <label className="grid gap-1 text-sm">Table target
          <select className={INPUT} value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">Choose a target (optional)</option>
            {peers.map((peer) => <option key={peer.id} value={peer.id}>{peer.name}</option>)}
          </select>
        </label>}
      {action.roll?.opposed && <label className="grid gap-1 text-sm">Opposing successes
        <input className={INPUT} type="number" min={0} max={100} value={opposition}
          onChange={(e) => setOpposition(e.target.value)} />
        {opposition && <span>Compare the result against {Number(opposition)} opposing successes.</span>}
      </label>}
      {resolved?.hasEligibleNamedSpecialty && action.roller === 'self' && <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={specialty} onChange={(e) => setSpecialty(e.target.checked)} />
        Apply specialty · {resolved.specialtyReason}
      </label>}
      {resolved && <p className="text-sm text-amber-100">{resolved.formulaSummary} · Difficulty {resolved.difficulty}</p>}
      <Button type="submit" variant="primary" fullWidth disabled={!ready}>
        {resolved ? (resolved.effectivePool ? 'Roll ' + resolved.effectivePool + (resolved.effectivePool === 1 ? ' die' : ' dice') : canRoll ? 'Resolve roll' : 'No dice available') : 'Roll'}
      </Button>
    </form>
  );
}

export function CharacterRollPanel({ sheet, seatId, mobile, connected, onClose, onRoll, secret }: {
  sheet: W20UserCharacterSheet;
  seatId: string;
  mobile: boolean;
  connected: boolean;
  onClose: () => void;
  onRoll: (shortcut: SheetShortcut, context: RuleContext) => void;
  secret: boolean;
}) {
  const entries = listSheetRollActions(sheet);
  const [selected, setSelected] = useState<{ entryId: string; actionId: string }>();
  const [rerollPending, setRerollPending] = useState(false);
  const send = useVttRoomStore((s) => s.sendCommand);
  const updateSheet = useCharacterSheetStore((s) => s.updateSheet);
  const replacements = useVttRoomStore((s) => s.ruleState?.rerollOptions);
  const history = useVttRoomStore((s) => s.rollHistory);
  const entry = entries.find((row) => row.sourceEntryId === selected?.entryId);
  const action = entry?.actions.find((row) => row.id === selected?.actionId);
  const ruleId = entry && getSourceModifierRule(entry.ruleSource)?.id;
  const options = replacements?.filter((option) => option.sheetId === sheet.id && option.ruleId === ruleId) ?? [];

  return (
    <Modal open title="Character Rolls" subtitle={sheet.name} variant={mobile ? 'sheet' : 'side'} onClose={onClose}>
      <div className="space-y-4">
        {!connected && <p role="status" className="text-sm text-stone-300">Reconnect to roll at the table.</p>}
        {entry && action ? (
          <section className="w20-rules space-y-3">
            <Button variant="ghost" onClick={() => { setSelected(undefined); setRerollPending(false); }}>Back to Character Rolls</Button>
            <h3 className="font-display text-base font-bold text-amber-100">{entry.name} · {action.label}</h3>
            {action.kind === 'pool' && action.roller === 'self' && !action.unavailable
              ? <CharacterRollPoolForm key={entry.sourceEntryId + action.id} {...{ entry, action, sheet, connected, secret }} onRoll={onRoll} />
              : <ActionDetails action={action} />}
            {action.kind === 'activation' && !action.unavailable && (
              <RuleEntry key={entry.sourceEntryId + action.id} entry={entry.ruleSource} sheet={sheet}
                seatId={seatId} onUpdate={(updater) => updateSheet(sheet.id, updater)} focusedAction={action.ruleActionId ?? ''}
                defaultSecret={secret} onActivated={onClose} />
            )}
            {action.kind === 'reroll' && (options.length ? options.map((option) => (
              <div key={option.rollId} className="flex items-center justify-between gap-2">
                <span className="text-sm">{history.find((roll) => roll.id === option.rollId)?.label ?? 'Failed roll'}</span>
                <RollReplacementActions options={[option]} disabled={!connected || rerollPending} onChoose={() => {
                  setRerollPending(true);
                  send({ type: 'REROLL_RULE_ROLL', seatId, sheetId: sheet.id, rollId: option.rollId, ruleId: option.ruleId });
                  onClose();
                }} />
              </div>
            )) : <p className="text-sm text-stone-400">No eligible failed rolls.</p>)}
          </section>
        ) : (
          GROUPS.map((group) => {
            const rows = entries.filter((row) => row.group === group);
            return <section key={group} className="space-y-2" aria-label={group}>
              <h3 className="font-display text-sm font-bold text-amber-100">{group}</h3>
              {rows.length === 0 && <p className="text-sm text-stone-400">None on this sheet.</p>}
              {rows.map((row) => (
                <details key={row.sourceEntryId} className="rounded-lg border border-stone-800 px-3">
                  <summary className="cursor-pointer py-2.5 font-semibold">{row.name}
                    {row.status && <span className="ml-2 text-xs font-normal text-stone-400">{row.status}</span>}
                  </summary>
                  <div className="space-y-2 pb-3">
                    {row.summary && <p className="text-sm text-stone-300">{row.summary}</p>}
                    {row.status && row.source && <p className="text-xs text-stone-400">
                      {row.source.book}{row.source.page ? ' p. ' + row.source.page : ''}
                    </p>}
                    <div className="flex flex-wrap gap-2">
                      {row.actions.map((item) => <Button size="sm" key={item.id} onClick={() =>
                        setSelected({ entryId: row.sourceEntryId, actionId: item.id })}>{item.label}</Button>)}
                      {row.status === 'Source needed' && <Button size="sm" onClick={() => {
                        onClose();
                        openSheetRule(row.sourceEntryId);
                      }}>Add a documented rule</Button>}
                    </div>
                  </div>
                </details>
              ))}
            </section>;
          })
        )}
      </div>
    </Modal>
  );
}
