import type { GiftRollOverride } from './giftSheetRollData';

/**
 * Additional checks and corrections verified against the local W20 core PDF.
 * Page references are printed page numbers. Unspecified difficulties use the
 * normal difficulty of six (p. 234). Existing executable rule actions remain
 * the authority for their effects, costs, consumption and duration.
 */
export const ITEM_ROLL_OVERRIDES: Readonly<Record<string, GiftRollOverride>> = {
  'merit-alcohol-tolerance': {
    primary: {
      label: 'Resist intoxication',
      attribute: 'stamina',
      difficulty: 7,
      page: 472,
      trigger: 'Shake off coordination penalties from natural intoxicants. This does not protect against poisons or wholly artificial drugs.',
    },
  },
  'merit-mixed-morph': {
    primary: {
      label: 'Partial transformation',
      attribute: 'dexterity',
      ability: 'primal_urge',
      difficulty: 6,
      page: 472,
      trigger: 'Partially change form under the rules on p. 286. The one-point Merit requires one Willpower point. The five-point Merit removes that cost.',
    },
  },
  'merit-metamorph': {
    primary: {
      label: 'Choose form when unconscious',
      attribute: 'wits',
      ability: 'primal_urge',
      difficulty: 8,
      page: 473,
      trigger: 'When losing consciousness, choose the form assumed instead of reverting to breed form. Ordinary changes with this Merit require no roll.',
    },
  },
  'merit-berserker': {
    additional: [{
      id: 'involuntary-frenzy',
      label: 'Check involuntary frenzy',
      attribute: 'rage',
      difficultyNote: 'Use the standard frenzy difficulty for the current circumstances.',
      page: 476,
      trigger: 'A circumstance triggers frenzy. Deliberately entering berserk frenzy uses the Merit without a roll.',
    }],
  },
  'merit-eidetic-memory': {
    primary: {
      label: 'Concentrate under stress',
      attribute: 'perception',
      ability: 'alertness',
      difficulty: 6,
      page: 476,
      trigger: 'Concentrate to absorb sensory detail under stressful conditions with distractions.',
    },
  },
  'merit-danger-sense': {
    primary: {
      label: 'Sense unsuspected danger',
      attribute: 'perception',
      ability: 'alertness',
      difficultyNote: 'The Storyteller sets the difficulty according to the immediacy of the danger.',
      roller: 'storyteller',
      page: 483,
      trigger: 'The character is in danger without knowing it. The Storyteller rolls secretly and describes any warning.',
    },
  },
  'merit-kinfolk-wolf-sense': {
    primary: {
      label: 'Consult wolf-sense',
      attribute: 'wits',
      difficulty: 6,
      page: 382,
      trigger: 'The Storyteller may offer advice about an action that would be foolish by wolf or Garou standards after a successful roll.',
    },
  },
  'merit-silver-tolerance': {
    primary: {
      label: 'Soak silver damage',
      attribute: 'stamina',
      poolNote: 'Stamina plus armor eligible to soak this attack.',
      difficulty: 8,
      page: 483,
      trigger: 'Soak silver damage in any form. The damage retains its original type.',
    },
  },
  'fetish-harmony-flute': {
    additional: [{
      id: 'play',
      label: 'Play the activated flute',
      ability: 'performance',
      poolNote: 'The Storyteller chooses the Attribute to pair with Performance. The flute does not specify one.',
      difficulty: 6,
      page: 221,
      requiresActivation: true,
      trigger: 'Play after activating the flute. Its influence lasts while the music continues.',
    }],
  },
  'fetish-runestones': {
    primary: {
      label: 'Read the runestones',
      attribute: 'gnosis',
      difficultyNote: 'The Storyteller sets difficulty based on the complexity of the reading.',
      page: 227,
      trigger: 'Activate the divinatory fetish. Successes determine how much truth the vision reveals.',
    },
  },
  'fetish-ironhammer': {
    additional: [{
      id: 'throw',
      label: 'Throw the ironhammer',
      attribute: 'dexterity',
      ability: 'athletics',
      difficulty: 6,
      page: 225,
      trigger: 'Throw up to ten yards per Strength dot. The hammer returns after the toss. Its damage is Strength +2 aggravated and Garou can soak it.',
    }],
  },
  'fetish-jarlhammer': {
    additional: [{
      id: 'throw',
      label: 'Throw the jarlhammer',
      attribute: 'dexterity',
      ability: 'athletics',
      difficulty: 7,
      page: 226,
      trigger: 'Only a werewolf can throw it accurately, up to five yards per Strength dot. Spear-Chaser triples this range and ignores range penalties (p. 227). Damage is Strength +6 silver aggravated.',
    }],
  },
  'fetish-personal-umbral-digital-application': {
    additional: [{
      id: 'execute-stored-rite',
      label: 'Execute a stored rite',
      poolNote: 'Use the stored rite’s own roll and difficulty. Rolls depending on outside factors are made when the rite executes.',
      page: 226,
      referenceOnly: true,
      trigger: 'Each activation executes one stored rite. The rite’s stored Gnosis returns on successful execution; failure loses the rite and releases that Gnosis for normal recovery.',
    }],
  },
  'talen-bane-arrows': {
    additional: [{
      id: 'damage-bane',
      label: 'Bane arrow damage',
      pool: 3,
      difficulty: 6,
      page: 228,
      requiresActivation: true,
      trigger: 'An activated Bane arrow hits a Bane automatically and inflicts three dice of aggravated damage.',
    }],
  },
  'talen-nightshade': {
    additional: [{
      id: 'spot-shadow',
      label: 'Spot the shadow',
      poolNote: 'The Storyteller chooses the appropriate spotting pool and difficulty.',
      roller: 'target',
      page: 229,
      requiresActivation: true,
      referenceOnly: true,
      trigger: 'Only an observer actively searching for the shadowed user in darkness may attempt a spotting roll.',
    }],
  },
  'equipment-trashcan-lid': {
    additional: [{
      id: 'employ',
      label: 'Employ the trashcan lid',
      attribute: 'dexterity',
      ability: 'melee',
      difficulty: 6,
      page: 292,
      trigger: 'Successfully employ the lid before applying its two armor dice.',
    }],
  },
};
