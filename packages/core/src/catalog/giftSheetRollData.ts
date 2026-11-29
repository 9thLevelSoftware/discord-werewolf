import type { AttributeKey } from '../types';
import type { RuleCost } from '../ruleTypes';

export interface CatalogRollFacts {
  id?: string;
  label?: string;
  page?: number;
  attribute?: AttributeKey | 'rage' | 'gnosis' | 'willpower';
  ability?: string;
  flatBonus?: number;
  pool?: number;
  poolNote?: string;
  difficulty?: number;
  difficultyNote?: string;
  difficulties?: Record<string, number>;
  selfDifficultyTrait?: 'rage' | 'gnosis' | 'willpower';
  selfDifficultyPermanent?: boolean;
  targetDifficultyTrait?: 'rage' | 'gnosis' | 'willpower';
  trigger?: string;
  roller?: 'self' | 'target' | 'storyteller';
  minimumSuccesses?: number;
  opposed?: boolean;
  requiresActivation?: boolean;
  referenceOnly?: boolean;
  cost?: RuleCost;
  rollKind?: 'attack' | 'damage' | 'soak';
  addsAttackSuccesses?: boolean;
  bonusFromWillpower?: boolean;
  poolFromActivationSuccesses?: boolean;
  forms?: Array<'homid' | 'glabro' | 'crinos' | 'hispo' | 'lupus'>;
}

export interface GiftRollOverride {
  primary?: CatalogRollFacts | false;
  additional?: CatalogRollFacts[];
}

/**
 * Additional rolls and qualifications checked against the local W20 core book.
 * Pages are printed pages. Ordinary default difficulty is six (W20 p. 234).
 * Primary catalog rolls remain authoritative except where explicitly corrected here.
 * A target roll belongs to the affected character or observer, never the caster.
 */
