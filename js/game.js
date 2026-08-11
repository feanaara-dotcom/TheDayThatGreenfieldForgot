(() => {
  'use strict';

  const STORAGE_KEY = 'greenfield-game-state';
  const SOUND_STORAGE_KEY = 'greenfield-sound-enabled';
  const STATE_VERSION = 8;
  const stage = document.querySelector('#game-stage');
  const restartButton = document.querySelector('#restart-game');
  const soundButton = document.querySelector('#sound-toggle');
  const creatorButton = document.querySelector('#about-creator');
  const inventoryIndicator = document.querySelector('#inventory-indicator');
  const backgroundMusic = document.querySelector('#background-music');

  const TEXT = {
    intro: `Greenfield is usually a quiet town. People go to work, children go to school, shops open in the morning, and the market is always busy. But today something is different.

People wake up and understand that they can’t remember yesterday. They remember their names, their families, their jobs and their usual routines, but yesterday is completely empty.

Then three strange doors appear in the town square.

Nobody knows where they come from.

Near the doors, there is a mysterious man in a coat. He has a silver pocket watch in his hand.`,
    farmer: `My name is Daniel, and I sell vegetables at Greenfield Market. I usually grow cucumbers, tomatoes and carrots in my garden. Cucumbers grow quickly, and my customers often buy them for salads. Carrots don’t need much space, so I always have a lot of them.

I love broccoli, but my wife and children don’t eat it. I don’t mind selling it, but I don't have it in my garden. Also, I never grow mushrooms because they need different conditions. I buy them from another farmer when customers ask for them.

I would like to grow pumpkins. They are beautiful, but they need a lot of space, and my garden isn’t big enough, so these ones are not mine. I also sell garlic from my garden, although it is more difficult to grow than berries, which I grow as well.`,
    mum: `My name is Emma, and I live with my husband and our son Ben. Ben loves birthday parties, and his birthday is in August. He always invites several friends to our house.

Ben prefers strawberries to raspberries. He doesn’t mind raspberries in yoghurt, but he never asks for them on a cake. He likes grapes because they are small and easy to eat. He absolutely hates cherries, so we don’t usually have them at home.

Ben’s friends often ask for a watermelon at summer parties, but watermelons are very heavy. I can’t carry a large one home on my own. Pineapples are smaller, and Ben thinks they are more interesting than melons.

This morning, I found a birthday card on the kitchen table. In the fridge there was a small piece of cake with black- and redcurrants on it. I also saw a few plums under the table and a piece of pear in the bin. But I don’t remember buying anything. I don’t remember WHAT TIME the party started.`,
    waitress: `My name is Sofia, and I work in a small café near the market. My salary isn’t very high, so I always compare prices carefully. I usually take a short shopping list and enough money for only a few things.

Although I prefer pears to apples (because they are softer and sweeter), they are often more expensive. Apples are cheaper, and they stay fresh for longer, so I usually buy them.

Blueberries are my favourite berries, but they are usually the most expensive berries at the market. Blackberries are sometimes smaller and less sweet, but they cost less. I don’t mind them in desserts.

I like eggplants, but zucchini are usually cheaper and easier to cook. Eggplants are often larger, but this doesn’t always make them better. Strawberries look beautiful, although they can be too expensive for me.

This morning, I found a shopping list in my coat pocket. I can't remember what I bought yesterday.`
  };

  const CHARACTER_LABELS = {
    farmer: 'Daniel',
    mum: 'Emma',
    waitress: 'Sofia'
  };

  const STORY_CTA_LABELS = {
    farmer: 'What does the farmer grow in his garden?',
    mum: 'I know what fruit and berries you bought yesterday!',
    waitress: "What was probably on Sofia's yesterday's shopping list?"
  };

  const SCENE_ASSETS = {
    front: 'assets/images/front/front-page-new.webp',
    market: 'assets/images/the-market.webp',
    farmer: {
      sad: 'assets/images/scenes/the-sad-farmer.webp',
      happy: 'assets/images/scenes/the-happy-farmer.webp',
      returned: 'assets/images/scenes/the-second-returned-memory.webp',
      map: 'assets/images/scenes/the-hospital-map.webp'
    },
    mum: {
      sad: 'assets/images/scenes/the-sad-mum.webp',
      happy: 'assets/images/scenes/the-happy-mum.webp',
      returned: 'assets/images/scenes/the-first-returned-memory.webp'
    },
    waitress: {
      sad: 'assets/images/scenes/the-sad-waitress.webp',
      happy: 'assets/images/scenes/the-happy-waitress.webp',
      returned: 'assets/images/scenes/the-third-returned-memory.webp'
    },
    hospital: {
      hall: 'assets/images/hospital/the-hospital-hall.webp',
      clock: 'assets/images/hospital/the-clock.webp',
      note: 'assets/images/hospital/the-note.webp',
      nurse: 'assets/images/hospital/the-nurse.webp',
      plan: 'assets/images/scenes/the-hospital-map.webp',
      nurseRequest: 'assets/images/hospital/nurse-request.webp',
      patients1: 'assets/images/hospital/patients-1.webp',
      patients2: 'assets/images/hospital/patients-2.webp',
      patients3: 'assets/images/hospital/patients-3.webp',
      computerSystem: 'assets/images/hospital/computer-system.webp',
      computer: 'assets/images/hospital/computer.webp',
      patientRoom: 'assets/images/hospital/patient-room.webp',
      patient: 'assets/images/hospital/patient.webp',
      patientNotes: 'assets/images/hospital/patient-notes-new.webp',
      patientAfterNotes: 'assets/images/hospital/patient-after-notes.webp',
      patientWithCards: 'assets/images/hospital/patient-with-cards.webp',
      patientGivesGear: 'assets/images/hospital/patient-gives-gear.webp',
      medicalSymbol: 'assets/images/hospital/medical-symbol.webp',
      specialGear: 'assets/images/hospital/memory/special/silver-gear.webp',
      specialTower: 'assets/images/hospital/memory/special/the-tower.webp'
    },
    about: {
      avatar: 'assets/images/about/ekaterina-semina-avatar.webp'
    },
    tower: {
      tooLate: 'assets/images/tower/too-late.webp',
      missingPart: 'assets/images/tower/missing-part.webp',
      gearFound: 'assets/images/tower/gear-found.webp',
      memoriesBack: 'assets/images/tower/memories-back.webp'
    },
    end: 'assets/images/end/the-end.webp'
  };

  const HOSPITAL_LOCATIONS = [
    { id: 'room-201', label: 'Room 201', left: 9.0, top: 27.4, width: 13.4, height: 18.7 },
    { id: 'room-203', label: 'Room 203', left: 22.5, top: 27.4, width: 14.1, height: 18.7 },
    { id: 'room-dentist', label: 'Dentist', left: 36.9, top: 27.4, width: 12.8, height: 18.7 },
    { id: 'room-207', label: 'Room 207', left: 49.9, top: 27.4, width: 13.5, height: 18.7 },
    { id: 'room-surgery', label: 'Surgery', left: 63.8, top: 27.4, width: 12.7, height: 18.7 },
    { id: 'room-210', label: 'Room 210', left: 76.8, top: 27.4, width: 13.6, height: 18.7 },
    { id: 'stairs-left', label: 'Stairs — left', left: 9.0, top: 46.3, width: 11.7, height: 22.4 },
    { id: 'nurses-station', label: "Nurses' Station", left: 29.6, top: 51.2, width: 13.5, height: 12.5 },
    { id: 'waiting-area', label: 'Waiting Area', left: 48.4, top: 51.4, width: 14.4, height: 13.0 },
    { id: 'lift', label: 'Lift', left: 67.2, top: 51.2, width: 7.7, height: 14.6 },
    { id: 'stairs-right', label: 'Stairs — right', left: 79.9, top: 46.3, width: 10.6, height: 22.4 },
    { id: 'room-212', label: 'Room 212', left: 9.0, top: 69.2, width: 20.5, height: 17.5 },
    { id: 'room-215', label: 'Room 215', left: 29.7, top: 69.2, width: 20.1, height: 17.5 },
    { id: 'room-218', label: 'Room 218', left: 50.0, top: 69.2, width: 19.7, height: 17.5 },
    { id: 'room-220', label: 'Room 220', left: 70.0, top: 69.2, width: 20.4, height: 17.5 }
  ];

  const ALLOWED_HOSPITAL_LOCATIONS = new Set(HOSPITAL_LOCATIONS.map((location) => location.id));

  const CONDITIONS = [
    {
      id: 'stomachache', code: 'S03', label: 'Stomachache', patientId: 'p1-stomachache',
      view: 'patients-1', left: 6.5, top: 27, width: 18, height: 61
    },
    {
      id: 'headache', code: 'H66', label: 'Headache', patientId: 'p1-headache',
      view: 'patients-1', left: 26.5, top: 27, width: 17, height: 58
    },
    {
      id: 'toothache', code: 'T80', label: 'Toothache', patientId: 'p1-toothache',
      view: 'patients-1', left: 55.5, top: 14, width: 15, height: 69
    },
    {
      id: 'backache', code: 'B04', label: 'Backache', patientId: 'p1-backache',
      view: 'patients-1', left: 73.5, top: 7, width: 19, height: 78
    },
    {
      id: 'earache', code: 'E79', label: 'Earache', patientId: 'p2-earache',
      view: 'patients-2', left: 0.5, top: 22, width: 25, height: 73
    },
    {
      id: 'cold-with-temperature', code: 'C25', label: 'Cold with a temperature', patientId: 'p2-cold',
      view: 'patients-2', left: 25.5, top: 17, width: 24, height: 75
    },
    {
      id: 'runny-nose', code: 'R98', label: 'Runny nose', patientId: 'p2-runny-nose',
      view: 'patients-2', left: 55, top: 20, width: 20, height: 73
    },
    {
      id: 'eyesight-problems', code: 'Y72', label: 'Eyesight problems', patientId: 'p2-eyesight',
      view: 'patients-2', left: 75, top: 11, width: 22, height: 78
    },
    {
      id: 'leg-hurts', code: 'L47', label: 'Leg hurts', patientId: 'p3-leg',
      view: 'patients-3', left: 6.5, top: 27, width: 24, height: 70
    },
    {
      id: 'going-to-be-sick', code: 'V60', label: 'Going to be sick', patientId: 'p3-sick',
      view: 'patients-3', left: 28, top: 28, width: 25, height: 61
    },
    {
      id: 'allergic', code: 'A83', label: 'Allergic', patientId: 'p3-allergic',
      view: 'patients-3', left: 72, top: 6, width: 24, height: 90
    }
  ];

  const CONDITION_BY_ID = new Map(CONDITIONS.map((condition) => [condition.id, condition]));
  const PATIENT_BY_ID = new Map(CONDITIONS.map((condition) => [condition.patientId, condition]));
  const CONDITION_IDS = new Set(CONDITIONS.map((condition) => condition.id));
  const PATIENT_IDS = new Set(CONDITIONS.map((condition) => condition.patientId));
  const CONDITION_ORDER_IDS = CONDITIONS.map((condition) => condition.id);
  const CODE_SORTED_CONDITION_IDS = [...CONDITIONS]
    .sort((first, second) => first.code.localeCompare(second.code))
    .map((condition) => condition.id);
  const PATIENT_VIEWS = new Set(['patients-1', 'patients-2', 'patients-3']);
  const PATIENT_NAVIGATION = {
    'patients-1': { left: 'patients-2', right: 'patients-3' },
    'patients-2': { left: 'patients-3', right: 'patients-1' },
    'patients-3': { left: 'patients-1', right: 'patients-2' }
  };

  const WORD_BANK = [
    { id: 'word-01', value: 'be' },
    { id: 'word-02', value: 'come' },
    { id: 'word-03', value: 'be' },
    { id: 'word-04', value: 'have' },
    { id: 'word-05', value: 'at' },
    { id: 'word-06', value: 'to' },
    { id: 'word-07', value: 'about' },
    { id: 'word-08', value: 'can' },
    { id: 'word-09', value: 'hear' },
    { id: 'word-10', value: 'look' },
    { id: 'word-11', value: 'run' },
    { id: 'word-12', value: 'see' },
    { id: 'word-13', value: 'take' },
    { id: 'word-14', value: 'for' },
    { id: 'word-15', value: 'leave' },
    { id: 'word-16', value: 'give' }
  ];
  const WORD_TOKEN_IDS = new Set(WORD_BANK.map((token) => token.id));
  const WORD_BY_ID = new Map(WORD_BANK.map((token) => [token.id, token]));
  const NOTES_ANSWERS = [
    'was', 'came', 'was', 'had', 'at', 'to', 'about', 'could',
    'heard', 'looked', 'ran', 'saw', 'took', 'for', 'left', 'gave'
  ];

  const CLOCK_TOWER_DIALOGUES = {
    clockTooLate: {
      state: 'too-late',
      asset: SCENE_ASSETS.tower.tooLate,
      alt: 'The sad Clock Keeper stands beside the stopped tower clock.',
      next: 'clockMissingPart',
      lines: [
        { speaker: 'player', text: 'Are you OK? You look very sad.' },
        { speaker: 'Clock Keeper', text: 'No, I’m not. I’m afraid we are too late.' },
        { speaker: 'player', text: 'But I have found all the lost memories.' },
        { speaker: 'Clock Keeper', text: 'Yes, you have. You did very well. But there is still a problem.' }
      ]
    },
    clockMissingPart: {
      state: 'missing-part',
      asset: SCENE_ASSETS.tower.missingPart,
      alt: 'The Clock Keeper shows the watch with its missing gear.',
      next: 'clockGearFound',
      requiresGear: true,
      lines: [
        { speaker: 'Clock Keeper', text: 'We need to start the tower clock, but a small gear from my watch is missing. Without it, the clock cannot work.' }
      ]
    },
    clockGearFound: {
      state: 'gear-found',
      asset: SCENE_ASSETS.tower.gearFound,
      alt: 'The player offers the missing gear to the surprised Clock Keeper.',
      next: 'clockMemoriesBack',
      lines: [
        { speaker: 'player', text: 'A gear? Wait! I have a gear from a clock.' },
        { speaker: 'Clock Keeper', text: 'The missing gear! You found it! That’s brilliant!' }
      ]
    },
    clockMemoriesBack: {
      state: 'memories-back',
      asset: SCENE_ASSETS.tower.memoriesBack,
      alt: 'The repaired watch glows as Greenfield’s memories return.',
      next: 'end',
      lines: [
        { speaker: 'Clock Keeper', text: 'It fits! It is working!' },
        { speaker: 'player', text: 'Will the memories return?' },
        { speaker: 'Clock Keeper', text: 'Yes. We cannot bring the day back, but we can save its memories.' },
        { speaker: 'Clock Keeper', text: 'Yesterday will not be forgotten.' },
        { speaker: 'player', text: 'We did it! The memories are safe!' }
      ]
    }
  };

  const MEMORY_CARDS = [
    ...CONDITIONS.flatMap((condition) => [
      {
        id: `patient-${condition.id}`,
        pairId: condition.id,
        kind: 'patient',
        src: `assets/images/hospital/memory/patients/${condition.id}.webp`,
        label: `${condition.label} patient`
      },
      {
        id: `problem-${condition.id}`,
        pairId: condition.id,
        kind: 'problem',
        src: `assets/images/hospital/memory/problems/${condition.id}.webp`,
        label: condition.label
      }
    ]),
    {
      id: 'special-gear', pairId: 'special-clue', kind: 'special',
      src: SCENE_ASSETS.hospital.specialGear, label: 'A silver clock gear'
    },
    {
      id: 'special-tower', pairId: 'special-clue', kind: 'special',
      src: SCENE_ASSETS.hospital.specialTower, label: 'A clock tower'
    }
  ];
  const MEMORY_CARD_BY_ID = new Map(MEMORY_CARDS.map((card) => [card.id, card]));
  const MEMORY_CARD_IDS = new Set(MEMORY_CARDS.map((card) => card.id));
  const MEMORY_PAIR_IDS = new Set([...CONDITIONS.map((condition) => condition.id), 'special-clue']);

  const FARMER_ITEMS = [
    { id: 'mushrooms', label: 'Mushrooms', left: 7.6, top: 36.7, width: 17.8, height: 27.4 },
    { id: 'broccoli', label: 'Broccoli', left: 25.2, top: 36.7, width: 22.4, height: 27.5 },
    { id: 'carrots', label: 'Carrots', left: 47.3, top: 36.7, width: 21.6, height: 27.5 },
    { id: 'pumpkins', label: 'Pumpkins', left: 68.4, top: 36.7, width: 23.2, height: 27.5 },
    { id: 'garlic', label: 'Garlic', left: 0, top: 64.3, width: 19.1, height: 34.6 },
    { id: 'cucumbers', label: 'Cucumbers', left: 18.4, top: 64.3, width: 20.1, height: 34.6 },
    { id: 'tomatoes', label: 'Tomatoes', left: 37.6, top: 64.3, width: 20.9, height: 34.6 },
    { id: 'berries', label: 'Berries', left: 57.6, top: 64.3, width: 22.1, height: 34.6 },
    { id: 'potatoes', label: 'Potatoes', left: 78.5, top: 64.3, width: 21.5, height: 34.6 }
  ];

  const MUM_ITEMS = [
    { id: 'raspberries', label: 'Raspberries' },
    { id: 'strawberries', label: 'Strawberries' },
    { id: 'grapes', label: 'Grapes' },
    { id: 'watermelon', label: 'Watermelon' },
    { id: 'pineapple', label: 'Pineapple' },
    { id: 'pears', label: 'Pears' },
    { id: 'plums', label: 'Plums' },
    { id: 'cherries', label: 'Cherries' },
    { id: 'black-currants', label: 'Black currants' },
    { id: 'red-currants', label: 'Red currants' }
  ];

  const WAITRESS_ITEMS = [
    { id: 'pears', label: 'Pears' },
    { id: 'apples', label: 'Apples' },
    { id: 'blueberries', label: 'Blueberries' },
    { id: 'blackberries', label: 'Blackberries' },
    { id: 'eggplants', label: 'Eggplants' },
    { id: 'zucchini', label: 'Zucchini' },
    { id: 'strawberries', label: 'Strawberries' }
  ];

  const CORRECT = {
    farmer: new Set(['cucumbers', 'tomatoes', 'carrots', 'garlic', 'berries']),
    mum: new Set([
      'strawberries',
      'grapes',
      'pineapple',
      'black-currants',
      'red-currants',
      'plums',
      'pears'
    ]),
    waitress: new Set(['apples', 'blackberries', 'zucchini'])
  };

  const ALLOWED_ITEMS = {
    farmer: new Set(FARMER_ITEMS.map((item) => item.id)),
    mum: new Set(MUM_ITEMS.map((item) => item.id)),
    waitress: new Set(WAITRESS_ITEMS.map((item) => item.id))
  };

  const ALLOWED_SCENES = new Set([
    'frontPage',
    'market',
    'farmer',
    'mum',
    'waitress',
    'firstMemory',
    'secondMemory',
    'hospitalMap',
    'thirdMemory',
    'hospitalHall',
    'hospitalMemories',
    'hospitalPlan',
    'hospitalWrongRoom',
    'nurse',
    'nurseRequest',
    'patients',
    'computerSystem',
    'computerMemory',
    'memoryNurse',
    'patientRoom',
    'patientIntro',
    'patientNotesIntro',
    'patientNotesExercise',
    'patientPrintedQuestion',
    'patientWithCards',
    'patientGivesGear',
    'purpleDoorEntry',
    'clockTooLate',
    'clockMissingPart',
    'clockGearFound',
    'clockMemoriesBack',
    'end'
  ]);

  function blankAssignments() {
    return Object.fromEntries(CONDITIONS.map((condition) => [condition.patientId, null]));
  }

  function shuffled(values) {
    const result = [...values];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  function ordersMatch(first, second) {
    return first.length === second.length && first.every((value, index) => value === second[index]);
  }

  function queueOrderIsForbidden(order) {
    return ordersMatch(order, CONDITION_ORDER_IDS) || ordersMatch(order, CODE_SORTED_CONDITION_IDS);
  }

  function createQueueOrder() {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const order = shuffled(CONDITION_ORDER_IDS);
      if (!queueOrderIsForbidden(order)) return order;
    }
    return [...CONDITION_ORDER_IDS.slice(4), ...CONDITION_ORDER_IDS.slice(0, 4)];
  }

  function ensureQueueOrder() {
    const queue = gameState.hospital.queue;
    if (!validUniqueOrder(queue.ticketOrder, CONDITION_IDS, CONDITIONS.length) ||
      queueOrderIsForbidden(queue.ticketOrder)) {
      queue.ticketOrder = createQueueOrder();
      return true;
    }
    return false;
  }

  function newState() {
    return {
      version: STATE_VERSION,
      scene: 'frontPage',
      teacherCreditSeen: false,
      introSeen: false,
      mysteriousManSeen: false,
      doorsUnlocked: { green: true, blue: false, purple: false },
      completed: { farmer: false, mum: false, waitress: false },
      storySeen: { farmer: false, mum: false, waitress: false },
      currentCharacter: null,
      branchStep: null,
      selected: { farmer: [], mum: [], waitress: [] },
      memoryAnswers: { mumClockSolved: false },
      blueDoorAnnouncementSeen: false,
      purpleDoorAnnouncementSeen: false,
      purpleDoorAnnouncementOpen: false,
      audio: {
        actualPlaying: false,
        currentTime: 0
      },
      hospital: {
        selectedLocation: null,
        confirmationOpen: false,
        nurseDialogueStep: 'intro',
        queue: {
          completed: false,
          currentView: 'patients-1',
          ticketOrder: [],
          assignments: blankAssignments(),
          checkAttempts: 0,
          confirmationOpen: false,
          confirmationSuppressedFor: null,
          ticketsOverlayOpen: false
        },
        memory: {
          deckOrder: [],
          matchedPairIds: [],
          completed: false,
          followUpSeen: false
        },
        notes: {
          wordBankOrder: [],
          answers: Array(16).fill(''),
          crossedWordIds: [],
          correctIndexes: [],
          completed: false
        },
        patientFinaleStep: 'not-started',
        inventory: {
          gear: false,
          towerPhoto: false
        }
      },
      clockTower: {
        entryMessageSeen: false,
        scene: 'not-started',
        dialogueIndex: 0,
        gearGiven: false,
        completed: false
      }
    };
  }

  function sanitiseArray(value, character) {
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((item) => ALLOWED_ITEMS[character].has(item)))];
  }

  function sanitiseAssignments(value) {
    const clean = blankAssignments();
    const usedConditions = new Set();
    if (!value || typeof value !== 'object') return clean;
    for (const condition of CONDITIONS) {
      const assigned = value[condition.patientId];
      if (!CONDITION_IDS.has(assigned) || usedConditions.has(assigned)) continue;
      clean[condition.patientId] = assigned;
      usedConditions.add(assigned);
    }
    return clean;
  }

  function validUniqueOrder(value, allowed, expectedLength) {
    return Array.isArray(value) &&
      value.length === expectedLength &&
      new Set(value).size === expectedLength &&
      value.every((item) => allowed.has(item));
  }

  function assignmentsAreCorrect(assignments) {
    return CONDITIONS.every((condition) => assignments[condition.patientId] === condition.id);
  }

  function sanitiseState(raw) {
    const clean = newState();
    if (!raw || typeof raw !== 'object' || ![1, 2, 3, 4, 5, 6, 7, STATE_VERSION].includes(raw.version)) {
      return clean;
    }

    const rawScene = typeof raw.scene === 'string' ? raw.scene : 'frontPage';
    clean.teacherCreditSeen = raw.version >= 7
      ? raw.teacherCreditSeen === true
      : true;
    clean.introSeen = raw.introSeen === true;
    if (clean.introSeen) clean.teacherCreditSeen = true;
    clean.mysteriousManSeen = clean.introSeen && raw.mysteriousManSeen === true;
    clean.scene = ALLOWED_SCENES.has(rawScene) ? rawScene : 'frontPage';
    clean.currentCharacter = ['farmer', 'mum', 'waitress'].includes(raw.currentCharacter)
      ? raw.currentCharacter
      : null;
    clean.branchStep = ['dialogue', 'story', 'task', 'success'].includes(raw.branchStep)
      ? raw.branchStep
      : null;

    for (const character of ['farmer', 'mum', 'waitress']) {
      clean.completed[character] = raw.completed?.[character] === true;
      clean.selected[character] = sanitiseArray(raw.selected?.[character], character);
      const inferredStorySeen =
        clean.completed[character] ||
        (clean.currentCharacter === character && ['story', 'task', 'success'].includes(clean.branchStep));
      clean.storySeen[character] = raw.storySeen?.[character] === true || inferredStorySeen;
    }

    clean.memoryAnswers.mumClockSolved =
      raw.memoryAnswers?.mumClockSolved === true || clean.completed.mum;

    clean.doorsUnlocked.blue = Object.values(clean.completed).every(Boolean);
    clean.blueDoorAnnouncementSeen = raw.version >= 4
      ? raw.blueDoorAnnouncementSeen === true
      : clean.doorsUnlocked.blue && raw.scene !== 'market';
    clean.audio.currentTime = Number.isFinite(raw.audio?.currentTime) && raw.audio.currentTime >= 0
      ? Math.min(raw.audio.currentTime, 24 * 60 * 60)
      : 0;
    clean.audio.actualPlaying = false;

    const rawHospitalLocation = raw.hospital?.selectedLocation;
    clean.hospital.selectedLocation = ALLOWED_HOSPITAL_LOCATIONS.has(rawHospitalLocation)
      ? rawHospitalLocation
      : null;

    clean.hospital.confirmationOpen =
      clean.scene === 'hospitalPlan' &&
      clean.hospital.selectedLocation !== null &&
      raw.hospital?.confirmationOpen === true;

    if (raw.version >= 5) {
      clean.purpleDoorAnnouncementSeen = raw.purpleDoorAnnouncementSeen === true;
      clean.purpleDoorAnnouncementOpen = raw.purpleDoorAnnouncementOpen === true;
      clean.hospital.nurseDialogueStep = raw.hospital?.nurseDialogueStep === 'request-explained'
        ? 'request-explained'
        : 'intro';

      const rawQueue = raw.hospital?.queue;
      clean.hospital.queue.currentView = PATIENT_VIEWS.has(rawQueue?.currentView)
        ? rawQueue.currentView
        : 'patients-1';
      clean.hospital.queue.ticketOrder = raw.version >= 6 &&
        validUniqueOrder(rawQueue?.ticketOrder, CONDITION_IDS, CONDITIONS.length) &&
        !queueOrderIsForbidden(rawQueue.ticketOrder)
        ? [...rawQueue.ticketOrder]
        : [];
      clean.hospital.queue.assignments = sanitiseAssignments(rawQueue?.assignments);
      clean.hospital.queue.checkAttempts = Number.isInteger(rawQueue?.checkAttempts) && rawQueue.checkAttempts >= 0
        ? rawQueue.checkAttempts
        : 0;
      clean.hospital.queue.confirmationOpen = rawQueue?.confirmationOpen === true;
      clean.hospital.queue.confirmationSuppressedFor = typeof rawQueue?.confirmationSuppressedFor === 'string'
        ? rawQueue.confirmationSuppressedFor
        : null;
      clean.hospital.queue.ticketsOverlayOpen = rawQueue?.ticketsOverlayOpen === true;
      clean.hospital.queue.completed = rawQueue?.completed === true &&
        assignmentsAreCorrect(clean.hospital.queue.assignments);

      const rawMemory = raw.hospital?.memory;
      clean.hospital.memory.deckOrder = validUniqueOrder(rawMemory?.deckOrder, MEMORY_CARD_IDS, MEMORY_CARDS.length)
        ? [...rawMemory.deckOrder]
        : [];
      clean.hospital.memory.matchedPairIds = Array.isArray(rawMemory?.matchedPairIds)
        ? [...new Set(rawMemory.matchedPairIds.filter((pairId) => MEMORY_PAIR_IDS.has(pairId)))]
        : [];
      clean.hospital.memory.completed = rawMemory?.completed === true &&
        clean.hospital.memory.matchedPairIds.length === MEMORY_PAIR_IDS.size;
      clean.hospital.memory.followUpSeen = raw.version >= 6 &&
        rawMemory?.followUpSeen === true;

      const rawNotes = raw.hospital?.notes;
      if (raw.version >= 6) {
        clean.hospital.notes.wordBankOrder = validUniqueOrder(
          rawNotes?.wordBankOrder,
          WORD_TOKEN_IDS,
          WORD_BANK.length
        ) ? [...rawNotes.wordBankOrder] : [];
        clean.hospital.notes.answers = Array.isArray(rawNotes?.answers)
          ? Array.from({ length: 16 }, (_unused, index) => String(rawNotes.answers[index] ?? '').slice(0, 24))
          : Array(16).fill('');
        clean.hospital.notes.crossedWordIds = Array.isArray(rawNotes?.crossedWordIds)
          ? [...new Set(rawNotes.crossedWordIds.filter((tokenId) => WORD_TOKEN_IDS.has(tokenId)))]
          : [];
        clean.hospital.notes.correctIndexes = raw.version >= 7 &&
          Array.isArray(rawNotes?.correctIndexes)
          ? [...new Set(rawNotes.correctIndexes.filter((index) => (
              Number.isInteger(index) &&
              index >= 0 &&
              index < NOTES_ANSWERS.length &&
              clean.hospital.notes.answers[index].trim().toLowerCase() === NOTES_ANSWERS[index]
            )))].sort((first, second) => first - second)
          : [];
        clean.hospital.notes.completed = rawNotes?.completed === true &&
          clean.hospital.notes.answers.every(
            (answer, index) => answer.trim().toLowerCase() === NOTES_ANSWERS[index]
          );
        if (clean.hospital.notes.completed) {
          clean.hospital.notes.correctIndexes = NOTES_ANSWERS.map((_answer, index) => index);
        }
        clean.hospital.inventory.gear = raw.hospital?.inventory?.gear === true;
        clean.hospital.inventory.towerPhoto = raw.hospital?.inventory?.towerPhoto === true;
      } else if (rawNotes?.completed === true) {
        clean.hospital.notes.answers = [...NOTES_ANSWERS];
        clean.hospital.notes.correctIndexes = NOTES_ANSWERS.map((_answer, index) => index);
        clean.hospital.notes.completed = true;
        clean.hospital.inventory.gear = true;
        clean.hospital.inventory.towerPhoto = true;
      }

      if (raw.version === 5 && clean.hospital.memory.completed && !clean.hospital.notes.completed &&
        ['patientRoom', 'patientIntro', 'patientNotesIntro', 'patientNotesExercise'].includes(clean.scene)) {
        clean.scene = 'memoryNurse';
      }
    }

    const scenesAfterGearTransfer = new Set(['clockGearFound', 'clockMemoriesBack', 'end']);
    const scenesBeforeGearTransfer = new Set(['purpleDoorEntry', 'clockTooLate', 'clockMissingPart']);
    clean.clockTower.gearGiven = raw.version === STATE_VERSION
      ? raw.clockTower?.gearGiven === true
      : raw.version === 7 && scenesAfterGearTransfer.has(rawScene);

    if (scenesAfterGearTransfer.has(clean.scene)) clean.clockTower.gearGiven = true;
    if (scenesBeforeGearTransfer.has(clean.scene)) clean.clockTower.gearGiven = false;
    if (clean.clockTower.gearGiven) {
      clean.hospital.inventory.gear = false;
    } else if (scenesBeforeGearTransfer.has(clean.scene) && clean.hospital.inventory.towerPhoto) {
      clean.hospital.inventory.gear = true;
    }

    const finaleSteps = new Set(['not-started', 'printed-question', 'with-cards', 'gives-gear', 'completed']);
    clean.hospital.patientFinaleStep = raw.version >= 7 &&
      finaleSteps.has(raw.hospital?.patientFinaleStep)
      ? raw.hospital.patientFinaleStep
      : 'not-started';

    if (raw.version === 6 && clean.hospital.notes.completed) {
      if (clean.hospital.inventory.gear && clean.hospital.inventory.towerPhoto) {
        clean.hospital.patientFinaleStep = 'completed';
        if (rawScene === 'patientSolved') clean.scene = 'frontPage';
      } else {
        clean.hospital.patientFinaleStep = 'printed-question';
        clean.scene = 'patientPrintedQuestion';
      }
    }

    if (clean.scene === 'patientPrintedQuestion') clean.hospital.patientFinaleStep = 'printed-question';
    if (clean.scene === 'patientWithCards') clean.hospital.patientFinaleStep = 'with-cards';
    if (clean.scene === 'patientGivesGear') clean.hospital.patientFinaleStep = 'gives-gear';
    if ((clean.hospital.inventory.gear || clean.clockTower.gearGiven) && clean.hospital.inventory.towerPhoto) {
      clean.hospital.patientFinaleStep = 'completed';
    }

    clean.doorsUnlocked.purple = clean.hospital.notes.completed &&
      clean.hospital.inventory.towerPhoto &&
      (clean.hospital.inventory.gear || clean.clockTower.gearGiven);
    if (!clean.doorsUnlocked.purple) {
      clean.purpleDoorAnnouncementSeen = false;
      clean.purpleDoorAnnouncementOpen = false;
    }

    const savedTowerScene = raw.clockTower?.scene;
    const allowedTowerScenes = new Set([
      'not-started', 'too-late', 'missing-part', 'gear-found', 'memories-back', 'end'
    ]);
    clean.clockTower.entryMessageSeen = raw.version >= 7 &&
      raw.clockTower?.entryMessageSeen === true;
    clean.clockTower.scene = raw.version >= 7 && allowedTowerScenes.has(savedTowerScene)
      ? savedTowerScene
      : 'not-started';
    clean.clockTower.completed = raw.version >= 7 && raw.clockTower?.completed === true;

    const activeTowerDialogue = CLOCK_TOWER_DIALOGUES[clean.scene];
    if (activeTowerDialogue) {
      clean.clockTower.entryMessageSeen = true;
      clean.clockTower.scene = activeTowerDialogue.state;
      const rawDialogueIndex = Number.isInteger(raw.clockTower?.dialogueIndex)
        ? raw.clockTower.dialogueIndex
        : 0;
      const v7GearFoundIndex = raw.version === 7 && clean.scene === 'clockGearFound'
        ? [0, 0, 1, 1][Math.min(Math.max(rawDialogueIndex, 0), 3)]
        : rawDialogueIndex;
      clean.clockTower.dialogueIndex = clean.scene === 'clockMissingPart'
        ? 0
        : Math.min(Math.max(v7GearFoundIndex, 0), activeTowerDialogue.lines.length - 1);
    } else {
      clean.clockTower.dialogueIndex = 0;
    }
    if (clean.scene === 'end') {
      clean.clockTower.entryMessageSeen = true;
      clean.clockTower.scene = 'end';
      clean.clockTower.completed = true;
    }

    if (rawScene === 'blueDoorEntry') {
      clean.scene = clean.doorsUnlocked.blue ? 'hospitalHall' : 'frontPage';
    }

    const hospitalScenes = new Set([
      'hospitalHall', 'hospitalMemories', 'hospitalPlan', 'hospitalWrongRoom', 'nurse',
      'nurseRequest', 'patients', 'computerSystem', 'computerMemory', 'memoryNurse',
      'patientRoom', 'patientIntro', 'patientNotesIntro', 'patientNotesExercise',
      'patientPrintedQuestion', 'patientWithCards', 'patientGivesGear'
    ]);
    if (hospitalScenes.has(clean.scene) && !clean.doorsUnlocked.blue) clean.scene = 'frontPage';

    const patientFinaleScenes = new Set(['patientPrintedQuestion', 'patientWithCards', 'patientGivesGear']);
    if (patientFinaleScenes.has(clean.scene) && !clean.hospital.notes.completed) {
      clean.scene = clean.hospital.memory.completed ? 'patientNotesExercise' : 'memoryNurse';
    }

    const clockScenes = new Set([
      'purpleDoorEntry', 'clockTooLate', 'clockMissingPart', 'clockGearFound', 'clockMemoriesBack', 'end'
    ]);
    if (clockScenes.has(clean.scene) && !clean.doorsUnlocked.purple) {
      clean.scene = 'frontPage';
      clean.clockTower.entryMessageSeen = false;
      clean.clockTower.scene = 'not-started';
      clean.clockTower.dialogueIndex = 0;
      clean.clockTower.gearGiven = false;
      clean.clockTower.completed = false;
    }

    if (!clean.mysteriousManSeen && clean.scene !== 'frontPage') clean.scene = 'frontPage';

    if (['farmer', 'mum', 'waitress'].includes(clean.scene)) {
      const character = clean.scene;
      clean.currentCharacter = character;
      if (clean.completed[character]) clean.branchStep = 'success';
      else if (clean.branchStep === 'story') clean.branchStep = 'story';
      else clean.branchStep = clean.storySeen[character] ? 'task' : 'dialogue';
    }

    const memoryOwners = {
      firstMemory: 'mum',
      secondMemory: 'farmer',
      hospitalMap: 'farmer',
      thirdMemory: 'waitress'
    };
    if (memoryOwners[clean.scene]) clean.currentCharacter = memoryOwners[clean.scene];
    if (hospitalScenes.has(clean.scene)) clean.currentCharacter = null;

    const continuationScenes = [
      'nurseRequest', 'patients', 'computerSystem', 'computerMemory', 'memoryNurse', 'patientRoom',
      'patientIntro', 'patientNotesIntro', 'patientNotesExercise', 'patientPrintedQuestion',
      'patientWithCards', 'patientGivesGear', 'purpleDoorEntry', 'clockTooLate',
      'clockMissingPart', 'clockGearFound', 'clockMemoriesBack', 'end'
    ];
    if (continuationScenes.includes(clean.scene)) clean.currentCharacter = null;
    if (clean.scene === 'memoryNurse' && !clean.hospital.memory.completed) clean.scene = 'computerMemory';

    return clean;
  }

  function loadState() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value ? sanitiseState(JSON.parse(value)) : newState();
    } catch (_error) {
      localStorage.removeItem(STORAGE_KEY);
      return newState();
    }
  }

  let gameState = loadState();
  let marketAnnouncement = '';
  let storyReviewCharacter = null;
  let soundEnabled = false;
  let clickAudioContext = null;
  let lastPersistedAudioSecond = Math.floor(gameState.audio.currentTime || 0);
  let selectedQueueTicket = null;
  let draggedQueueTicket = null;
  let queueFeedback = '';
  let queueLiveMessage = '';
  let queueFeedbackTimer = null;
  let returningQueueTickets = new Set();
  let queueReturnAnimationTimer = null;
  let memoryOpenCardIds = [];
  let memoryLocked = false;
  let memoryTimer = null;
  let memoryStatus = '';
  let notesFeedbackTimer = null;
  let notesInvalidIndexes = [];
  let clockDialogueLocked = false;
  const feedbackTimers = {
    farmer: null,
    mum: null,
    waitress: null
  };

  function persistSoundPreference() {
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch (_error) {
      // Sound control remains usable when storage is unavailable.
    }
  }

  function syncSoundButton() {
    soundButton.textContent = soundEnabled ? 'Turn the sound off' : 'Turn the sound on';
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
  }

  function ensureClickAudioContext() {
    if (clickAudioContext) return clickAudioContext;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      clickAudioContext = new AudioContextClass();
    } catch (_error) {
      clickAudioContext = null;
    }
    return clickAudioContext;
  }

  function playButtonClick(force = false) {
    if (!force && !soundEnabled) return;
    const context = ensureClickAudioContext();
    if (!context) return;
    if (context.state === 'suspended') context.resume().catch(() => {});

    const startedAt = context.currentTime + 0.004;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(520, startedAt);
    oscillator.frequency.exponentialRampToValueAtTime(360, startedAt + 0.045);
    gain.gain.setValueAtTime(0.0001, startedAt);
    gain.gain.exponentialRampToValueAtTime(0.035, startedAt + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startedAt + 0.055);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startedAt);
    oscillator.stop(startedAt + 0.06);
  }

  function rememberMusicPosition() {
    if (Number.isFinite(backgroundMusic.currentTime) && backgroundMusic.currentTime >= 0) {
      gameState.audio.currentTime = backgroundMusic.currentTime;
    }
  }

  function restoreMusicPosition() {
    const position = gameState.audio.currentTime;
    if (!Number.isFinite(position) || position <= 0) return;
    try {
      const maximum = Number.isFinite(backgroundMusic.duration) && backgroundMusic.duration > 1
        ? Math.max(0, backgroundMusic.duration - 0.25)
        : position;
      backgroundMusic.currentTime = Math.min(position, maximum);
    } catch (_error) {
      // The browser will start from the beginning if seeking is not ready yet.
    }
  }

  async function enableSound() {
    if (backgroundMusic.dataset.available !== 'true') {
      soundEnabled = false;
      persistSoundPreference();
      syncSoundButton();
      showToast('Music could not be played.', 'error');
      return;
    }

    if (!backgroundMusic.getAttribute('src')) {
      backgroundMusic.src = backgroundMusic.dataset.source;
    }
    const context = ensureClickAudioContext();
    const resumeClickAudio = context?.state === 'suspended'
      ? context.resume().catch(() => {})
      : Promise.resolve();
    if (backgroundMusic.readyState >= 1) restoreMusicPosition();
    else backgroundMusic.addEventListener('loadedmetadata', restoreMusicPosition, { once: true });
    backgroundMusic.muted = false;
    backgroundMusic.volume = 0.1;

    try {
      const musicStarted = backgroundMusic.play();
      await Promise.all([musicStarted, resumeClickAudio]);
      soundEnabled = !backgroundMusic.paused;
      if (!soundEnabled) throw new Error('Music did not start');
      gameState.audio.actualPlaying = true;
      persistSoundPreference();
      syncSoundButton();
      playButtonClick(true);
      persist();
    } catch (_error) {
      soundEnabled = false;
      gameState.audio.actualPlaying = false;
      persistSoundPreference();
      syncSoundButton();
      persist();
      showToast('Music could not be played.', 'error');
    }
  }

  function disableSound() {
    if (soundEnabled) playButtonClick(true);
    rememberMusicPosition();
    backgroundMusic.pause();
    soundEnabled = false;
    gameState.audio.actualPlaying = false;
    persistSoundPreference();
    syncSoundButton();
    persist();
  }

  function initAudio() {
    soundEnabled = false;
    gameState.audio.actualPlaying = false;
    backgroundMusic.volume = 0.1;
    persistSoundPreference();
    syncSoundButton();

    soundButton.addEventListener('click', async () => {
      if (soundEnabled) disableSound();
      else await enableSound();
    });

    document.addEventListener('click', (event) => {
      const button = event.target instanceof Element ? event.target.closest('button') : null;
      if (!button || button.disabled || button === soundButton) return;
      if (button.matches('.queue-ticket-slot, .queue-patient')) return;
      playButtonClick();
    }, true);

    backgroundMusic.addEventListener('timeupdate', () => {
      if (!soundEnabled) return;
      rememberMusicPosition();
      const currentSecond = Math.floor(gameState.audio.currentTime);
      if (Math.abs(currentSecond - lastPersistedAudioSecond) >= 5) {
        lastPersistedAudioSecond = currentSecond;
        persist();
      }
    });
    window.addEventListener('pagehide', () => {
      rememberMusicPosition();
      persist();
    });
    persist();
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch (_error) {
      // The game remains playable if storage is unavailable.
    }
  }

  function allGreenComplete() {
    return gameState.completed.farmer && gameState.completed.mum && gameState.completed.waitress;
  }

  function syncDoorState() {
    gameState.doorsUnlocked.green = true;
    gameState.doorsUnlocked.blue = allGreenComplete();
    gameState.doorsUnlocked.purple = gameState.hospital.notes.completed &&
      gameState.hospital.inventory.towerPhoto &&
      (gameState.hospital.inventory.gear || gameState.clockTower.gearGiven);
  }

  const preloadedSources = new Set();

  function preloadImages(sources) {
    for (const source of [...new Set(sources)].filter(Boolean)) {
      if (preloadedSources.has(source)) continue;
      preloadedSources.add(source);
      const image = new Image();
      image.src = source;
    }
  }

  function syncGlobalRightControls() {
    if (!inventoryIndicator) return;
    const collected = gameState.hospital.inventory.gear === true &&
      gameState.clockTower.gearGiven !== true;
    const canGiveGear = collected && gameState.scene === 'clockMissingPart';
    inventoryIndicator.hidden = !collected;
    inventoryIndicator.setAttribute('aria-hidden', String(!collected));
    inventoryIndicator.disabled = !canGiveGear;
    inventoryIndicator.classList.toggle('is-interactive', canGiveGear);
    inventoryIndicator.setAttribute(
      'aria-label',
      canGiveGear ? 'Give the clock gear to the Clock Keeper' : 'Clock gear collected'
    );
    inventoryIndicator.title = canGiveGear
      ? 'Give the clock gear to the Clock Keeper'
      : 'Clock gear collected';
  }

  function paragraphs(text) {
    return text
      .split(/\n\s*\n/)
      .map((paragraph) => `<p>${paragraph}</p>`)
      .join('');
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function setSceneBase(source, className = '', options = {}) {
    const { vignette = true, contain = false, alt = '', imageTestId = 'scene-image' } = options;
    stage.className = `game-stage ${className}`.trim();
    stage.innerHTML = `
      <img
        class="scene-image ${contain ? 'is-contained' : ''}"
        data-testid="${imageTestId}"
        src="${source}"
        alt="${alt}"
        draggable="false"
      />
      ${vignette ? '<div class="scene-vignette" aria-hidden="true"></div>' : ''}
    `;
  }

  function setHospitalCoverBase(source, className = '', options = {}) {
    const { alt = '', imageTestId = 'scene-image', vignette = false } = options;
    stage.className = `game-stage ${className}`.trim();
    stage.innerHTML = `
      <div class="scene-cover-canvas" data-testid="scene-cover-canvas">
        <img
          class="cover-scene-image"
          data-testid="${imageTestId}"
          src="${source}"
          alt="${alt}"
          draggable="false"
        />
        ${vignette ? '<div class="scene-vignette" aria-hidden="true"></div>' : ''}
      </div>
    `;
    return stage.querySelector('[data-testid="scene-cover-canvas"]');
  }

  function addHelpButton() {
    if (stage.querySelector('[data-testid="help-button"]')) return;
    if (gameState.hospital.inventory.gear) return;

    const character = ['farmer', 'mum', 'waitress'].includes(gameState.scene)
      ? gameState.scene
      : null;
    const canReviewStory =
      character && gameState.storySeen[character] && gameState.branchStep === 'task';
    const canOpenIntro =
      gameState.mysteriousManSeen && ['frontPage', 'market'].includes(gameState.scene);
    if (!canReviewStory && !canOpenIntro) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = canReviewStory ? 'help-button story-repeat-button' : 'help-button';
    button.dataset.testid = 'help-button';

    if (canReviewStory) {
      const isOpen = storyReviewCharacter === character;
      button.textContent = isOpen ? 'Thank you!' : 'Could you repeat, please?';
      button.setAttribute('aria-label', button.textContent);
      button.setAttribute('aria-expanded', String(isOpen));
      button.setAttribute('aria-controls', `${character}-story-panel`);
      button.addEventListener('click', () => {
        storyReviewCharacter = isOpen ? null : character;
        render();
        requestAnimationFrame(() => stage.querySelector('[data-testid="help-button"]')?.focus());
      });
    } else {
      button.textContent = '?';
      button.setAttribute('aria-label', 'Open the intro story');
      button.addEventListener('click', () => openIntro(true));
    }

    stage.appendChild(button);
  }

  function showToast(message, tone = '') {
    stage.querySelector('.stage-toast')?.remove();
    const toast = document.createElement('div');
    toast.className = `stage-toast ${tone}`.trim();
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    stage.appendChild(toast);
  }

  function addAutoCompleteButton(onComplete, { blocked = false } = {}) {
    if (stage.querySelector('[data-testid="auto-complete-task"]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `auto-complete-task ${blocked ? 'is-modal-blocked' : ''}`.trim();
    button.dataset.testid = 'auto-complete-task';
    button.setAttribute('aria-label', 'Complete this task automatically');
    button.title = 'Complete this task automatically';
    button.textContent = '✓';
    button.disabled = blocked;
    button.addEventListener('click', () => {
      if (button.disabled) return;
      button.disabled = true;
      onComplete();
    }, { once: true });
    stage.appendChild(button);
  }

  function openCreatorModal() {
    if (!creatorButton || document.querySelector('[data-testid="creator-modal"]')) return;
    const backdrop = document.createElement('div');
    backdrop.className = 'creator-modal-backdrop';
    backdrop.dataset.testid = 'creator-modal';
    backdrop.innerHTML = `
      <section class="creator-modal" role="dialog" aria-modal="true" aria-labelledby="creator-modal-title">
        <img class="creator-avatar" src="${SCENE_ASSETS.about.avatar}" alt="Ekaterina Semina, the creator of the story" />
        <h2 id="creator-modal-title">Let's learn English together!</h2>
        <a class="creator-link" href="https://vk.ru/firstenglishaid" target="_blank" rel="noopener noreferrer">
          vk.ru/firstenglishaid
        </a>
        <button class="secondary-button creator-close" type="button" data-testid="creator-close">Close</button>
      </section>`;
    document.querySelector('.game-wrap').appendChild(backdrop);
    const closeButton = backdrop.querySelector('[data-testid="creator-close"]');
    const closeModal = () => {
      backdrop.remove();
      creatorButton.focus();
    };
    closeButton.addEventListener('click', closeModal);
    trapDialogFocus(backdrop, closeModal);
    closeButton.focus();
  }

  function renderFrontPage() {
    setSceneBase(SCENE_ASSETS.front, 'front-page', {
      alt: 'Greenfield town square with three mysterious green, blue and purple doors.'
    });

    if (!gameState.teacherCreditSeen) {
      stage.insertAdjacentHTML(
        'beforeend',
        `<div class="center-cta teacher-credit-cta">
          <button class="teacher-credit-button" type="button" data-testid="teacher-credit">
            The story is prepared for you by your teacher Ekaterina Semina. Enjoy!
          </button>
        </div>`
      );
      stage.querySelector('[data-testid="teacher-credit"]').addEventListener('click', () => {
        gameState.teacherCreditSeen = true;
        persist();
        render();
        requestAnimationFrame(() => stage.querySelector('[data-testid="intro-trigger"]')?.focus());
      });
      return;
    }

    if (!gameState.introSeen) {
      stage.insertAdjacentHTML(
        'beforeend',
        `<div class="center-cta">
          <button class="primary-button" type="button" data-testid="intro-trigger">What has happened?</button>
        </div>`
      );
      stage.querySelector('[data-testid="intro-trigger"]').addEventListener('click', () => openIntro(false));
      return;
    }

    if (!gameState.mysteriousManSeen) {
      stage.insertAdjacentHTML(
        'beforeend',
        `<button class="primary-button ask-cta" type="button" data-testid="ask-mysterious-man">
          Ask the Mysterious Man
        </button>`
      );
      stage.querySelector('[data-testid="ask-mysterious-man"]').addEventListener('click', renderMysteriousManDialogue);
      return;
    }

    const blueUnlocked = gameState.doorsUnlocked.blue;
    const purpleUnlocked = gameState.doorsUnlocked.purple;
    stage.insertAdjacentHTML(
      'beforeend',
      `<button class="door-action door-green" type="button" data-testid="green-door-open">Open</button>
       <button
         class="door-action door-blue ${blueUnlocked ? 'is-unlocked' : 'is-locked'}"
         type="button"
         data-testid="blue-door-open"
         aria-label="${blueUnlocked ? 'Open the Blue Door' : 'Try the locked Blue Door'}"
       >Open</button>
       <button
         class="door-action door-purple ${purpleUnlocked ? 'is-unlocked' : 'is-locked'}"
         type="button"
         data-testid="purple-door-open"
         aria-label="${purpleUnlocked ? 'Open the Purple Door' : 'Try the locked Purple Door'}"
       >Open</button>`
    );

    stage.querySelector('[data-testid="green-door-open"]').addEventListener('click', () => {
      gameState.scene = 'market';
      gameState.currentCharacter = null;
      gameState.branchStep = null;
      storyReviewCharacter = null;
      persist();
      render();
    });
    stage.querySelector('[data-testid="blue-door-open"]').addEventListener('click', () => {
      if (!gameState.doorsUnlocked.blue) {
        showToast('This door is now locked.');
        return;
      }
      gameState.scene = 'hospitalHall';
      gameState.currentCharacter = null;
      gameState.branchStep = null;
      gameState.hospital.selectedLocation = null;
      gameState.hospital.confirmationOpen = false;
      storyReviewCharacter = null;
      persist();
      render();
    });
    stage.querySelector('[data-testid="purple-door-open"]').addEventListener('click', () => {
      if (!gameState.doorsUnlocked.purple) {
        showToast('This door is now locked.');
        return;
      }
      gameState.scene = 'purpleDoorEntry';
      gameState.clockTower.entryMessageSeen = false;
      gameState.clockTower.scene = 'not-started';
      gameState.clockTower.dialogueIndex = 0;
      gameState.clockTower.gearGiven = false;
      gameState.clockTower.completed = false;
      persist();
      preloadImages([SCENE_ASSETS.tower.tooLate]);
      render();
      requestAnimationFrame(() => stage.querySelector('[data-testid="clock-tower-entry"]')?.focus());
    });
  }

  function renderMysteriousManDialogue() {
    renderFrontPage();
    stage.querySelector('[data-testid="ask-mysterious-man"]')?.remove();
    stage.insertAdjacentHTML(
      'beforeend',
      `<div class="speech-bubble man-bubble" role="dialog" aria-label="Message from the Mysterious Man">
        <p>Yesterday is missing, find the missing memories before midnight.</p>
        <button class="bubble-next" type="button" data-testid="mysterious-man-next" aria-label="Continue">-&gt;</button>
      </div>`
    );
    const next = stage.querySelector('[data-testid="mysterious-man-next"]');
    next.addEventListener('click', () => {
      gameState.mysteriousManSeen = true;
      persist();
      render();
    });
    next.focus();
  }

  function renderMarket() {
    setSceneBase(SCENE_ASSETS.market, 'market-scene');
    const complete = allGreenComplete();
    const announcementOpen = complete && !gameState.blueDoorAnnouncementSeen;
    stage.insertAdjacentHTML(
      'beforeend',
      `${announcementOpen ? '' : `<button class="nav-pill market-nav ${complete ? 'complete' : ''}" type="button" data-testid="market-to-doors">
        Town Square
      </button>`}
      <button
        class="market-hotspot market-farmer ${gameState.completed.farmer ? 'is-complete' : ''}"
        type="button"
        aria-label="${gameState.completed.farmer ? 'Revisit the farmer' : 'Talk to the farmer'}"
        data-testid="market-farmer"
        ${announcementOpen ? 'disabled tabindex="-1"' : ''}
      ></button>
      <button
        class="market-hotspot market-mum ${gameState.completed.mum ? 'is-complete' : ''}"
        type="button"
        aria-label="${gameState.completed.mum ? 'Revisit the mum' : 'Talk to the mum'}"
        data-testid="market-mum"
        ${announcementOpen ? 'disabled tabindex="-1"' : ''}
      ></button>
      <button
        class="market-hotspot market-waitress ${gameState.completed.waitress ? 'is-complete' : ''}"
        type="button"
        aria-label="${gameState.completed.waitress ? 'Revisit the waitress' : 'Talk to the waitress'}"
        data-testid="market-waitress"
        ${announcementOpen ? 'disabled tabindex="-1"' : ''}
      ></button>
      ${announcementOpen ? `<section class="blue-door-announcement" data-testid="blue-door-announcement" role="status">
        <p>The Blue Door is now open.</p>
        <button class="primary-button back-to-town-square" type="button" data-testid="back-to-town-square">
          Back to the town square
        </button>
      </section>` : ''}`
    );

    stage.querySelector('[data-testid="market-to-doors"]')?.addEventListener('click', () => {
      gameState.scene = 'frontPage';
      storyReviewCharacter = null;
      persist();
      render();
    });
    for (const character of ['farmer', 'mum', 'waitress']) {
      stage.querySelector(`[data-testid="market-${character}"]`)?.addEventListener('click', () => {
        enterCharacter(character);
      });
    }

    stage.querySelector('[data-testid="back-to-town-square"]')?.addEventListener('click', () => {
      gameState.blueDoorAnnouncementSeen = true;
      gameState.scene = 'frontPage';
      gameState.currentCharacter = null;
      gameState.branchStep = null;
      storyReviewCharacter = null;
      persist();
      render();
    });

    if (marketAnnouncement && !announcementOpen) {
      showToast(marketAnnouncement, complete ? 'blue' : '');
      marketAnnouncement = '';
    }
  }

  function enterCharacter(character) {
    gameState.scene = character;
    gameState.currentCharacter = character;
    gameState.branchStep = gameState.completed[character]
      ? 'success'
      : gameState.storySeen[character]
        ? 'task'
        : 'dialogue';
    storyReviewCharacter = null;
    persist();
    render();
  }

  function renderBranch(character) {
    const step = gameState.branchStep || 'dialogue';
    const image = step === 'success' ? SCENE_ASSETS[character].happy : SCENE_ASSETS[character].sad;
    const sceneAlt = step === 'success'
      ? `${CHARACTER_LABELS[character]} smiles at Greenfield Market.`
      : character === 'farmer'
        ? 'A sad farmer stands behind his vegetable stall at Greenfield Market.'
        : `${CHARACTER_LABELS[character]} looks worried at Greenfield Market.`;
    setSceneBase(
      image,
      `branch-scene branch-${character} branch-${step}`,
      {
        vignette: step === 'dialogue',
        alt: sceneAlt
      }
    );

    if (step === 'dialogue') renderDialogue(character);
    if (step === 'story') renderCharacterStory(character, false);
    if (step === 'task') renderCharacterTask(character);
    if (step === 'success') renderBranchSuccess(character);
    if (step === 'task' && storyReviewCharacter === character) renderCharacterStory(character, true);
  }

  function renderDialogue(character) {
    stage.insertAdjacentHTML(
      'beforeend',
      `<button class="dialogue-button" type="button" data-testid="${character}-dialogue">
        Please tell me what you remember.
      </button>`
    );
    stage.querySelector(`[data-testid="${character}-dialogue"]`).addEventListener('click', () => {
      gameState.branchStep = 'story';
      storyReviewCharacter = null;
      persist();
      render();
    });
  }

  function renderCharacterStory(character, reviewMode) {
    stage.classList.add('story-fullscreen');
    const continueLabel = STORY_CTA_LABELS[character];
    stage.insertAdjacentHTML(
      'beforeend',
      `<article
        id="${character}-story-panel"
        class="story-panel ${reviewMode ? 'is-review' : ''}"
        data-testid="${character}-story"
        data-review="${reviewMode}"
        tabindex="-1"
      >
        <header class="story-heading"><h2>${CHARACTER_LABELS[character]}</h2></header>
        <div class="story-copy">${paragraphs(TEXT[character])}</div>
        ${reviewMode ? '' : `<div class="continue-row is-${character}">
          <button class="primary-button story-continue" type="button" data-testid="${character}-story-continue">
            ${continueLabel}
          </button>
        </div>`}
      </article>`
    );

    if (!reviewMode) {
      stage.querySelector(`[data-testid="${character}-story-continue"]`).addEventListener('click', () => {
        gameState.storySeen[character] = true;
        gameState.branchStep = 'task';
        storyReviewCharacter = null;
        persist();
        render();
      });
    }
  }

  function renderCharacterTask(character) {
    if (character === 'farmer') renderFarmerTask();
    if (character === 'mum') renderMumTask();
    if (character === 'waitress') renderWaitressTask();
  }

  function renderFarmerTask() {
    const selected = new Set(gameState.selected.farmer);
    stage.insertAdjacentHTML(
      'beforeend',
      `<div class="task-question farmer-question" data-testid="farmer-question">What does the farmer grow in his garden?</div>
       <div class="farmer-crates" aria-label="Choose the crates that contain products from Daniel’s garden">
        ${FARMER_ITEMS.map(
          (item) => `<button
            class="produce-hotspot"
            type="button"
            title="${item.label}"
            aria-label="${item.label}"
            aria-pressed="${selected.has(item.id)}"
            data-testid="farmer-${item.id}"
            data-item="${item.id}"
            style="--crate-left:${item.left}%;--crate-top:${item.top}%;--crate-width:${item.width}%;--crate-height:${item.height}%"
          ><span class="visually-hidden">${item.label}</span></button>`
        ).join('')}
       </div>
       <div
         class="task-feedback farmer-task-feedback"
         data-testid="farmer-feedback"
         data-feedback-for="farmer"
         role="status"
         aria-live="polite"
       ></div>
       <button
         class="primary-button check-button"
         type="button"
         data-testid="farmer-check"
         ${selected.size ? '' : 'disabled'}
       >Check</button>`
    );

    const checkButton = stage.querySelector('[data-testid="farmer-check"]');
    for (const button of stage.querySelectorAll('.produce-hotspot')) {
      button.addEventListener('click', () => {
        const nextPressed = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(nextPressed));
        toggleItem('farmer', button.dataset.item, nextPressed);
        syncCheckButton('farmer');
      });
    }
    checkButton.addEventListener('click', () => checkCharacterAnswer('farmer'));
    addAutoCompleteButton(() => completeCharacterTaskAutomatically('farmer'));
  }

  function renderMumTask() {
    const selected = new Set(gameState.selected.mum);
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="task-panel mum-task-panel" aria-labelledby="mum-task-title">
        <h2 id="mum-task-title">What was at the party?</h2>
        <p class="task-hint">Choose the fruit and berries described by Emma.</p>
        <div class="fruit-grid-wrap">
          <div class="fruit-grid">
            ${MUM_ITEMS.map(
              (item) => `<button
                class="fruit-option"
                type="button"
                aria-label="${item.label}"
                aria-pressed="${selected.has(item.id)}"
                data-testid="mum-${item.id}"
                data-item="${item.id}"
              >
                <img src="assets/images/mum/${item.id}.webp" alt="" draggable="false" />
              </button>`
            ).join('')}
          </div>
          <div
            class="task-feedback mum-task-feedback"
            data-testid="mum-feedback"
            data-feedback-for="mum"
            role="status"
            aria-live="polite"
          ></div>
        </div>
        <div class="task-check-row">
          <button
            class="primary-button check-button panel-check-button"
            type="button"
            data-testid="mum-check"
            ${selected.size ? '' : 'disabled'}
          >Check</button>
        </div>
      </section>`
    );
    bindToggleButtons('mum', '.fruit-option');
    stage.querySelector('[data-testid="mum-check"]').addEventListener('click', () => {
      checkCharacterAnswer('mum');
    });
    addAutoCompleteButton(() => completeCharacterTaskAutomatically('mum'));
  }

  function renderWaitressTask() {
    const selected = new Set(gameState.selected.waitress);
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="waitress-task-wrap" aria-labelledby="waitress-task-title">
        <div class="shopping-paper">
          <h2 id="waitress-task-title">Yesterday's shopping list</h2>
          <div class="shopping-list">
            ${WAITRESS_ITEMS.map(
              (item) => `<label class="shopping-item">
                <input
                  type="checkbox"
                  ${selected.has(item.id) ? 'checked' : ''}
                  data-testid="waitress-${item.id}"
                  data-item="${item.id}"
                />
                <span>${item.label}</span>
              </label>`
            ).join('')}
          </div>
          <div class="task-check-row waitress-check-row">
            <div
              class="task-feedback waitress-task-feedback"
              data-testid="waitress-feedback"
              data-feedback-for="waitress"
              role="status"
              aria-live="polite"
            ></div>
            <button
              class="primary-button check-button panel-check-button"
              type="button"
              data-testid="waitress-check"
              ${selected.size ? '' : 'disabled'}
            >Check</button>
          </div>
        </div>
      </section>`
    );
    for (const input of stage.querySelectorAll('.shopping-item input')) {
      input.addEventListener('change', () => {
        toggleItem('waitress', input.dataset.item, input.checked);
        syncCheckButton('waitress');
      });
    }
    stage.querySelector('[data-testid="waitress-check"]').addEventListener('click', () => {
      checkCharacterAnswer('waitress');
    });
    addAutoCompleteButton(() => completeCharacterTaskAutomatically('waitress'));
  }

  function completeCharacterTaskAutomatically(character) {
    gameState.selected[character] = [...CORRECT[character]];
    persist();
    checkCharacterAnswer(character);
  }

  function bindToggleButtons(character, selector) {
    for (const button of stage.querySelectorAll(selector)) {
      button.addEventListener('click', () => {
        const nextPressed = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(nextPressed));
        toggleItem(character, button.dataset.item, nextPressed);
        syncCheckButton(character);
      });
    }
  }

  function toggleItem(character, item, isSelected) {
    const values = new Set(gameState.selected[character]);
    if (isSelected) values.add(item);
    else values.delete(item);
    gameState.selected[character] = [...values];
    persist();
  }

  function syncCheckButton(character) {
    const checkButton = stage.querySelector(`[data-testid="${character}-check"]`);
    if (checkButton) checkButton.disabled = gameState.selected[character].length === 0;
  }

  function clearTaskFeedback(character) {
    const feedback = stage.querySelector(`[data-feedback-for="${character}"]`);
    if (!feedback) return;
    feedback.textContent = '';
    feedback.classList.remove('is-visible');
  }

  function cancelFeedbackTimer(character) {
    if (feedbackTimers[character] !== null) {
      window.clearTimeout(feedbackTimers[character]);
      feedbackTimers[character] = null;
    }
  }

  function cancelAllFeedbackTimers() {
    for (const character of Object.keys(feedbackTimers)) cancelFeedbackTimer(character);
  }

  function showTaskFeedback(character, message) {
    const feedback = stage.querySelector(`[data-feedback-for="${character}"]`);
    if (!feedback) return;
    cancelFeedbackTimer(character);
    feedback.textContent = message;
    feedback.classList.add('is-visible');
    feedbackTimers[character] = window.setTimeout(() => {
      feedbackTimers[character] = null;
      if (gameState.scene !== character || gameState.branchStep !== 'task') return;
      clearTaskFeedback(character);
    }, 4000);
  }

  function checkCharacterAnswer(character) {
    if (isExactSelection(character)) {
      gameState.branchStep = 'success';
      storyReviewCharacter = null;
      persist();
      render();
      return;
    }

    gameState.selected[character] = [];
    persist();
    for (const button of stage.querySelectorAll('[aria-pressed][data-item]')) {
      button.setAttribute('aria-pressed', 'false');
    }
    for (const input of stage.querySelectorAll('.shopping-item input')) input.checked = false;
    syncCheckButton(character);
    showTaskFeedback(character, character === 'mum' ? 'Try again!' : 'Try again');

    const firstOption = stage.querySelector('[data-item]');
    if (firstOption instanceof HTMLElement) firstOption.focus();
  }

  function isExactSelection(character) {
    const selected = gameState.selected[character];
    const correct = CORRECT[character];
    return selected.length === correct.size && selected.every((item) => correct.has(item));
  }

  function renderBranchSuccess(character) {
    const messages = {
      farmer:
        "This morning I found a small piece of blue paper under the carrots. I don't know where it comes from.",
      mum: 'I remember the time the party started!',
      waitress: 'Look what I have found.'
    };
    stage.insertAdjacentHTML(
      'beforeend',
      `<button class="success-message" type="button" data-testid="branch-success-message">
        ${messages[character]}
      </button>`
    );
    stage.querySelector('[data-testid="branch-success-message"]').addEventListener('click', () => {
      const targets = { farmer: 'secondMemory', mum: 'firstMemory', waitress: 'thirdMemory' };
      gameState.scene = targets[character];
      gameState.currentCharacter = character;
      storyReviewCharacter = null;
      persist();
      render();
    });
  }

  function renderFirstMemory() {
    setSceneBase(SCENE_ASSETS.mum.returned, 'memory-scene first-memory', {
      vignette: false,
      alt: 'The first returned scene: a birthday table and a clock.',
      imageTestId: 'first-returned-memory'
    });
    const solved = gameState.memoryAnswers.mumClockSolved;
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="clock-answer-panel ${solved ? 'is-solved' : ''}" data-testid="mum-clock-prompt" aria-labelledby="clock-question">
        <p id="clock-question">Enter the time on the clock</p>
        ${solved
          ? `<div class="confirmed-time" aria-label="Correct time: 2:15">2<span aria-hidden="true">:</span>15</div>
             ${backButtonMarkup()}`
          : `<div class="time-entry" role="group" aria-label="Enter the clock time">
              <input
                class="time-hour"
                type="text"
                inputmode="numeric"
                pattern="[0-9]*"
                maxlength="1"
                autocomplete="off"
                aria-label="Hour"
                aria-describedby="clock-question mum-clock-feedback"
                data-testid="mum-clock-hour"
              />
              <span class="time-separator" aria-hidden="true">:</span>
              <input
                class="time-minutes"
                type="text"
                inputmode="numeric"
                pattern="[0-9]*"
                maxlength="2"
                autocomplete="off"
                aria-label="Minutes"
                aria-describedby="clock-question mum-clock-feedback"
                data-testid="mum-clock-minute"
              />
            </div>
            <div
              id="mum-clock-feedback"
              class="clock-feedback"
              data-testid="mum-clock-feedback"
              role="status"
              aria-live="polite"
            ></div>`}
      </section>`
    );

    if (solved) {
      bindBackToMarket('mum');
    } else {
      bindClockAnswer();
      addAutoCompleteButton(() => {
        const hourInput = stage.querySelector('[data-testid="mum-clock-hour"]');
        const minuteInput = stage.querySelector('[data-testid="mum-clock-minute"]');
        if (hourInput) hourInput.value = '2';
        if (minuteInput) minuteInput.value = '15';
        gameState.memoryAnswers.mumClockSolved = true;
        persist();
        render();
        requestAnimationFrame(() => stage.querySelector('[data-testid="back-to-market"]')?.focus());
      });
    }
  }

  function bindClockAnswer() {
    const hourInput = stage.querySelector('[data-testid="mum-clock-hour"]');
    const minuteInput = stage.querySelector('[data-testid="mum-clock-minute"]');
    const feedback = stage.querySelector('[data-testid="mum-clock-feedback"]');

    function digits(value) {
      return value.replace(/\D/g, '');
    }

    function fillFromString(value) {
      const valueDigits = digits(value).slice(0, 3);
      if (!valueDigits) return;
      hourInput.value = valueDigits.slice(0, 1);
      minuteInput.value = valueDigits.slice(1, 3);
      if (valueDigits.length === 3) validateClockAnswer();
      else minuteInput.focus();
    }

    function validateClockAnswer() {
      const answer = `${digits(hourInput.value).slice(0, 1)}${digits(minuteInput.value).slice(0, 2)}`;
      if (answer.length !== 3) return;

      if (answer === '215') {
        gameState.memoryAnswers.mumClockSolved = true;
        persist();
        render();
        requestAnimationFrame(() => stage.querySelector('[data-testid="back-to-market"]')?.focus());
        return;
      }

      feedback.textContent = 'Try again';
      feedback.classList.add('is-visible');
      hourInput.value = '';
      minuteInput.value = '';
      hourInput.focus();
    }

    hourInput.addEventListener('input', () => {
      const valueDigits = digits(hourInput.value);
      feedback.textContent = '';
      feedback.classList.remove('is-visible');
      if (valueDigits.length > 1) {
        fillFromString(valueDigits);
        return;
      }
      hourInput.value = valueDigits.slice(0, 1);
      if (hourInput.value) minuteInput.focus();
    });

    minuteInput.addEventListener('input', () => {
      feedback.textContent = '';
      feedback.classList.remove('is-visible');
      minuteInput.value = digits(minuteInput.value).slice(0, 2);
      validateClockAnswer();
    });

    for (const input of [hourInput, minuteInput]) {
      input.addEventListener('paste', (event) => {
        const pasted = event.clipboardData?.getData('text') || '';
        if (digits(pasted).length < 3) return;
        event.preventDefault();
        fillFromString(pasted);
      });
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') validateClockAnswer();
      });
    }

    minuteInput.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && minuteInput.value === '') hourInput.focus();
    });
  }

  function renderSecondMemory() {
    setSceneBase(SCENE_ASSETS.farmer.returned, 'memory-scene second-memory', {
      vignette: false,
      alt: 'The second returned scene: vegetable crates with a blue hospital paper under the carrots.',
      imageTestId: 'second-returned-memory'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<button
        class="blue-paper-hotspot"
        type="button"
        aria-label="Open the blue paper"
        data-testid="second-memory-blue-paper"
      ></button>`
    );
    stage.querySelector('[data-testid="second-memory-blue-paper"]').addEventListener('click', () => {
      gameState.scene = 'hospitalMap';
      persist();
      render();
    });
  }

  function renderHospitalMap() {
    setSceneBase(SCENE_ASSETS.farmer.map, 'memory-scene map-scene', {
      vignette: false,
      contain: true,
      alt: 'A second-floor hospital map.',
      imageTestId: 'hospital-map'
    });
    stage.insertAdjacentHTML('beforeend', backButtonMarkup());
    bindBackToMarket('farmer');
  }

  function renderThirdMemory() {
    setSceneBase(SCENE_ASSETS.waitress.returned, 'memory-scene third-memory', {
      vignette: false,
      alt: 'The third returned scene: a note on a café table.',
      imageTestId: 'third-returned-memory'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<button class="back-button third-memory-ok" type="button" data-testid="third-memory-ok">OK</button>`
    );
    bindBackToMarket('waitress', '[data-testid="third-memory-ok"]');
  }

  function backButtonMarkup() {
    return `<button class="back-button memory-back" type="button" data-testid="back-to-market">Back to the Market</button>`;
  }

  function bindBackToMarket(character, selector = '[data-testid="back-to-market"]') {
    stage.querySelector(selector).addEventListener('click', () => {
      const wasComplete = allGreenComplete();
      gameState.completed[character] = true;
      syncDoorState();
      gameState.scene = 'market';
      gameState.currentCharacter = null;
      gameState.branchStep = null;
      storyReviewCharacter = null;
      const justUnlockedBlueDoor = !wasComplete && allGreenComplete();
      if (justUnlockedBlueDoor) gameState.blueDoorAnnouncementSeen = false;
      persist();
      marketAnnouncement = justUnlockedBlueDoor ? '' : 'A piece of yesterday has returned.';
      render();
    });
  }

  function clearHospitalSelection() {
    gameState.hospital.selectedLocation = null;
    gameState.hospital.confirmationOpen = false;
  }

  function goToHospitalMemories() {
    clearHospitalSelection();
    gameState.scene = 'hospitalMemories';
    persist();
    render();
  }

  function renderHospitalHall() {
    setSceneBase(SCENE_ASSETS.hospital.hall, 'hospital-scene hospital-hall-scene', {
      vignette: false,
      alt: '',
      imageTestId: 'hospital-hall'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="hospital-message-card hospital-entry-card" aria-labelledby="hospital-entry-title">
        <h2 id="hospital-entry-title">You enter Greenfield Hospital. But which room are you looking for?</h2>
        <button class="primary-button hospital-message-action" type="button" data-testid="hospital-use-memories">
          Use your memories
        </button>
      </section>`
    );
    stage.querySelector('[data-testid="hospital-use-memories"]').addEventListener('click', goToHospitalMemories);
  }

  function renderHospitalMemories() {
    setSceneBase(SCENE_ASSETS.hospital.hall, 'hospital-scene hospital-memories-scene', {
      vignette: false,
      alt: '',
      imageTestId: 'hospital-hall'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<div class="hospital-memory-shade" aria-hidden="true"></div>
       <section class="memory-clues" data-testid="hospital-memory-clues" aria-label="Your three returned memories">
        <figure class="memory-clue-card">
          <div class="memory-clue-image-wrap">
            <img
              class="memory-clue-image memory-clock-image"
              src="${SCENE_ASSETS.hospital.clock}"
              alt="A clock showing 2:15"
              data-testid="hospital-clue-clock"
              draggable="false"
            />
          </div>
        </figure>
        <figure class="memory-clue-card memory-plan-card">
          <div class="memory-clue-image-wrap">
            <img
              class="memory-clue-image"
              src="${SCENE_ASSETS.hospital.plan}"
              alt="A small preview of the second-floor hospital plan"
              data-testid="hospital-clue-plan"
              draggable="false"
            />
          </div>
          <figcaption>
            <button class="primary-button open-plan-button" type="button" data-testid="open-hospital-plan">
              Look at the hospital plan
            </button>
          </figcaption>
        </figure>
        <figure class="memory-clue-card">
          <div class="memory-clue-image-wrap">
            <img
              class="memory-clue-image memory-note-image"
              src="${SCENE_ASSETS.hospital.note}"
              alt="A note saying: The room is the party time."
              data-testid="hospital-clue-note"
              draggable="false"
            />
          </div>
        </figure>
       </section>`
    );
    stage.querySelector('[data-testid="open-hospital-plan"]').addEventListener('click', () => {
      clearHospitalSelection();
      gameState.scene = 'hospitalPlan';
      persist();
      render();
    });
  }

  function renderHospitalPlan() {
    const selectedLocation = gameState.hospital.selectedLocation;
    const confirmationOpen = gameState.hospital.confirmationOpen && selectedLocation !== null;
    stage.className = 'game-stage hospital-plan-scene';
    stage.innerHTML = `
      <div class="hospital-plan-canvas">
        <img
          class="hospital-plan-image"
          src="${SCENE_ASSETS.hospital.plan}"
          alt="Second-floor hospital plan"
          data-testid="hospital-plan"
          draggable="false"
        />
        <div class="hospital-plan-locations" aria-label="Choose a room or area on the hospital plan">
          ${HOSPITAL_LOCATIONS.map(
            (location) => `<button
              class="hospital-location"
              type="button"
              aria-label="${location.label}"
              aria-pressed="${selectedLocation === location.id}"
              data-testid="hospital-location-${location.id}"
              data-location="${location.id}"
              style="--location-left:${location.left}%;--location-top:${location.top}%;--location-width:${location.width}%;--location-height:${location.height}%"
              ${confirmationOpen ? 'disabled' : ''}
            ><span class="visually-hidden">${location.label}</span></button>`
          ).join('')}
        </div>
      </div>
      ${confirmationOpen ? `<div class="hospital-confirmation-backdrop" data-testid="hospital-location-confirmation">
        <section
          class="hospital-confirmation"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hospital-confirmation-question"
        >
          <p id="hospital-confirmation-question">Would you like to go here?</p>
          <div class="hospital-confirmation-actions">
            <button class="primary-button hospital-confirm-yes" type="button" data-testid="hospital-location-yes">Yes</button>
            <button class="secondary-button hospital-confirm-no" type="button" data-testid="hospital-location-no">No</button>
          </div>
        </section>
      </div>` : ''}
    `;

    for (const button of stage.querySelectorAll('.hospital-location')) {
      if (confirmationOpen) continue;
      button.addEventListener('click', () => {
        gameState.hospital.selectedLocation = button.dataset.location;
        gameState.hospital.confirmationOpen = true;
        persist();
        render();
      });
    }

    if (confirmationOpen) bindHospitalConfirmation();
    addAutoCompleteButton(() => completeHospitalLocation('room-215'), { blocked: confirmationOpen });
  }

  function completeHospitalLocation(selectedLocation) {
    clearHospitalSelection();
    gameState.scene = selectedLocation === 'room-215' ? 'nurse' : 'hospitalWrongRoom';
    persist();
    render();
    if (gameState.scene === 'hospitalWrongRoom') {
      requestAnimationFrame(() => stage.querySelector('[data-testid="hospital-retry-memories"]')?.focus());
    }
  }

  function bindHospitalConfirmation() {
    const backdrop = stage.querySelector('[data-testid="hospital-location-confirmation"]');
    const noButton = stage.querySelector('[data-testid="hospital-location-no"]');
    const yesButton = stage.querySelector('[data-testid="hospital-location-yes"]');

    function closeConfirmation() {
      const previousLocation = gameState.hospital.selectedLocation;
      clearHospitalSelection();
      persist();
      render();
      requestAnimationFrame(() => {
        stage.querySelector(`[data-testid="hospital-location-${previousLocation}"]`)?.focus();
      });
    }

    function confirmLocation() {
      const selectedLocation = gameState.hospital.selectedLocation;
      completeHospitalLocation(selectedLocation);
    }

    function trapConfirmationFocus(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeConfirmation();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = [yesButton, noButton];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    noButton.addEventListener('click', closeConfirmation);
    yesButton.addEventListener('click', confirmLocation);
    backdrop.addEventListener('keydown', trapConfirmationFocus);
    requestAnimationFrame(() => noButton.focus());
  }

  function renderHospitalWrongRoom() {
    clearHospitalSelection();
    setSceneBase(SCENE_ASSETS.hospital.hall, 'hospital-scene hospital-wrong-scene', {
      vignette: false,
      alt: '',
      imageTestId: 'hospital-hall'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<section
        class="hospital-message-card hospital-wrong-card"
        data-testid="hospital-wrong-location"
        aria-labelledby="hospital-wrong-title"
      >
        <h2 id="hospital-wrong-title">Sorry! There is no one here! Look at your memories again. Find the correct room!</h2>
        <button class="primary-button hospital-message-action" type="button" data-testid="hospital-retry-memories">
          Use your memories
        </button>
      </section>`
    );
    stage.querySelector('[data-testid="hospital-retry-memories"]').addEventListener('click', goToHospitalMemories);
  }

  function renderNurse() {
    clearHospitalSelection();
    setHospitalCoverBase(SCENE_ASSETS.hospital.nurse, 'hospital-scene nurse-scene', {
      alt: 'A nurse waits in the second-floor hospital corridor.',
      imageTestId: 'hospital-nurse'
    });
    const explained = gameState.hospital.nurseDialogueStep === 'request-explained';
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="nurse-dialogue-stack" data-testid="nurse-dialogue" aria-label="Conversation with the nurse">
        ${explained
          ? `<div class="speech-bubble player-speech" data-testid="nurse-player-reply">
              <p>What do you want me to do?</p>
            </div>
            <div class="speech-bubble nurse-speech nurse-request-speech" data-testid="nurse-queue-request">
              <p>We have a lot of patients and I am very busy. There are eleven patients in the waiting area, could you look at them and give them these <strong>queue tickets</strong>?</p>
            </div>
            <button class="primary-button dialogue-reply-button nurse-sure" type="button" data-testid="nurse-sure">
              Sure! I am ready!
            </button>`
          : `<div class="speech-bubble nurse-speech nurse-intro-speech" data-testid="nurse-speech" aria-label="Message from the nurse">
              <p>Are you looking for the patient in room 215?</p>
              <p>I can take you there, but I need some help first.</p>
            </div>
            <button class="dialogue-reply-button player-reply-button" type="button" data-testid="nurse-what-to-do">
              What do you want me to do?
            </button>`}
      </section>`
    );

    stage.querySelector('[data-testid="nurse-what-to-do"]')?.addEventListener('click', () => {
      gameState.hospital.nurseDialogueStep = 'request-explained';
      persist();
      render();
    });
    stage.querySelector('[data-testid="nurse-sure"]')?.addEventListener('click', () => {
      gameState.scene = 'nurseRequest';
      persist();
      render();
    });
  }

  function renderNurseRequest() {
    setHospitalCoverBase(SCENE_ASSETS.hospital.nurseRequest, 'hospital-scene nurse-request-scene', {
      alt: 'The nurse holds the queue tickets.',
      imageTestId: 'nurse-request'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<button class="primary-button go-to-patients" type="button" data-testid="go-to-patients">
        Go to the patients
      </button>`
    );
    stage.querySelector('[data-testid="go-to-patients"]').addEventListener('click', () => {
      gameState.scene = 'patients';
      if (!PATIENT_VIEWS.has(gameState.hospital.queue.currentView)) {
        gameState.hospital.queue.currentView = 'patients-1';
      }
      ensureQueueOrder();
      preloadImages(CONDITIONS.map(queueTicketPath));
      persist();
      render();
    });
  }

  function queueTicketPath(condition) {
    return `assets/images/hospital/queue/${condition.code.toLowerCase()}.webp`;
  }

  function assignedPatientFor(conditionId) {
    return Object.entries(gameState.hospital.queue.assignments)
      .find(([, assigned]) => assigned === conditionId)?.[0] || null;
  }

  function queueSignature() {
    return CONDITIONS.map(
      (condition) => `${condition.patientId}:${gameState.hospital.queue.assignments[condition.patientId] || '-'}`
    ).join('|');
  }

  function allPatientsAssigned() {
    return CONDITIONS.every(
      (condition) => CONDITION_IDS.has(gameState.hospital.queue.assignments[condition.patientId])
    );
  }

  function showQueueFeedback(message) {
    queueFeedback = message;
    if (queueFeedbackTimer !== null) window.clearTimeout(queueFeedbackTimer);
    queueFeedbackTimer = window.setTimeout(() => {
      queueFeedbackTimer = null;
      queueFeedback = '';
      const feedback = stage.querySelector('[data-testid="queue-feedback"]');
      if (feedback) {
        feedback.textContent = '';
        feedback.classList.remove('is-visible');
      }
    }, 4000);
  }

  function markQueueTicketsReturning(conditionIds) {
    returningQueueTickets = new Set(conditionIds.filter((conditionId) => CONDITION_IDS.has(conditionId)));
    if (queueReturnAnimationTimer !== null) window.clearTimeout(queueReturnAnimationTimer);
    queueReturnAnimationTimer = window.setTimeout(() => {
      queueReturnAnimationTimer = null;
      returningQueueTickets.clear();
    }, 500);
  }

  function queueTrayMarkup(disabled) {
    return `<section class="queue-tray-wrap" aria-label="Queue tickets">
      <div class="queue-ticket-tray" data-testid="queue-ticket-tray">
        ${gameState.hospital.queue.ticketOrder.map((conditionId) => {
          const condition = CONDITION_BY_ID.get(conditionId);
          const assigned = assignedPatientFor(condition.id) !== null;
          const selected = selectedQueueTicket === condition.id;
          return `<button
            class="queue-ticket-slot ${assigned ? 'is-assigned' : 'is-unassigned'} ${selected ? 'is-selected' : ''} ${returningQueueTickets.has(condition.id) ? 'is-returning' : ''}"
            type="button"
            data-testid="queue-slot-${condition.id}"
            data-condition="${condition.id}"
            aria-label="${assigned ? `Return ticket ${condition.code}` : `Select ticket ${condition.code}`}"
            aria-pressed="${selected}"
            ${!assigned && !disabled ? 'draggable="true"' : ''}
            ${disabled ? 'disabled' : ''}
          >
            <img
              class="queue-ticket-image ${assigned ? 'queue-ticket-silhouette' : ''}"
              src="${queueTicketPath(condition)}"
              alt=""
              draggable="false"
            />
            <span class="visually-hidden">${condition.code}</span>
          </button>`;
        }).join('')}
      </div>
      <button
        class="secondary-button look-at-tickets"
        type="button"
        data-testid="look-at-queue-tickets"
        ${disabled ? 'disabled' : ''}
      >Look at the queue tickets</button>
    </section>`;
  }

  function patientHotspotsMarkup(view, disabled) {
    const patients = CONDITIONS.filter((condition) => condition.view === view);
    return `<div class="queue-patient-hotspots" aria-label="Patients on this screen">
      ${patients.map((patient, index) => {
        const assignedId = gameState.hospital.queue.assignments[patient.patientId];
        const assigned = assignedId ? CONDITION_BY_ID.get(assignedId) : null;
        const selected = selectedQueueTicket && selectedQueueTicket === assignedId;
        return `<button
          class="queue-patient ${assigned ? 'has-ticket' : ''} ${selected ? 'has-selected-ticket' : ''}"
          type="button"
          data-testid="queue-patient-${patient.patientId}"
          data-patient="${patient.patientId}"
          data-assigned="${assignedId || ''}"
          aria-label="Patient ${index + 1} on this screen${assigned ? `, assigned ticket ${assigned.code}` : ''}"
          style="--patient-left:${patient.left}%;--patient-top:${patient.top}%;--patient-width:${patient.width}%;--patient-height:${patient.height}%"
          ${assigned && !disabled ? 'draggable="true"' : ''}
          ${disabled ? 'disabled' : ''}
        >
          ${assigned ? `<img class="assigned-ticket-image" src="${queueTicketPath(assigned)}" alt="" draggable="false" />` : ''}
        </button>`;
      }).join('')}
    </div>`;
  }

  function renderQueueTicketsOverlay() {
    stage.insertAdjacentHTML(
      'beforeend',
      `<div class="queue-dialog-backdrop" data-testid="queue-tickets-overlay">
        <section class="queue-tickets-dialog" role="dialog" aria-modal="true" aria-labelledby="queue-tickets-title">
          <h2 id="queue-tickets-title">Queue tickets</h2>
          <div class="queue-ticket-gallery">
            ${gameState.hospital.queue.ticketOrder.map((conditionId) => {
              const condition = CONDITION_BY_ID.get(conditionId);
              return `<figure>
              <img src="${queueTicketPath(condition)}" alt="${condition.code}: ${condition.label}" />
            </figure>`;
            }).join('')}
          </div>
          <button class="primary-button" type="button" data-testid="queue-tickets-close">I got it!</button>
        </section>
      </div>`
    );
    const backdrop = stage.querySelector('[data-testid="queue-tickets-overlay"]');
    const close = stage.querySelector('[data-testid="queue-tickets-close"]');
    const closeOverlay = () => {
      gameState.hospital.queue.ticketsOverlayOpen = false;
      persist();
      render();
    };
    close.addEventListener('click', closeOverlay);
    trapDialogFocus(backdrop, closeOverlay);
  }

  function trapDialogFocus(container, onEscape) {
    const selector = 'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';
    container.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onEscape();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = [...container.querySelectorAll(selector)];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    requestAnimationFrame(() => container.querySelector(selector)?.focus());
  }

  function assignQueueTicket(conditionId, patientId) {
    if (!CONDITION_IDS.has(conditionId) || !PATIENT_IDS.has(patientId)) return;
    const currentPatient = assignedPatientFor(conditionId);
    const displacedCondition = gameState.hospital.queue.assignments[patientId];
    if (displacedCondition && displacedCondition !== conditionId) {
      markQueueTicketsReturning([displacedCondition]);
    }
    if (currentPatient) gameState.hospital.queue.assignments[currentPatient] = null;
    gameState.hospital.queue.assignments[patientId] = conditionId;
    selectedQueueTicket = null;
    draggedQueueTicket = null;
    gameState.hospital.queue.confirmationSuppressedFor = null;
    gameState.hospital.queue.confirmationOpen = allPatientsAssigned();
    const condition = CONDITION_BY_ID.get(conditionId);
    const patient = PATIENT_BY_ID.get(patientId);
    const position = CONDITIONS.filter((item) => item.view === patient.view)
      .findIndex((item) => item.patientId === patientId) + 1;
    queueLiveMessage = `Ticket ${condition.code} assigned to patient ${position}`;
    persist();
    render();
  }

  function returnQueueTicket(conditionId) {
    const patientId = assignedPatientFor(conditionId);
    if (!patientId) return;
    markQueueTicketsReturning([conditionId]);
    gameState.hospital.queue.assignments[patientId] = null;
    selectedQueueTicket = null;
    draggedQueueTicket = null;
    gameState.hospital.queue.confirmationOpen = false;
    gameState.hospital.queue.confirmationSuppressedFor = null;
    queueLiveMessage = `Ticket ${CONDITION_BY_ID.get(conditionId).code} returned`;
    persist();
    render();
  }

  function bindQueueInteractions(disabled) {
    if (disabled) return;
    for (const slot of stage.querySelectorAll('.queue-ticket-slot')) {
      const conditionId = slot.dataset.condition;
      const isAssigned = slot.classList.contains('is-assigned');
      slot.addEventListener('click', () => {
        if (isAssigned) {
          returnQueueTicket(conditionId);
          return;
        }
        selectedQueueTicket = selectedQueueTicket === conditionId ? null : conditionId;
        render();
      });
      if (!isAssigned) {
        slot.addEventListener('dragstart', (event) => {
          draggedQueueTicket = conditionId;
          selectedQueueTicket = conditionId;
          event.dataTransfer?.setData('text/plain', conditionId);
          if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
        });
      } else {
        slot.addEventListener('dragover', (event) => {
          if (draggedQueueTicket === conditionId) event.preventDefault();
        });
        slot.addEventListener('drop', (event) => {
          event.preventDefault();
          const dropped = event.dataTransfer?.getData('text/plain') || draggedQueueTicket;
          if (dropped === conditionId) returnQueueTicket(conditionId);
        });
      }
    }

    for (const patient of stage.querySelectorAll('.queue-patient')) {
      patient.addEventListener('click', () => {
        if (selectedQueueTicket) {
          assignQueueTicket(selectedQueueTicket, patient.dataset.patient);
          return;
        }
        if (patient.dataset.assigned) {
          selectedQueueTicket = patient.dataset.assigned;
          render();
        }
      });
      patient.addEventListener('dragstart', (event) => {
        if (!patient.dataset.assigned) return;
        draggedQueueTicket = patient.dataset.assigned;
        selectedQueueTicket = patient.dataset.assigned;
        event.dataTransfer?.setData('text/plain', draggedQueueTicket);
        if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
      });
      patient.addEventListener('dragover', (event) => {
        if (draggedQueueTicket || Array.from(event.dataTransfer?.types || []).includes('text/plain')) {
          event.preventDefault();
          patient.classList.add('is-drag-over');
        }
      });
      patient.addEventListener('dragleave', () => patient.classList.remove('is-drag-over'));
      patient.addEventListener('drop', (event) => {
        event.preventDefault();
        patient.classList.remove('is-drag-over');
        const dropped = event.dataTransfer?.getData('text/plain') || draggedQueueTicket;
        assignQueueTicket(dropped, patient.dataset.patient);
      });
    }
  }

  function closeQueueConfirmation() {
    gameState.hospital.queue.confirmationOpen = false;
    gameState.hospital.queue.confirmationSuppressedFor = queueSignature();
    persist();
    render();
  }

  function checkQueueAssignments() {
    const queue = gameState.hospital.queue;
    if (assignmentsAreCorrect(queue.assignments)) {
      queue.completed = true;
      queue.confirmationOpen = false;
      queue.confirmationSuppressedFor = null;
      gameState.scene = 'computerSystem';
      selectedQueueTicket = null;
      persist();
      render();
      return;
    }

    queue.checkAttempts += 1;
    if (queue.checkAttempts === 1) {
      markQueueTicketsReturning(Object.values(queue.assignments).filter(Boolean));
      queue.assignments = blankAssignments();
      showQueueFeedback('Try again');
    } else {
      const returning = [];
      for (const condition of CONDITIONS) {
        if (queue.assignments[condition.patientId] !== condition.id) {
          if (queue.assignments[condition.patientId]) returning.push(queue.assignments[condition.patientId]);
          queue.assignments[condition.patientId] = null;
        }
      }
      markQueueTicketsReturning(returning);
      showQueueFeedback('You are almost there!');
    }
    queue.confirmationOpen = false;
    queue.confirmationSuppressedFor = null;
    selectedQueueTicket = null;
    persist();
    render();
  }

  function completeQueueAutomatically() {
    gameState.hospital.queue.assignments = Object.fromEntries(
      CONDITIONS.map((condition) => [condition.patientId, condition.id])
    );
    gameState.hospital.queue.confirmationOpen = true;
    gameState.hospital.queue.confirmationSuppressedFor = null;
    persist();
    checkQueueAssignments();
  }

  function renderQueueConfirmation() {
    stage.insertAdjacentHTML(
      'beforeend',
      `<div class="queue-dialog-backdrop" data-testid="queue-confirmation">
        <section class="queue-confirmation-dialog" role="dialog" aria-modal="true" aria-labelledby="queue-confirmation-title">
          <p id="queue-confirmation-title">Have you done it?</p>
          <div class="queue-confirmation-actions">
            <button class="primary-button" type="button" data-testid="queue-confirm-yes">Yes</button>
            <button class="secondary-button" type="button" data-testid="queue-confirm-no">No</button>
          </div>
        </section>
      </div>`
    );
    const backdrop = stage.querySelector('[data-testid="queue-confirmation"]');
    stage.querySelector('[data-testid="queue-confirm-yes"]').addEventListener('click', checkQueueAssignments);
    stage.querySelector('[data-testid="queue-confirm-no"]').addEventListener('click', closeQueueConfirmation);
    trapDialogFocus(backdrop, closeQueueConfirmation);
  }

  function renderPatients() {
    const queue = gameState.hospital.queue;
    if (ensureQueueOrder()) persist();
    const view = PATIENT_VIEWS.has(queue.currentView) ? queue.currentView : 'patients-1';
    queue.currentView = view;
    const viewNumber = view.slice(-1);
    const asset = SCENE_ASSETS.hospital[`patients${viewNumber}`];
    const overlayOpen = queue.ticketsOverlayOpen;
    const signature = queueSignature();
    if (!overlayOpen && allPatientsAssigned() &&
      queue.confirmationSuppressedFor !== signature && !queue.confirmationOpen) {
      queue.confirmationOpen = true;
      persist();
    }
    if (!allPatientsAssigned()) queue.confirmationOpen = false;
    const confirmationOpen = queue.confirmationOpen && !overlayOpen;
    const disabled = overlayOpen || confirmationOpen;

    const canvas = setHospitalCoverBase(asset, `hospital-scene patients-scene patients-view-${viewNumber}`, {
      alt: `Patients ${viewNumber} in the waiting area.`,
      imageTestId: `patients-scene-${viewNumber}`
    });
    canvas.insertAdjacentHTML('beforeend', patientHotspotsMarkup(view, disabled));
    stage.insertAdjacentHTML(
      'beforeend',
      `${queueTrayMarkup(disabled)}
       <nav class="patients-navigation" aria-label="Move between groups of patients">
        <button class="secondary-button" type="button" data-testid="patients-look-left" ${disabled ? 'disabled' : ''}>← Look left</button>
        <button class="secondary-button" type="button" data-testid="patients-look-right" ${disabled ? 'disabled' : ''}>Look right →</button>
       </nav>
       <div class="queue-feedback ${queueFeedback ? 'is-visible' : ''}" data-testid="queue-feedback" role="status" aria-live="polite">${queueFeedback}</div>`
    );
    stage.insertAdjacentHTML(
      'beforeend',
      `<div class="visually-hidden" role="status" aria-live="polite" data-testid="queue-live-status">${queueLiveMessage}</div>`
    );

    bindQueueInteractions(disabled);
    stage.querySelector('[data-testid="look-at-queue-tickets"]')?.addEventListener('click', () => {
      queue.ticketsOverlayOpen = true;
      queue.confirmationOpen = false;
      persist();
      render();
    });
    stage.querySelector('[data-testid="patients-look-left"]')?.addEventListener('click', () => {
      queue.currentView = PATIENT_NAVIGATION[view].left;
      persist();
      render();
    });
    stage.querySelector('[data-testid="patients-look-right"]')?.addEventListener('click', () => {
      queue.currentView = PATIENT_NAVIGATION[view].right;
      persist();
      render();
    });
    addAutoCompleteButton(completeQueueAutomatically, { blocked: overlayOpen || confirmationOpen });
    if (overlayOpen) renderQueueTicketsOverlay();
    else if (confirmationOpen) renderQueueConfirmation();
  }

  function renderComputerSystem() {
    setHospitalCoverBase(SCENE_ASSETS.hospital.computerSystem, 'hospital-scene computer-system-scene', {
      alt: 'The nurse stands beside her computer.',
      imageTestId: 'computer-system'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="computer-system-dialogue" aria-label="Message from the nurse">
        <div class="speech-bubble computer-system-speech">
          <p>Thank you! Could you please enter the data into my computer now?</p>
        </div>
        <button class="primary-button dialogue-reply-button" type="button" data-testid="computer-start-memory">
          I'll do it!
        </button>
      </section>`
    );
    stage.querySelector('[data-testid="computer-start-memory"]').addEventListener('click', () => {
      gameState.scene = 'computerMemory';
      ensureMemoryDeck();
      preloadImages(MEMORY_CARDS.map((card) => card.src));
      persist();
      render();
    });
  }

  function ensureMemoryDeck() {
    const memory = gameState.hospital.memory;
    if (!validUniqueOrder(memory.deckOrder, MEMORY_CARD_IDS, MEMORY_CARDS.length)) {
      memory.deckOrder = shuffled(MEMORY_CARDS.map((card) => card.id));
      memory.matchedPairIds = [];
      memory.completed = false;
      memoryOpenCardIds = [];
      memoryLocked = false;
    }
    persist();
  }

  function memoryCardMarkup(cardId, index) {
    const card = MEMORY_CARD_BY_ID.get(cardId);
    const matched = gameState.hospital.memory.matchedPairIds.includes(card.pairId);
    const open = matched || memoryOpenCardIds.includes(cardId);
    return `<button
      class="memory-card ${open ? 'is-open' : ''} ${matched ? 'is-matched' : ''}"
      type="button"
      data-testid="memory-card-${card.id}"
      data-card="${card.id}"
      aria-label="${open ? escapeHtml(card.label) : `Memory card ${index + 1}, face down`}"
      ${matched || memoryLocked ? 'disabled' : ''}
    >
      <span class="memory-card-inner">
        <span class="memory-card-back" aria-hidden="true">
          <img class="memory-card-medical-symbol" src="${SCENE_ASSETS.hospital.medicalSymbol}" alt="" />
        </span>
        <span class="memory-card-front" aria-hidden="true">
          <img src="${card.src}" alt="" draggable="false" />
        </span>
      </span>
    </button>`;
  }

  function selectMemoryCard(cardId) {
    const card = MEMORY_CARD_BY_ID.get(cardId);
    if (!card || memoryLocked || memoryOpenCardIds.includes(cardId) ||
      gameState.hospital.memory.matchedPairIds.includes(card.pairId)) return;

    memoryOpenCardIds.push(cardId);
    if (memoryOpenCardIds.length === 1) {
      render();
      return;
    }

    const [firstId, secondId] = memoryOpenCardIds;
    const first = MEMORY_CARD_BY_ID.get(firstId);
    const second = MEMORY_CARD_BY_ID.get(secondId);
    if (first.pairId === second.pairId) {
      gameState.hospital.memory.matchedPairIds = [
        ...new Set([...gameState.hospital.memory.matchedPairIds, first.pairId])
      ];
      memoryOpenCardIds = [];
      memoryLocked = false;
      gameState.hospital.memory.completed =
        gameState.hospital.memory.matchedPairIds.length === MEMORY_PAIR_IDS.size;
      memoryStatus = gameState.hospital.memory.completed ? 'All pairs found.' : 'Match found.';
      persist();
      render();
      return;
    }

    memoryLocked = true;
    memoryStatus = 'These cards do not match.';
    render();
    if (memoryTimer !== null) window.clearTimeout(memoryTimer);
    memoryTimer = window.setTimeout(() => {
      memoryTimer = null;
      memoryOpenCardIds = [];
      memoryLocked = false;
      memoryStatus = 'Cards closed.';
      if (gameState.scene === 'computerMemory') render();
    }, 850);
  }

  function renderCompletedMemory(canvas) {
    canvas.insertAdjacentHTML(
      'beforeend',
      `<section class="memory-complete" data-testid="computer-memory-board" aria-label="The two unusual cards">
        <div class="memory-special-cards">
          <figure><img src="${SCENE_ASSETS.hospital.specialGear}" alt="A silver clock gear" /></figure>
          <figure><img src="${SCENE_ASSETS.hospital.specialTower}" alt="A clock tower" /></figure>
        </div>
        <button class="primary-button memory-finish" type="button" data-testid="memory-finish">
          These cards look strange, I will print them out.
        </button>
      </section>`
    );
    canvas.querySelector('[data-testid="memory-finish"]').addEventListener('click', () => {
      gameState.scene = 'memoryNurse';
      gameState.hospital.memory.followUpSeen = true;
      persist();
      render();
    });
  }

  function completeMemoryAutomatically() {
    if (memoryTimer !== null) window.clearTimeout(memoryTimer);
    memoryTimer = null;
    memoryOpenCardIds = [];
    memoryLocked = false;
    memoryStatus = 'All pairs found.';
    gameState.hospital.memory.matchedPairIds = [...MEMORY_PAIR_IDS];
    gameState.hospital.memory.completed = true;
    persist();
    render();
    requestAnimationFrame(() => stage.querySelector('[data-testid="memory-finish"]')?.focus());
  }

  function renderComputerMemory() {
    ensureMemoryDeck();
    const canvas = setHospitalCoverBase(SCENE_ASSETS.hospital.computer, 'hospital-scene computer-memory-scene', {
      alt: 'A black computer monitor at the nurses station.',
      imageTestId: 'computer-memory-background'
    });

    if (gameState.hospital.memory.completed) {
      renderCompletedMemory(canvas);
      return;
    }

    canvas.insertAdjacentHTML(
      'beforeend',
      `<section class="computer-screen-area" data-testid="computer-memory-board" aria-label="Memory game">
        <div class="memory-grid">
          ${gameState.hospital.memory.deckOrder.map(memoryCardMarkup).join('')}
        </div>
        <div class="visually-hidden" role="status" aria-live="polite" data-testid="memory-status">${memoryStatus}</div>
      </section>`
    );
    for (const button of canvas.querySelectorAll('.memory-card')) {
      button.addEventListener('click', () => selectMemoryCard(button.dataset.card));
    }
    addAutoCompleteButton(completeMemoryAutomatically);
  }

  function renderMemoryNurse() {
    setHospitalCoverBase(SCENE_ASSETS.hospital.nurse, 'hospital-scene memory-nurse-scene', {
      alt: 'The nurse is ready to lead the way to room 215.',
      imageTestId: 'memory-nurse'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="nurse-dialogue-stack memory-nurse-dialogue" aria-label="Message from the nurse">
        <div class="speech-bubble nurse-speech">
          <p>Thank you. Now follow me to room 215.</p>
        </div>
        <button class="primary-button dialogue-reply-button" type="button" data-testid="memory-nurse-continue">
          Continue
        </button>
      </section>`
    );
    stage.querySelector('[data-testid="memory-nurse-continue"]').addEventListener('click', () => {
      gameState.hospital.memory.followUpSeen = true;
      gameState.scene = 'patientRoom';
      persist();
      render();
    });
  }

  function renderPatientRoom() {
    setHospitalCoverBase(SCENE_ASSETS.hospital.patientRoom, 'hospital-scene patient-room-scene', {
      alt: 'A patient waits in room 215.',
      imageTestId: 'patient-room'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<button class="primary-button talk-to-patient" type="button" data-testid="talk-to-patient">
        Talk to the patient
      </button>`
    );
    stage.querySelector('[data-testid="talk-to-patient"]').addEventListener('click', () => {
      gameState.scene = 'patientIntro';
      persist();
      render();
    });
  }

  function renderPatientIntro() {
    setHospitalCoverBase(SCENE_ASSETS.hospital.patient, 'hospital-scene patient-intro-scene', {
      alt: 'The patient looks serious.',
      imageTestId: 'patient-intro'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="patient-dialogue-stack">
        <div class="speech-bubble patient-speech">
          <p>I’m not just a patient. I’m a detective.</p>
          <p>Yesterday I was working on a strange case. I wrote everything in my work notebook.</p>
          <p>But this morning, all the verbs in the past and some prepositions disappeared.</p>
        </div>
        <button class="primary-button dialogue-reply-button" type="button" data-testid="patient-oh-no">Oh, no!</button>
      </section>`
    );
    stage.querySelector('[data-testid="patient-oh-no"]').addEventListener('click', () => {
      gameState.scene = 'patientNotesIntro';
      persist();
      render();
    });
  }

  function renderPatientNotesIntro() {
    setHospitalCoverBase(SCENE_ASSETS.hospital.patientNotes, 'hospital-scene patient-notes-intro-scene', {
      alt: 'The patient holds out her worn work notebook.',
      imageTestId: 'patient-notes-intro'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="patient-notes-dialogue">
        <div class="speech-bubble patient-notes-speech">
          <p>Help me restore my notes. Then I think we can find the man with the silver watch.</p>
        </div>
        <button class="primary-button dialogue-reply-button" type="button" data-testid="help-restore-notes">
          Help restore the notes
        </button>
      </section>`
    );
    stage.querySelector('[data-testid="help-restore-notes"]').addEventListener('click', () => {
      gameState.scene = 'patientNotesExercise';
      ensureWordBank();
      persist();
      render();
    });
  }

  function ensureWordBank() {
    const notes = gameState.hospital.notes;
    if (!validUniqueOrder(notes.wordBankOrder, WORD_TOKEN_IDS, WORD_BANK.length)) {
      notes.wordBankOrder = shuffled(WORD_BANK.map((token) => token.id));
    }
  }

  function notesWordTokenMarkup(tokenId) {
    const token = WORD_BY_ID.get(tokenId);
    const tokenIndex = Number(tokenId.slice(-2)) - 1;
    const autoCrossed = gameState.hospital.notes.correctIndexes.includes(tokenIndex);
    const manuallyCrossed = gameState.hospital.notes.crossedWordIds.includes(tokenId);
    const crossed = autoCrossed || manuallyCrossed;
    return `<button
      class="notes-word-token ${crossed ? 'is-crossed' : ''} ${autoCrossed ? 'is-auto-crossed' : ''}"
      type="button"
      data-word-token="${tokenId}"
      aria-pressed="${crossed}"
      aria-label="${autoCrossed ? `${token.value} used in a correct answer` : crossed ? `Restore ${token.value}` : `Cross out ${token.value}`}"
      ${autoCrossed ? 'disabled' : ''}
    >${token.value}</button>`;
  }

  function notesInputMarkup(index) {
    const number = index + 1;
    const answer = gameState.hospital.notes.answers[index] || '';
    const correct = gameState.hospital.notes.correctIndexes.includes(index);
    const invalid = notesInvalidIndexes.includes(index);
    return `<input
      class="notes-blank ${invalid ? 'is-wrong' : ''} ${correct ? 'is-correct' : ''}"
      type="text"
      value="${escapeHtml(answer)}"
      autocomplete="off"
      autocapitalize="none"
      spellcheck="false"
      aria-label="Blank ${number} of 16"
      aria-invalid="${correct ? 'false' : invalid}"
      aria-readonly="${correct}"
      data-index="${index}"
      data-testid="notes-blank-${number}"
      ${correct ? 'readonly' : ''}
    />`;
  }

  function showNotesFeedback(message) {
    const feedback = stage.querySelector('[data-testid="notes-feedback"]');
    if (feedback) {
      feedback.textContent = message;
      feedback.classList.add('is-visible');
    }
    if (notesFeedbackTimer !== null) window.clearTimeout(notesFeedbackTimer);
    notesFeedbackTimer = window.setTimeout(() => {
      notesFeedbackTimer = null;
      const current = stage.querySelector('[data-testid="notes-feedback"]');
      if (current) {
        current.textContent = '';
        current.classList.remove('is-visible');
      }
    }, 4000);
  }

  function checkPatientNotes() {
    const notes = gameState.hospital.notes;
    const correctIndexes = new Set(notes.correctIndexes);
    const invalid = [];

    NOTES_ANSWERS.forEach((expected, index) => {
      if (correctIndexes.has(index)) return;
      if (notes.answers[index].trim().toLowerCase() === expected) correctIndexes.add(index);
      else invalid.push(index);
    });

    notes.correctIndexes = [...correctIndexes].sort((first, second) => first - second);
    notes.completed = notes.correctIndexes.length === NOTES_ANSWERS.length;

    if (!notes.completed) {
      notesInvalidIndexes = invalid;
      persist();
      render();
      showNotesFeedback('I remember better now, but not everything.');
      if (invalid.length) {
        stage.querySelector(`[data-testid="notes-blank-${invalid[0] + 1}"]`)?.focus();
      }
      return;
    }

    notesInvalidIndexes = [];
    gameState.hospital.patientFinaleStep = 'printed-question';
    gameState.hospital.inventory.gear = false;
    gameState.hospital.inventory.towerPhoto = false;
    gameState.doorsUnlocked.purple = false;
    gameState.purpleDoorAnnouncementSeen = false;
    gameState.purpleDoorAnnouncementOpen = false;
    gameState.scene = 'patientPrintedQuestion';
    persist();
    render();
  }

  function completePatientNotesAutomatically() {
    const notes = gameState.hospital.notes;
    notes.answers = [...NOTES_ANSWERS];
    notes.correctIndexes = [];
    notes.crossedWordIds = WORD_BANK.map((token) => token.id);
    notes.completed = false;
    notesInvalidIndexes = [];
    persist();
    checkPatientNotes();
  }

  function renderPatientNotesExercise() {
    ensureWordBank();
    setHospitalCoverBase(SCENE_ASSETS.hospital.patientNotes, 'hospital-scene patient-notes-exercise-scene', {
      alt: '',
      imageTestId: 'patient-notes-background'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="notes-exercise-panel" data-testid="patient-notes-form" aria-labelledby="notes-exercise-title">
        <div class="notes-copy">
          <div class="notes-page notes-left-page">
            <h2 id="notes-exercise-title">Help restore the notes</h2>
            <div class="notes-word-bank" aria-label="Word bank">
              ${gameState.hospital.notes.wordBankOrder.map(notesWordTokenMarkup).join('')}
            </div>
            <div class="notes-story">
            <p>Yesterday I ${notesInputMarkup(0)} working on a case when a man in a long grey coat
            ${notesInputMarkup(1)} to me. He ${notesInputMarkup(2)} very nervous. He ${notesInputMarkup(3)}
            a small box with him and a silver pocket watch.</p>

            <p>I looked ${notesInputMarkup(4)} the watch and listened ${notesInputMarkup(5)} him carefully.
            He talked ${notesInputMarkup(6)} lost memories and said that yesterday was in danger.
            I ${notesInputMarkup(7)} hear a strange ticking sound inside the watch.</p>
            <p>Then I ${notesInputMarkup(8)} another sound behind us. The man suddenly
            ${notesInputMarkup(9)} back and ${notesInputMarkup(10)} past me. He knocked me down.
            When I was on the ground, I ${notesInputMarkup(11)} a small metal gear next to me.
            I ${notesInputMarkup(12)} it and waited ${notesInputMarkup(13)} the man, but he didn’t come back.
            He ${notesInputMarkup(14)} me there.</p>

            <p>Before he disappeared, he ${notesInputMarkup(15)} me one thing: the picture that I put in my notes.</p>
            </div>
            <div class="notes-actions">
              <div class="notes-feedback" data-testid="notes-feedback" role="status" aria-live="polite"></div>
              <button class="primary-button" type="button" data-testid="notes-check">Check</button>
            </div>
          </div>

          <div class="notes-page notes-right-page" aria-hidden="true">
            <div class="missing-photo-mark" aria-hidden="true">
              <span class="missing-photo-tape missing-photo-tape-top"></span>
              <span class="missing-photo-tape missing-photo-tape-left"></span>
              <span class="missing-photo-tape missing-photo-tape-right"></span>
              <span class="missing-photo-tape missing-photo-tape-bottom"></span>
            </div>
          </div>
        </div>
      </section>`
    );

    for (const tokenButton of stage.querySelectorAll('.notes-word-token')) {
      tokenButton.addEventListener('click', () => {
        const tokenId = tokenButton.dataset.wordToken;
        const tokenIndex = Number(tokenId.slice(-2)) - 1;
        if (gameState.hospital.notes.correctIndexes.includes(tokenIndex)) return;
        const crossed = gameState.hospital.notes.crossedWordIds.includes(tokenId);
        gameState.hospital.notes.crossedWordIds = crossed
          ? gameState.hospital.notes.crossedWordIds.filter((savedId) => savedId !== tokenId)
          : [...gameState.hospital.notes.crossedWordIds, tokenId];
        tokenButton.classList.toggle('is-crossed', !crossed);
        tokenButton.setAttribute('aria-pressed', String(!crossed));
        tokenButton.setAttribute('aria-label', `${!crossed ? 'Restore' : 'Cross out'} ${WORD_BY_ID.get(tokenId).value}`);
        persist();
      });
    }

    for (const input of stage.querySelectorAll('.notes-blank')) {
      input.addEventListener('input', () => {
        const index = Number(input.dataset.index);
        gameState.hospital.notes.answers[index] = input.value;
        notesInvalidIndexes = notesInvalidIndexes.filter((wrongIndex) => wrongIndex !== index);
        input.classList.remove('is-wrong');
        input.setAttribute('aria-invalid', 'false');
        persist();
      });
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && Number(input.dataset.index) === 15) checkPatientNotes();
      });
    }
    stage.querySelector('[data-testid="notes-check"]').addEventListener('click', checkPatientNotes);
    addAutoCompleteButton(completePatientNotesAutomatically);
  }

  function renderPatientPrintedQuestion() {
    setHospitalCoverBase(SCENE_ASSETS.hospital.patientAfterNotes, 'hospital-scene patient-printed-question-scene', {
      alt: 'The patient waits in bed after remembering most of her notes.',
      imageTestId: 'patient-printed-question'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="patient-printed-question-panel" aria-labelledby="patient-printed-question-text">
        <p id="patient-printed-question-text">Maybe the cards that I printed could be the missing picture?</p>
        <button class="primary-button" type="button" data-testid="show-cards-to-patient">
          Show the cards to the patient
        </button>
      </section>`
    );
    const button = stage.querySelector('[data-testid="show-cards-to-patient"]');
    button.addEventListener('click', () => {
      button.disabled = true;
      gameState.hospital.patientFinaleStep = 'with-cards';
      gameState.scene = 'patientWithCards';
      persist();
      render();
    }, { once: true });
  }

  function renderPatientWithCards() {
    setHospitalCoverBase(SCENE_ASSETS.hospital.patientWithCards, 'hospital-scene patient-with-cards-scene', {
      alt: 'The patient studies the printed tower and gear cards.',
      imageTestId: 'patient-with-cards'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<button class="player-question-button" type="button" data-testid="patient-cards-question">
        Have you seen these objects before?
      </button>`
    );
    const button = stage.querySelector('[data-testid="patient-cards-question"]');
    button.addEventListener('click', () => {
      button.disabled = true;
      gameState.hospital.patientFinaleStep = 'gives-gear';
      gameState.scene = 'patientGivesGear';
      persist();
      render();
    }, { once: true });
  }

  function renderPatientGivesGear() {
    setHospitalCoverBase(SCENE_ASSETS.hospital.patientGivesGear, 'hospital-scene patient-gives-gear-scene', {
      alt: 'The smiling patient offers the missing brass gear to the player.',
      imageTestId: 'patient-gives-gear'
    });
    const announcementOpen = gameState.purpleDoorAnnouncementOpen &&
      !gameState.purpleDoorAnnouncementSeen;
    stage.insertAdjacentHTML(
      'beforeend',
      `<section class="patient-gear-dialogue ${announcementOpen ? 'is-inert' : ''}">
        <div class="speech-bubble patient-gear-speech">
          <p>Yes, I remember the tower in the picture. I think the mysterious man is there. And this is the thing that the mysterious man dropped. Here it is. Take it with you.</p>
        </div>
        <button class="primary-button" type="button" data-testid="patient-gear-thanks" ${announcementOpen ? 'disabled' : ''}>
          Thank you!
        </button>
      </section>
      ${announcementOpen ? `<div class="purple-announcement-backdrop">
        <section class="purple-door-announcement" data-testid="purple-door-announcement" role="status">
          <p>The purple door is now open.</p>
          <button class="primary-button purple-back-to-town" type="button" data-testid="purple-back-to-town-square">
            Back to the town square
          </button>
        </section>
      </div>` : ''}`
    );

    stage.querySelector('[data-testid="patient-gear-thanks"]')?.addEventListener('click', () => {
      gameState.hospital.inventory.gear = true;
      gameState.hospital.inventory.towerPhoto = true;
      gameState.clockTower.gearGiven = false;
      gameState.hospital.patientFinaleStep = 'completed';
      gameState.doorsUnlocked.purple = true;
      gameState.purpleDoorAnnouncementSeen = false;
      gameState.purpleDoorAnnouncementOpen = true;
      persist();
      render();
    });
    stage.querySelector('[data-testid="purple-back-to-town-square"]')?.addEventListener('click', () => {
      gameState.purpleDoorAnnouncementSeen = true;
      gameState.purpleDoorAnnouncementOpen = false;
      gameState.scene = 'frontPage';
      persist();
      render();
    });
  }

  function renderPurpleDoorEntry() {
    setSceneBase(SCENE_ASSETS.tower.tooLate, 'clock-tower-scene purple-door-entry-scene', {
      vignette: false,
      alt: 'The sad Clock Keeper stands beside the stopped tower clock.'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<button class="purple-tower-entry" type="button" data-testid="clock-tower-entry">
        I am in the Clock Tower!
      </button>`
    );
    const entry = stage.querySelector('[data-testid="clock-tower-entry"]');
    entry.addEventListener('click', () => {
      entry.disabled = true;
      gameState.clockTower.entryMessageSeen = true;
      gameState.clockTower.scene = 'too-late';
      gameState.clockTower.dialogueIndex = 0;
      gameState.scene = 'clockTooLate';
      persist();
      render();
      requestAnimationFrame(() => stage.querySelector('[data-testid="clock-dialogue-next"]')?.focus());
    }, { once: true });
  }

  function advanceClockDialogue(sceneId) {
    if (clockDialogueLocked) return;
    const dialogue = CLOCK_TOWER_DIALOGUES[sceneId];
    if (!dialogue) return;
    if (dialogue.requiresGear && gameState.clockTower.dialogueIndex >= dialogue.lines.length - 1) return;
    clockDialogueLocked = true;

    if (gameState.clockTower.dialogueIndex < dialogue.lines.length - 1) {
      gameState.clockTower.dialogueIndex += 1;
    } else if (dialogue.next === 'end') {
      gameState.scene = 'end';
      gameState.clockTower.scene = 'end';
      gameState.clockTower.dialogueIndex = 0;
      gameState.clockTower.completed = true;
    } else {
      const nextDialogue = CLOCK_TOWER_DIALOGUES[dialogue.next];
      gameState.scene = dialogue.next;
      gameState.clockTower.scene = nextDialogue.state;
      gameState.clockTower.dialogueIndex = 0;
    }

    persist();
    render();
    requestAnimationFrame(() => {
      clockDialogueLocked = false;
      if (gameState.scene === 'clockMissingPart') inventoryIndicator?.focus();
      else stage.querySelector('[data-testid="clock-dialogue-next"]')?.focus();
    });
  }

  function giveGearToClockKeeper() {
    const canGiveGear = gameState.scene === 'clockMissingPart' &&
      gameState.hospital.inventory.gear === true &&
      gameState.clockTower.gearGiven !== true;
    if (!canGiveGear) return;

    inventoryIndicator.disabled = true;
    gameState.clockTower.gearGiven = true;
    gameState.hospital.inventory.gear = false;
    gameState.scene = 'clockGearFound';
    gameState.clockTower.scene = 'gear-found';
    gameState.clockTower.dialogueIndex = 0;
    persist();
    render();
    requestAnimationFrame(() => stage.querySelector('[data-testid="clock-dialogue-next"]')?.focus());
  }

  function renderClockDialogue(sceneId) {
    const dialogue = CLOCK_TOWER_DIALOGUES[sceneId];
    const index = Math.min(
      Math.max(0, gameState.clockTower.dialogueIndex),
      dialogue.lines.length - 1
    );
    gameState.clockTower.dialogueIndex = index;
    gameState.clockTower.scene = dialogue.state;
    const line = dialogue.lines[index];
    const isPlayer = line.speaker === 'player';
    const speakerClass = isPlayer ? 'speaker-player' : 'speaker-clock-keeper';
    const waitsForGear = dialogue.requiresGear === true && index === dialogue.lines.length - 1;
    const accessibleLabel = isPlayer
      ? `Your line: ${line.text} Continue`
      : `${line.speaker}: ${line.text}${waitsForGear ? ' Give the clock gear to continue.' : ' Continue'}`;

    setSceneBase(dialogue.asset, `clock-tower-scene clock-${dialogue.state}-scene`, {
      vignette: false,
      alt: dialogue.alt,
      imageTestId: `clock-${dialogue.state}`
    });
    const speakerMarkup = isPlayer
      ? ''
      : `<span class="clock-dialogue-speaker">${escapeHtml(line.speaker)}</span>`;
    const bubbleMarkup = waitsForGear
      ? `<div
          class="clock-dialogue-bubble ${speakerClass} is-static"
          role="status"
          data-testid="clock-dialogue-line"
          aria-label="${escapeHtml(accessibleLabel)}"
        >
          ${speakerMarkup}
          <span class="clock-dialogue-text">${escapeHtml(line.text)}</span>
        </div>`
      : `<button
          class="clock-dialogue-bubble ${speakerClass}"
          type="button"
          data-testid="clock-dialogue-next"
          aria-label="${escapeHtml(accessibleLabel)}"
        >
          ${speakerMarkup}
          <span class="clock-dialogue-text">${escapeHtml(line.text)}</span>
          <span class="clock-dialogue-arrow" aria-hidden="true">→</span>
        </button>`;
    stage.insertAdjacentHTML('beforeend', bubbleMarkup);
    stage.querySelector('[data-testid="clock-dialogue-next"]')
      ?.addEventListener('click', () => advanceClockDialogue(sceneId));

    const nextDialogue = CLOCK_TOWER_DIALOGUES[dialogue.next];
    if (nextDialogue) preloadImages([nextDialogue.asset]);
  }

  function renderEnd() {
    setSceneBase(SCENE_ASSETS.end, 'end-scene', {
      vignette: false,
      alt: 'Happy Greenfield residents walk through the sunny town square after their memories return.',
      imageTestId: 'the-end'
    });
    stage.insertAdjacentHTML(
      'beforeend',
      `<button class="primary-button start-again-button" type="button" data-testid="start-game-again">
        Start the game again
      </button>`
    );
    stage.querySelector('[data-testid="start-game-again"]').addEventListener('click', resetGame);
  }

  function openIntro(fromHelp) {
    const trigger = document.activeElement;
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.dataset.testid = 'intro-modal';
    backdrop.innerHTML = `
      <section class="story-modal" role="dialog" aria-modal="true" aria-labelledby="intro-title">
        <header class="modal-header">
          <h2 id="intro-title">What happened in Greenfield?</h2>
        </header>
        <div class="modal-copy">${paragraphs(TEXT.intro)}</div>
        <footer class="modal-actions">
          <button class="secondary-button" type="button" data-testid="intro-close">Close</button>
        </footer>
      </section>
    `;
    stage.appendChild(backdrop);

    const closeButton = backdrop.querySelector('[data-testid="intro-close"]');
    const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

    function closeModal() {
      backdrop.removeEventListener('keydown', trapFocus);
      backdrop.remove();
      if (!fromHelp) {
        gameState.introSeen = true;
        persist();
        render();
        requestAnimationFrame(() => stage.querySelector('[data-testid="ask-mysterious-man"]')?.focus());
      } else if (trigger instanceof HTMLElement && document.contains(trigger)) {
        trigger.focus();
      }
    }

    function trapFocus(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = [...backdrop.querySelectorAll(focusableSelector)];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    closeButton.addEventListener('click', closeModal);
    backdrop.addEventListener('keydown', trapFocus);
    closeButton.focus();
  }

  function render() {
    cancelAllFeedbackTimers();
    syncDoorState();
    syncGlobalRightControls();
    if (storyReviewCharacter && gameState.scene !== storyReviewCharacter) storyReviewCharacter = null;
    const renderers = {
      frontPage: renderFrontPage,
      market: renderMarket,
      farmer: () => renderBranch('farmer'),
      mum: () => renderBranch('mum'),
      waitress: () => renderBranch('waitress'),
      firstMemory: renderFirstMemory,
      secondMemory: renderSecondMemory,
      hospitalMap: renderHospitalMap,
      thirdMemory: renderThirdMemory,
      hospitalHall: renderHospitalHall,
      hospitalMemories: renderHospitalMemories,
      hospitalPlan: renderHospitalPlan,
      hospitalWrongRoom: renderHospitalWrongRoom,
      nurse: renderNurse,
      nurseRequest: renderNurseRequest,
      patients: renderPatients,
      computerSystem: renderComputerSystem,
      computerMemory: renderComputerMemory,
      memoryNurse: renderMemoryNurse,
      patientRoom: renderPatientRoom,
      patientIntro: renderPatientIntro,
      patientNotesIntro: renderPatientNotesIntro,
      patientNotesExercise: renderPatientNotesExercise,
      patientPrintedQuestion: renderPatientPrintedQuestion,
      patientWithCards: renderPatientWithCards,
      patientGivesGear: renderPatientGivesGear,
      purpleDoorEntry: renderPurpleDoorEntry,
      clockTooLate: () => renderClockDialogue('clockTooLate'),
      clockMissingPart: () => renderClockDialogue('clockMissingPart'),
      clockGearFound: () => renderClockDialogue('clockGearFound'),
      clockMemoriesBack: () => renderClockDialogue('clockMemoriesBack'),
      end: renderEnd
    };
    (renderers[gameState.scene] || renderFrontPage)();
    addHelpButton();
  }

  function resetGame() {
    cancelAllFeedbackTimers();
    if (queueFeedbackTimer !== null) window.clearTimeout(queueFeedbackTimer);
    if (queueReturnAnimationTimer !== null) window.clearTimeout(queueReturnAnimationTimer);
    if (memoryTimer !== null) window.clearTimeout(memoryTimer);
    if (notesFeedbackTimer !== null) window.clearTimeout(notesFeedbackTimer);
    localStorage.removeItem(STORAGE_KEY);
    const musicPosition = Number.isFinite(backgroundMusic.currentTime) ? backgroundMusic.currentTime : 0;
    gameState = newState();
    gameState.audio.actualPlaying = soundEnabled && !backgroundMusic.paused;
    gameState.audio.currentTime = musicPosition;
    marketAnnouncement = '';
    storyReviewCharacter = null;
    selectedQueueTicket = null;
    draggedQueueTicket = null;
    queueFeedback = '';
    queueLiveMessage = '';
    queueFeedbackTimer = null;
    returningQueueTickets = new Set();
    queueReturnAnimationTimer = null;
    memoryOpenCardIds = [];
    memoryLocked = false;
    memoryTimer = null;
    memoryStatus = '';
    notesFeedbackTimer = null;
    notesInvalidIndexes = [];
    clockDialogueLocked = false;
    render();
  }

  window.resetGame = resetGame;
  window.getGameState = () => JSON.parse(JSON.stringify(gameState));
  window.getSoundState = () => ({
    enabled: soundEnabled,
    available: backgroundMusic.dataset.available === 'true',
    playing: !backgroundMusic.paused,
    currentTime: backgroundMusic.currentTime || 0
  });
  window.getGameConfig = () => ({
    conditions: CONDITIONS.map((condition) => ({ ...condition })),
    memoryCards: MEMORY_CARDS.map((card) => ({ ...card })),
    notesAnswers: [...NOTES_ANSWERS],
    wordBank: WORD_BANK.map((token) => ({ ...token }))
  });

  restartButton.addEventListener('click', resetGame);
  creatorButton?.addEventListener('click', openCreatorModal);
  inventoryIndicator?.addEventListener('click', giveGearToClockKeeper);
  initAudio();
  preloadImages([SCENE_ASSETS.front]);
  render();
})();