export const GIFT_ROLL_OVERRIDES: Readonly<Record<string, GiftRollOverride>> = {
  'breath-of-the-wyld': {
    primary: { page: 173, difficulties: { 'Garou or Kinfolk': 5, 'Other target': 6 } },
  },
  'desperate-strength': {
    primary: false,
    additional: [{ id: 'feat-of-strength', label: 'Attempt an exceptional feat of strength', page: 270, attribute: 'willpower', difficulty: 9, trigger: 'Attempt a feat beyond the normal Strength limit. The Gift on p. 174 grants one additional die for each bashing health level willingly accepted.' }],
  },
  'falling-touch': {
    primary: {
      page: 170,
      difficultyNote: "Target's Stamina + Athletics.",
      trigger: 'Touch the target. Delivering this through an attack additionally costs one Willpower or Rage.',
    },
  },
  'fatal-flaw': {
    primary: { page: 188, trigger: 'Study this opponent for one full turn.' },
  },
  'hares-leap': {
    primary: { page: 158, trigger: 'Reflexive activation. One Willpower triples distance for one turn instead of doubling it for the scene.' },
    additional: [
      { id: 'standing-jump', label: 'Standing jump', page: 271, attribute: 'strength', difficulty: 3, requiresActivation: true, trigger: 'Jump after activating the Gift. Apply its distance multiplier after counting successes.' },
      { id: 'running-jump', label: 'Running jump', page: 271, attribute: 'strength', ability: 'athletics', difficulty: 3, requiresActivation: true, trigger: 'Make a running leap after activating the Gift. Hazardous conditions can raise difficulty.' },
    ],
  },
  'heightened-senses': {
    primary: false,
    additional: [{ id: 'sensory-feat', forms: ['homid', 'glabro'], label: 'Uncanny sensory feat', page: 158, attribute: 'perception', ability: 'primal_urge', difficulty: 6, requiresActivation: true, trigger: 'In Homid or Glabro, use the activated Gift for a sensory feat such as tracking by scent.' }],
  },
  'ice-echo': {
    primary: false,
    additional: [{ id: 'discern-echo', label: 'Distinguish the echo', page: 200, attribute: 'perception', ability: 'enigmas', difficultyNote: "The Gift user's Gnosis.", roller: 'target', requiresActivation: true, trigger: 'An observer tries to distinguish the real werewolf from the echo.' }],
  },
  'mindspeak': {
    primary: { page: 169, targetDifficultyTrait: 'willpower', trigger: 'Roll against an unwilling participant. Willing participants require only the documented Willpower expenditure.' },
  },
  'mothers-touch': {
    primary: { page: 164, difficultyNote: "Target's current Rage, or five if the target has no Rage.", trigger: 'Touch another living being. This version cannot heal the caster.' },
  },
  'open-seal': {
    primary: { page: 161, trigger: 'Opening a magically sealed object additionally costs one Gnosis.' },
  },
  'predators-arsenal': {
    primary: false,
    additional: [{ id: 'notice-weapons', label: 'Notice concealed fangs or claws', page: 159, attribute: 'perception', ability: 'alertness', difficulty: 9, roller: 'target', requiresActivation: true, trigger: 'An observer examines a Homid who is carefully concealing the transformation.' }],
  },
  'prey-mind': {
    primary: { page: 159, difficulties: { Wilderness: 7, Urban: 9 } },
  },
  'scent-of-the-true-form': {
    primary: { page: 166, trigger: 'Garou and Kinfolk are recognized automatically. Other beings require one, two, or four successes according to their nature.' },
  },
  'sense-prey': {
    primary: { page: 159, difficulties: { Wilderness: 5, Urban: 7 } },
  },
  shroud: {
    primary: { page: 197, difficulties: { Twilight: 3, Indoors: 6, 'Bright sunlight': 9 } },
  },
  'spirit-of-the-lizard': {
    primary: false,
    additional: [{ id: 'strenuous-clinging', label: 'Cling during strenuous movement', page: 197, attribute: 'stamina', ability: 'athletics', difficulty: 7, requiresActivation: true, trigger: 'Reflexive check when fighting, moving faster than walking, or otherwise exerting yourself on a wall or ceiling.' }],
  },
  'two-tongues': {
    primary: false,
    additional: [{ id: 'hear-other-conversation', label: 'Detect the other conversation', page: 179, attribute: 'perception', ability: 'alertness', difficulty: 9, roller: 'target', requiresActivation: true, trigger: 'A suspicious listener tries to detect and understand the second conversation.' }],
  },
  'visions-of-duat': {
    additional: [{ id: 'detect-haunting', label: 'Detect a haunting', page: 192, attribute: 'perception', ability: 'occult', difficultyNote: 'The Storyteller sets difficulty according to the severity of the haunting.', requiresActivation: true, trigger: 'Look for a haunted area while the Gift is active.' }],
  },
  'visage-of-fenris': {
    primary: { page: 180, trigger: 'One success affects peers and non-Garou. A higher-rank Garou requires twice the difference in Rank as successes.' },
  },
  'wolf-at-the-door': {
    additional: [{ id: 'leave-home', label: 'Leave home despite the curse', page: 185, attribute: 'willpower', difficulty: 6, roller: 'target', requiresActivation: true, trigger: 'The affected human tries to leave home. Approaching wilderness additionally requires a Willpower expenditure.' }],
  },
  'blissful-ignorance': {
    additional: [{ id: 'find-hidden-garou', label: 'Find the hidden werewolf', page: 161, attribute: 'perception', ability: 'alertness', difficulty: 6, roller: 'target', requiresActivation: true, trigger: "Actively search. Each success on the Gift user's activation removes one search success." }],
  },
  'call-of-the-wyrm': {
    primary: { page: 169, difficulty: 7, opposed: true },
    additional: [{ id: 'resist-call', label: 'Resist the call', page: 169, attribute: 'willpower', difficulty: 7, roller: 'target', opposed: true, trigger: "A Wyrm creature resists the Garou's Manipulation + Performance roll." }],
  },
  'call-to-duty': {
    primary: { page: 166, targetDifficultyTrait: 'willpower', trigger: 'Call a named spirit. Summoning all nearby Gaian spirits instead costs two Gnosis and requires no roll.' },
  },
  calm: {
    primary: { page: 177, targetDifficultyTrait: 'willpower', trigger: 'For a frenzy-capable target without Rage, three successes end its frenzy.' },
  },
  'clap-of-thunder': {
    primary: false,
    additional: [{ id: 'resist-thunder', label: 'Resist the thunderclap', page: 189, attribute: 'willpower', difficulties: { Foe: 8, Packmate: 4 }, roller: 'target', trigger: 'Each character within twenty feet resists after the Garou spends one Gnosis. The caster must be in Homid, Glabro, or Crinos.' }],
  },
  'coils-of-the-serpent': {
    additional: [
      { id: 'aim-coils', label: 'Aim the coils', page: 197, attribute: 'dexterity', ability: 'brawl', difficulty: 6, requiresActivation: true, trigger: 'Spend a turn concentrating to aim the coils. Separate attacks against several targets use normal multiple-action penalties.' },
      { id: 'escape-coils', label: 'Break free of the coils', page: 197, attribute: 'strength', difficulty: 7, roller: 'target', requiresActivation: true, trigger: 'The victim must score more successes than the number of coils holding them.' },
    ],
  },
  'cutting-wind': {
    primary: { page: 200, difficulties: { 'Point-blank, within two yards': 4, 'Within twenty yards': 6, 'Up to forty yards': 8 }, trigger: 'Direct the gust as an attack. Its medium range is twenty yards, with the firearm range rules.' },
  },
  'form-mastery': {
    primary: false,
    additional: [{ id: 'partial-transformation', label: 'Partial transformation', page: 156, attribute: 'dexterity', ability: 'primal_urge', difficulty: 7, trigger: 'Use the standard partial-transformation action from p. 286. This Gift removes its usual Willpower cost.' }],
  },
  'grandmothers-touch': {
    primary: { page: 177, difficultyNote: "Target's current Rage, or five if the target has no Rage.", trigger: "As Mother's Touch, with permission to heal yourself." },
  },
  'hand-blade': {
    primary: false,
    additional: [
      { id: 'blade-attack', rollKind: 'attack', label: 'Attack with the hand blade', page: 193, attribute: 'dexterity', ability: 'melee', difficulty: 6, requiresActivation: true, trigger: 'Transform one or both hands by spending one Rage before making attacks.' },
      { id: 'blade-damage', rollKind: 'damage', addsAttackSuccesses: true, label: 'Hand blade damage', page: 193, attribute: 'strength', flatBonus: 2, difficulty: 6, requiresActivation: true, trigger: 'After a successful hand-blade attack, roll aggravated damage and include applicable extra attack successes.' },
    ],
  },
  'howl-of-the-banshee': {
    primary: { page: 179, difficulty: 6, difficultyNote: undefined },
    additional: [{ id: 'resist-howl', label: 'Resist the frightening howl', page: 179, attribute: 'willpower', difficulties: { Listener: 8, 'Fianna ally': 6 }, roller: 'target', trigger: 'A listener resists after the Garou howls. Failure causes flight for one turn per activation success.' }],
  },
  'jam-technology': {
    primary: { page: 154, difficulties: { Computer: 4, Phone: 5, Automobile: 7, Gun: 8, Knife: 9 }, trigger: 'Choose which device complexity to jam before rolling.' },
  },
  'kalis-tongue': {
    primary: { page: 173, difficultyNote: "The lower of the target's Rage and Willpower, minus three." },
  },
  'pulse-of-the-prey': {
    primary: { page: 161, trigger: 'Roll only if the quarry is actively hiding. Otherwise the location is revealed automatically.' },
  },
  'resist-temptation': {
    primary: { page: 195, difficulty: 6, difficultyNote: undefined, trigger: 'Difficulty six follows the default rule on p. 234. Mundane coercion fails automatically.' },
  },
  'salmon-swim': {
    additional: [{ id: 'water-leap', label: "Invoke Hare's Leap", page: 200, attribute: 'strength', ability: 'athletics', difficulty: 7, requiresActivation: true, trigger: "Use Hare's Leap while starting and ending the leap in sizable natural bodies of fresh water. Apply the resulting distance multiplier to the normal jumping roll." }],
  },
  'scent-of-sight': {
    primary: false,
    additional: [{ id: 'detect-obscured-scent', label: 'Detect an obscured scent', page: 159, attribute: 'perception', ability: 'primal_urge', difficulty: 6, trigger: 'The Storyteller may call for this roll when something actively masks its scent.' }],
  },
  'staredown': {
    primary: { page: 154, difficultyNote: "Five plus the target's Rank, if applicable.", trigger: 'Five successes force flight for the scene. Rage-bearing shapeshifters are prevented from attacking instead of fleeing.' },
  },
  'taking-the-forgotten': {
    primary: { page: 162, minimumSuccesses: 3, trigger: 'The item must already have been successfully stolen.' },
  },
  'bloody-feast': {
    additional: [{ id: 'frenzy-after-feast', label: 'Check for frenzy after feeding', page: 201, attribute: 'rage', difficultyNote: 'Use the normal frenzy difficulty for the current moon and circumstances (p. 262).', requiresActivation: true, trigger: 'The check occurs on the turn after activating the Gift.' }],
  },
  'control-complex-machine': {
    primary: { page: 184, label: 'Command a machine using Science', trigger: 'Choose Science or Computer for this activation. A standard laptop has difficulty eight.' },
    additional: [{ id: 'computer-activation', label: 'Command a machine using Computer', page: 184, attribute: 'manipulation', ability: 'computer', difficultyNote: 'The Storyteller sets difficulty from machine complexity; a standard laptop is eight.', trigger: 'Alternative activation pool. Pay the same one Willpower activation cost.' }],
  },
  chameleon: {
    primary: false,
    additional: [{ id: 'spot-chameleon', label: 'Spot the camouflaged werewolf', page: 157, attribute: 'perception', difficultyNote: "The Gift user's Wits + Stealth, reduced by three after the werewolf attacks.", roller: 'target', requiresActivation: true, trigger: 'An observer tries to see the werewolf. Sound and scent are unaffected.' }],
  },
  'dark-of-night': {
    primary: { page: 189, difficulty: 6, difficultyNote: undefined, opposed: true },
    additional: [{ id: 'resist-darkness', label: 'Resist the supernatural blindness', page: 189, attribute: 'gnosis', difficulty: 6, opposed: true, roller: 'target', trigger: "A target with Gnosis resists the caster's Manipulation + Subterfuge." }],
  },
  'direct-the-storm': {
    primary: { page: 190, targetDifficultyTrait: 'rage' },
    additional: [{ id: 'thrall-frenzy', label: 'Check for frenzy when directing a Thrall', page: 190, attribute: 'rage', difficulty: 7, trigger: 'The caster makes this additional check when controlling a Garou in the Thrall of the Wyrm.' }],
  },
  'eye-of-the-cobra': {
    primary: { page: 169, targetDifficultyTrait: 'willpower', minimumSuccesses: 3, trigger: 'Three successes bring the target to the Garou. Fewer successes start the movement without completing it.' },
  },
  gremlins: {
    primary: { page: 162, difficulties: { Computer: 4, Phone: 6, Car: 7, Gun: 8, Knife: 9 }, trigger: 'Three successes disable the device permanently. The Storyteller may award one to three dice for roleplaying.' },
  },
  'heart-claw': {
    primary: false,
    additional: [{ id: 'remove-claw', label: 'Remove the burrowing claw', page: 174, attribute: 'dexterity', ability: 'medicine', difficulty: 7, roller: 'target', requiresActivation: true, trigger: 'A victim or helper devotes a full turn to digging the claw out of the wound.' }],
  },
  'heart-of-fury': {
    primary: { page: 171, selfDifficultyTrait: 'rage', selfDifficultyPermanent: true },
    additional: [{ id: 'frenzy-after-fury', label: 'Check frenzy when the scene ends', page: 171, attribute: 'rage', difficultyNote: 'Use the normal frenzy difficulty for the current moon and circumstances (p. 262).', trigger: 'After the protected scene ends, spend one Willpower or make this check.' }],
  },
  'icy-chill-of-despair': {
    additional: [{ id: 'oppose-shadow-lord', label: 'Overcome supernatural dread', page: 190, attribute: 'willpower', difficulty: 8, roller: 'target', opposed: true, requiresActivation: true, trigger: "Anyone intending harm must exceed the caster's activation successes. Otherwise opposing the caster costs a Willpower point." }],
  },
  invisibility: {
    primary: { page: 198, difficulties: { 'Already concealed': 4, 'In the open': 6, 'In plain sight': 9 } },
    additional: [{ id: 'find-invisible-garou', label: 'Find the invisible werewolf', page: 198, attribute: 'perception', ability: 'alertness', difficulty: 8, roller: 'target', opposed: true, requiresActivation: true, trigger: "Actively search and exceed the caster's activation successes." }],
  },
  'ley-lines': {
    additional: [{ id: 'pierce-false-trail', label: 'Pierce the misleading trail', page: 179, attribute: 'perception', ability: 'occult', difficulty: 8, roller: 'target', opposed: true, requiresActivation: true, trigger: "Before tracking the Fianna, exceed the Gift user's successes. Otherwise the tracking attempt automatically botches." }],
  },
  'liars-craft': {
    primary: { page: 162, trigger: 'Tell the lie first. One success convinces an individual; three are required for a crowd.' },
  },
  pathfinder: {
    primary: { page: 162, label: 'Find a wilderness path', trigger: 'Use Survival in wilderness, or Streetwise in an urban environment.' },
    additional: [{ id: 'urban-path', label: 'Find an urban path', page: 162, attribute: 'perception', ability: 'streetwise', difficulty: 7, trigger: 'Alternative pool for an urban environment.' }],
  },
  'predators-many-eyes': {
    additional: [{ id: 'view-marked-predator', label: 'See through the marked predator', page: 186, attribute: 'perception', ability: 'primal_urge', difficulty: 7, trigger: 'After marking a predator with the primary roll, use the Territory roll on p. 187 to project your senses to it. Other Fera must consent.' }],
  },
  'pulse-of-the-invisible': {
    primary: { page: 165, trigger: 'No roll is needed when permanent Gnosis equals or exceeds the local Gauntlet.' },
  },
  scrying: {
    primary: { page: 198, difficulties: { 'No associated item': 10, 'Holding an item of the subject or place': 8 } },
  },
  shell: {
    primary: { page: 157, selfDifficultyTrait: 'rage' },
  },
  'silver-claws': {
    additional: [{ id: 'silver-frenzy', label: 'Check frenzy from silver pain', page: 171, attribute: 'rage', difficultyNote: 'Use the normal frenzy difficulty for the current moon and circumstances (p. 262).', requiresActivation: true, trigger: 'Check each turn on which current Rage exceeds Willpower while the silver claws are active.' }],
  },
  'trackless-waste': {
    additional: [{ id: 'navigate-waste', label: 'Navigate the bewitched wilderness', page: 187, attribute: 'perception', ability: 'primal_urge', difficulty: 6, roller: 'target', opposed: true, requiresActivation: true, trigger: "Another werewolf must exceed the Red Talon's activation successes to navigate normally. Humans fail automatically." }],
  },
  'wings-of-pegasus': {
    primary: false,
    additional: [{ id: 'flying-maneuver', label: 'Perform a fine flying maneuver', page: 174, attribute: 'dexterity', ability: 'athletics', difficultyNote: 'The Storyteller sets difficulty for the maneuver.', requiresActivation: true, trigger: 'Use this check for precise flying maneuvers after producing the wings.' }],
  },
  'venom-blood': {
    additional: [{ id: 'venom-damage', rollKind: 'damage', poolFromActivationSuccesses: true, label: 'Damage from contact with the venom', page: 181, poolNote: 'One damage die for each success on the activation roll.', difficulty: 6, requiresActivation: true, trigger: 'Roll aggravated damage when another character comes into contact with the transformed blood.' }],
  },
  'wrath-of-gaia': {
    primary: { page: 194, difficulty: 6, difficultyNote: undefined },
    additional: [{ id: 'resist-wrath', label: "Stand before Gaia's wrath", page: 194, attribute: 'willpower', difficulty: 7, roller: 'target', opposed: true, requiresActivation: true, trigger: "A Wyrm minion must match or exceed the caster's successes to avoid fleeing." }],
  },
  'balors-gaze': {
    additional: [{ id: 'resist-balor', label: "Resist Balor's gaze", page: 180, attribute: 'willpower', difficulty: 8, roller: 'target', opposed: true, requiresActivation: true, trigger: "A foe the Garou glares at must exceed the caster's successes to resist the crippling pain." }],
  },
  'bury-the-wolf': {
    primary: { page: 155, selfDifficultyTrait: 'willpower' },
  },
  'call-elemental': {
    additional: [{ id: 'persuade-elemental', label: 'Win the summoned elemental over', page: 199, attribute: 'manipulation', ability: 'occult', difficulty: 7, trigger: 'After the Gnosis summoning roll succeeds, make this second roll to secure help.' }],
  },
  'chill-of-early-frost': {
    primary: { page: 201, difficulties: { Winter: 4, Spring: 6, Summer: 9 } },
  },
  'clenched-jaw': {
    primary: false,
    additional: [
      { id: 'maintain-bite', label: 'Maintain the bite', page: 172, attribute: 'dexterity', ability: 'brawl', difficulty: 3, requiresActivation: true, trigger: 'After a successful bite and one Rage expenditure, roll another bite attack on each turn you maintain the grip.' },
      { id: 'hold-grip', bonusFromWillpower: true, label: 'Hold the jaw grip', page: 172, attribute: 'strength', poolNote: 'Add half the Gift user\'s Willpower, rounded up, to the Strength pool.', difficulty: 6, opposed: true, requiresActivation: true, trigger: "Resist the victim's attempt to tear free." },
      { id: 'escape-jaws', label: 'Tear free of the jaws', page: 172, attribute: 'strength', difficulty: 6, roller: 'target', opposed: true, requiresActivation: true, trigger: 'The victim opposes the enhanced Strength pool and suffers an additional health level when trying to tear free.' },
    ],
  },
  gnaw: {
    primary: { page: 160, flatBonus: 4, difficulties: { Wood: 3, 'Steel handcuffs': 6, 'Train-car coupling': 9 } },
  },
  'gift-of-the-porcupine': {
    primary: false,
    additional: [
      { id: 'quill-damage', rollKind: 'damage', label: 'Damage from the quills', page: 157, attribute: 'strength', flatBonus: 1, difficulty: 6, requiresActivation: true, trigger: 'Roll aggravated damage against someone the transformed werewolf tackles, grapples, or immobilizes.' },
      { id: 'striker-quill-damage', label: 'Damage to a bare-handed attacker', page: 157, attribute: 'strength', difficulty: 6, roller: 'target', requiresActivation: true, trigger: 'An attacker striking with bare flesh and fewer than five attack successes takes aggravated damage using their own Strength.' },
    ],
  },
  'grasp-the-beyond': {
    additional: [{ id: 'resist-passage', label: 'Resist being taken through the Gauntlet', page: 165, attribute: 'willpower', difficulty: 6, roller: 'target', opposed: true, trigger: "An unwilling subject's successes subtract from the Garou's Gnosis successes." }],
  },
  phantasm: {
    additional: [{ id: 'see-through-phantasm', label: 'See through the illusion', page: 180, attribute: 'perception', ability: 'alertness', difficulty: 6, roller: 'target', opposed: true, requiresActivation: true, trigger: "An observer with cause for doubt must exceed the caster's successes." }],
  },
  'roll-over': {
    primary: { page: 167, difficulty: 6, difficultyNote: undefined, opposed: true, trigger: 'Extended Willpower contest. A margin of three accumulated successes causes submission or ends the contest if an opponent wins.' },
    additional: [{ id: 'resist-submission', label: 'Resist submission', page: 167, attribute: 'willpower', difficulty: 6, roller: 'target', opposed: true, trigger: "Roll each round of the extended Willpower contest against the Gift user's result." }],
  },
  'signal-rider': {
    primary: false,
    additional: [{ id: 'conference-transport', label: 'Ride an online conference connection', page: 184, attribute: 'wits', ability: 'computer', difficulty: 7, trigger: 'For online conferencing software, this check accompanies the normal one Willpower and one Gnosis expenditure. Maximum range is Gnosis times five miles.' }],
  },
  'spirit-drain': {
    primary: { page: 165, difficulty: 6, difficultyNote: undefined, opposed: true },
    additional: [{ id: 'resist-drain', label: 'Resist the spiritual drain', page: 165, attribute: 'gnosis', difficulty: 6, roller: 'target', opposed: true, trigger: "The spirit resists the Gift user's Gnosis roll." }],
  },
  'umbral-dodge': {
    primary: false,
    additional: [{ id: 'umbral-dodge', label: 'Dodge through the Gauntlet', page: 162, attribute: 'dexterity', ability: 'athletics', difficultyNote: 'The higher of the normal dodge difficulty plus one and the local Gauntlet.', trigger: 'Spend one Gnosis while dodging a close-range attack. It must be evaded completely to move the attacker across the Gauntlet.' }],
  },
  'wasp-talons': {
    primary: { page: 174, difficulties: { 'Point-blank, within two yards': 4, 'Within twenty yards': 6, 'Up to forty yards': 8 }, trigger: 'Attack as though firing a gun with a medium range of twenty yards. Claws regrow on the following turn.' },
    additional: [{ id: 'talon-damage', rollKind: 'damage', addsAttackSuccesses: true, label: 'Flying claw damage', page: 174, attribute: 'strength', flatBonus: 1, difficulty: 6, trigger: 'After a successful flying-claw hit, calculate damage as a normal claw attack and include applicable extra attack successes.' }],
  },
  'whelp-body': {
    primary: { page: 162, targetDifficultyTrait: 'willpower', opposed: true },
    additional: [{ id: 'resist-whelp-body', label: 'Resist physical weakening', page: 162, poolNote: "Use the higher of the victim's Gnosis and Stamina.", difficultyNote: "The Gift user's Gnosis.", roller: 'target', opposed: true, trigger: "The victim's roll opposes the Garou's activation roll." }],
  },
  'fabric-of-the-mind': {
    primary: { page: 170, trigger: 'Extended roll. Accumulate successes across turns until choosing to finish the creature.' },
  },
  'fetish-doll': {
    primary: { page: 199, label: 'Build and enchant the doll', difficulty: 8, difficultyNote: undefined, trigger: 'Spend one week constructing a doll with a part of the victim or something belonging to them.' },
    additional: [{ id: 'harm-through-doll', label: 'Harm the victim through the doll', page: 199, attribute: 'intelligence', ability: 'medicine', targetDifficultyTrait: 'willpower', trigger: 'Use a completed doll. Each success inflicts one aggravated health level, soakable when the victim can soak aggravated damage. The doll is exhausted after ten successes.' }],
  },
  'invoke-the-spirits-of-the-storm': {
    additional: [
      { id: 'lightning-strike', rollKind: 'attack', cost: { gnosis: 1 }, label: 'Aim summoned lightning', page: 201, attribute: 'wits', ability: 'occult', difficulty: 6, requiresActivation: true, trigger: 'During a summoned thunderstorm, spend Gnosis to call lightning at a foe.' },
      { id: 'lightning-damage', rollKind: 'damage', label: 'Lightning damage', page: 201, pool: 10, difficulty: 6, requiresActivation: true, trigger: 'A lightning strike inflicts ten dice of aggravated damage.' },
    ],
  },
  'malleable-spirit': {
    primary: { page: 166, difficulties: { 'Change characteristics': 6, 'Change disposition': 7, 'Change spirit type': 9 }, opposed: true },
    additional: [{ id: 'resist-reshaping', label: 'Resist spiritual reshaping', page: 166, attribute: 'gnosis', difficultyNote: "The Gift user's Gnosis.", roller: 'target', opposed: true, trigger: "The spirit's resistance opposes the Garou's Gnosis roll." }],
  },
  obedience: {
    additional: [{ id: 'resist-obedience', label: 'Resist the command', page: 191, attribute: 'willpower', difficulty: 8, roller: 'target', opposed: true, trigger: "Listeners must match or exceed the Garou's activation successes." }],
  },
  'part-the-veil': {
    primary: { page: 155, difficulty: 6, difficultyNote: undefined, minimumSuccesses: 1 },
  },
  survivor: {
    primary: { page: 176, difficulty: 6, difficultyNote: undefined },
  },
  'thieving-talons-of-the-magpie': {
    primary: { page: 163, minimumSuccesses: 3, targetDifficultyTrait: 'willpower' },
  },
  'thousand-forms': {
    primary: { page: 163, trigger: 'Normal animal transformation. Spend one Gnosis initially; subsequent normal-animal transformations this scene require no further Gnosis.' },
    additional: [{ id: 'mythical-form', label: 'Assume a mythical animal form', page: 163, attribute: 'intelligence', ability: 'animal_ken', difficulty: 9, trigger: 'Spend an additional Gnosis to take a permitted mythical form within the Gift\'s normal size limits.' }],
  },
  'ultimate-argument-of-logic': {
    primary: { page: 166, minimumSuccesses: 3 },
  },
  'wall-of-granite': {
    primary: false,
    additional: [{ id: 'wall-soak', rollKind: 'soak', label: 'Stone wall soak', page: 168, pool: 10, difficulty: 6, requiresActivation: true, trigger: 'Use the wall\'s own ten-die soak pool. Fifteen health levels must penetrate the wall at a point to breach it.' }],
  },
  'break-the-bonds': {
    primary: false,
    additional: [{ id: 'break-mental-bond', label: 'Break another person\'s mental bonds', page: 168, attribute: 'manipulation', ability: 'leadership', difficultyNote: "Eleven minus the target's Willpower.", trigger: 'Use this roll to free another mind. The caster is automatically immune to supernatural coercion and treats physical restraints as Strength fifteen.' }],
  },
  'renew-the-cycle': {
    primary: { page: 195, difficulty: 8, opposed: true, trigger: 'A resisted Gnosis versus Willpower contest. The target\'s age determines Gnosis expenditure.' },
    additional: [{ id: 'resist-renewal', label: 'Resist return to the natural cycle', page: 195, attribute: 'willpower', difficulty: 8, roller: 'target', opposed: true, trigger: "The undead target resists the Garou's Gnosis roll." }],
  },
};
