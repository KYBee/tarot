const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scriptSource = fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8');
const styleCss = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

function createMockElement() {
  return {
    hidden: false,
    value: '',
    textContent: '',
    innerHTML: '',
    style: {},
    offsetWidth: 360,
    scrollLeft: 0,
    addEventListener() {},
    setAttribute() {},
    removeAttribute() {},
    focus() {},
    scrollTo() {},
    classList: {
      add() {},
      remove() {},
      toggle() {}
    }
  };
}

global.document = {
  getElementById() {
    return createMockElement();
  },
  querySelectorAll() {
    return [createMockElement(), createMockElement(), createMockElement()];
  }
};

global.window = {
  scrollTo() {}
};

const tarot = require('../script.js');

test('parseBirthDate parses YYYY.MM.DD and returns numeric parts', () => {
  assert.equal(typeof tarot.parseBirthDate, 'function');
  assert.deepEqual(tarot.parseBirthDate('1997.10.17'), {
    year: 1997,
    month: 10,
    day: 17
  });
});

test('normalizeBirthDateFields pads single-digit month and day', () => {
  assert.equal(typeof tarot.normalizeBirthDateFields, 'function');
  assert.equal(
    tarot.normalizeBirthDateFields({
      year: '1997',
      month: '1',
      day: '1'
    }),
    '1997.01.01'
  );
});

test('parseBirthDate rejects invalid and future dates', () => {
  assert.throws(() => tarot.parseBirthDate('2026.02.30'));
  assert.throws(() => tarot.parseBirthDate('2999.01.01'));
});

test('reduceToBirthCard follows docs rule and stops at one digit', () => {
  assert.equal(typeof tarot.reduceToBirthCard, 'function');

  const result = tarot.reduceToBirthCard(1997, 10, 17);

  assert.equal(result.birthNumber, 8);
  assert.equal(result.personaNumber, null);
  assert.deepEqual(result.steps, [2024, 8]);
});

test('reduceToBirthCard captures first two-digit persona card', () => {
  const result = tarot.reduceToBirthCard(1993, 12, 31);

  assert.equal(result.birthNumber, 2);
  assert.equal(result.personaNumber, 11);
  assert.deepEqual(result.steps, [2036, 11, 2]);
});

test('buildTarotProfile leaves persona empty when no two-digit card appears', () => {
  const profile = tarot.buildTarotProfile(
    { year: 1997, month: 10, day: 17 },
    new Date('2026-09-01T00:00:00+09:00')
  );

  assert.equal(profile.personaNumber, null);
  assert.equal(profile.personaCard, null);
  assert.equal(profile.hasPersona, false);
  assert.equal('hasDistinctPersona' in profile, false);
  assert.equal('wingNumber' in profile, false);
  assert.equal('wingCard' in profile, false);
});

test('buildTarotProfile keeps a two-digit persona card when one appears', () => {
  const profile = tarot.buildTarotProfile(
    { year: 1993, month: 12, day: 31 },
    new Date('2026-09-01T00:00:00+09:00')
  );

  assert.equal(profile.personaNumber, 11);
  assert.equal(profile.personaCard.canonicalNumber, 11);
  assert.equal(profile.hasPersona, true);
  assert.notEqual(profile.personaCard, profile.birthCard);
});

test('getYearCard reduces to 22 or below for yearly flow', () => {
  assert.equal(typeof tarot.getYearCard, 'function');

  const result = tarot.getYearCard(10, 17, 2026);

  assert.equal(result.number, 10);
  assert.deepEqual(result.steps, [2053, 10]);
});

test('getCardImagePath maps canonical card number to img directory asset', () => {
  assert.equal(typeof tarot.getCardImagePath, 'function');
  assert.equal(tarot.getCardImagePath(0), 'img/00-TheFool.png');
  assert.equal(tarot.getCardImagePath(8), 'img/08-Strength.png');
  assert.equal(tarot.getCardImagePath(21), 'img/21-TheWorld.png');
});

test('every Major Arcana card provides the complete V2 profile content', () => {
  const requiredFields = [
    'tagline',
    'profileDescription',
    'strengthDescription',
    'shadowDescription',
    'relationshipDescription',
    'workStyleDescription',
    'growthPointDescription',
    'symbolismDescription',
    'symbolismInterpretation',
    'yearFlowDescription'
  ];

  for (let number = 0; number <= 21; number += 1) {
    const card = tarot.getCardContent(number);

    assert.ok(Array.isArray(card.keywords), `card ${number} keywords`);
    assert.ok(card.keywords.length >= 4, `card ${number} keyword count`);

    requiredFields.forEach((field) => {
      assert.equal(typeof card[field], 'string', `card ${number} ${field}`);
      assert.ok(card[field].trim().length >= 10, `card ${number} ${field} content`);
    });

    assert.equal(typeof card.roleDescriptions?.birth, 'string', `card ${number} birth`);
    assert.ok(card.roleDescriptions.birth.trim().length >= 10, `card ${number} birth content`);
    assert.equal(typeof card.roleDescriptions?.persona, 'string', `card ${number} persona`);
    assert.ok(card.roleDescriptions.persona.trim().length >= 10, `card ${number} persona content`);
  }
});

test('result markup exposes relationship steps and V2 detail anchors', () => {
  const slideIds = indexHtml.match(/id="item-(?:birth|persona|wing)"/g) || [];
  const steps = indexHtml.match(/class="profile-step(?: active)?"/g) || [];

  assert.deepEqual(slideIds, ['id="item-birth"', 'id="item-persona"']);
  assert.equal(steps.length, 2);
  assert.match(indexHtml, /aria-label="프로필 카드 단계"/);
  assert.match(indexHtml, /id="res-birth-tagline"/);
  assert.match(indexHtml, /id="res-birth-overview"/);
  assert.match(indexHtml, /id="res-persona-tagline"/);
  assert.match(indexHtml, /id="res-profile-relationship"/);
  assert.match(indexHtml, /id="res-relationship-badge"/);
  assert.match(indexHtml, /id="res-relationship-description"/);
  assert.match(indexHtml, /id="profile-details"/);
  assert.equal((indexHtml.match(/<details class="profile-detail"/g) || []).length, 3);
  assert.doesNotMatch(indexHtml, /res-wing|item-wing|날개 카드/);
});

test('rendering source connects relationship, details, and profile steps', () => {
  assert.match(scriptSource, /buildProfileRelationship\(profile\)/);
  assert.match(scriptSource, /getDetailedProfile\(profile\.birthCard\)/);
  assert.match(scriptSource, /res-relationship-description/);
  assert.match(scriptSource, /res-detail-growth/);
  assert.match(scriptSource, /querySelectorAll\('\.profile-step'\)/);
  assert.match(scriptSource, /renderProfileResultVisibility\(currentProfile\)/);
  assert.match(scriptSource, /element\.hidden = hidden/);
  assert.match(scriptSource, /if \(!profile\.hasPersona \|\| !profile\.personaCard\)/);
  assert.match(scriptSource, /updateProfileSteps\(0, currentProfile\.hasPersona\)/);
  assert.match(scriptSource, /const isActive = enabled && stepIndex === index/);
  assert.doesNotMatch(scriptSource, /querySelectorAll\('\.dot'\)/);
});

test('profile relationship styles include responsive and reduced-motion states', () => {
  assert.match(styleCss, /\[hidden\]\s*\{[^}]*display:\s*none\s*!important;/s);
  assert.match(styleCss, /\.profile-relationship/);
  assert.match(styleCss, /\.profile-steps/);
  assert.match(styleCss, /\.profile-detail/);
  assert.match(styleCss, /\.relationship-visible/);
  assert.match(styleCss, /prefers-reduced-motion:\s*reduce/);
});

test('getRoleDescription selects role copy and falls back to the common profile', () => {
  const card = tarot.getCardContent(8);

  assert.equal(tarot.getRoleDescription(card, 'birth'), card.roleDescriptions.birth);
  assert.equal(tarot.getRoleDescription(card, 'persona'), card.roleDescriptions.persona);
  assert.equal(
    tarot.getRoleDescription({ profileDescription: 'fallback' }, 'persona'),
    'fallback'
  );
});

test('buildProfileRelationship returns null when persona is absent', () => {
  const profile = tarot.buildTarotProfile(
    { year: 1997, month: 10, day: 17 },
    new Date('2026-04-12T00:00:00+09:00')
  );

  assert.equal(tarot.buildProfileRelationship(profile), null);
});

test('buildProfileRelationship explains a persona card outward expression', () => {
  const profile = tarot.buildTarotProfile(
    { year: 1993, month: 12, day: 31 },
    new Date('2026-04-12T00:00:00+09:00')
  );

  assert.deepEqual(tarot.buildProfileRelationship(profile), {
    badge: '내 중심이 다른 모습으로 표현돼요',
    birthLabel: '2 여사제',
    personaLabel: '11 정의',
    description: '내면에서는 “말보다 깊은 곳에서 답을 읽는 사람”의 성향이 중심을 이루고, 사람들에게는 “감정보다 기준을 세우고 균형 있게 판단하는 사람”의 모습이 먼저 보일 수 있어요.'
  });
});

test('getProfileResultVisibility hides persona navigation when persona is absent', () => {
  const profile = tarot.buildTarotProfile(
    { year: 1997, month: 10, day: 17 },
    new Date('2026-04-12T00:00:00+09:00')
  );

  assert.deepEqual(tarot.getProfileResultVisibility(profile), {
    showPersona: false,
    showNavigation: false,
    showSwipeHint: false
  });
});

test('getProfileResultVisibility shows persona navigation when persona exists', () => {
  const profile = tarot.buildTarotProfile(
    { year: 1993, month: 12, day: 31 },
    new Date('2026-04-12T00:00:00+09:00')
  );

  assert.deepEqual(tarot.getProfileResultVisibility(profile), {
    showPersona: true,
    showNavigation: true,
    showSwipeHint: true
  });
});

test('renderProfileResultVisibility toggles persona, navigation, and hint together', () => {
  const personaSlide = createMockElement();
  const navigation = createMockElement();
  const swipeHint = createMockElement();
  const originalGetElementById = global.document.getElementById;
  const originalQuerySelector = global.document.querySelector;

  global.document.getElementById = (id) =>
    id === 'item-persona' ? personaSlide : createMockElement();
  global.document.querySelector = (selector) => {
    if (selector === '.profile-steps') return navigation;
    if (selector === '.swipe-hint') return swipeHint;
    return null;
  };

  try {
    const singleCardProfile = tarot.buildTarotProfile(
      { year: 1997, month: 10, day: 17 },
      new Date('2026-04-12T00:00:00+09:00')
    );
    tarot.renderProfileResultVisibility(singleCardProfile);
    assert.equal(personaSlide.hidden, true);
    assert.equal(navigation.hidden, true);
    assert.equal(swipeHint.hidden, true);

    const twoCardProfile = tarot.buildTarotProfile(
      { year: 1993, month: 12, day: 31 },
      new Date('2026-04-12T00:00:00+09:00')
    );
    tarot.renderProfileResultVisibility(twoCardProfile);
    assert.equal(personaSlide.hidden, false);
    assert.equal(navigation.hidden, false);
    assert.equal(swipeHint.hidden, false);
  } finally {
    global.document.getElementById = originalGetElementById;
    global.document.querySelector = originalQuerySelector;
  }
});

test('getDetailedProfile selects the birth card V2 details', () => {
  const card = tarot.getCardContent(8);

  assert.deepEqual(tarot.getDetailedProfile(card), {
    strength: card.strengthDescription,
    shadow: card.shadowDescription,
    relationship: card.relationshipDescription,
    workStyle: card.workStyleDescription,
    growthPoint: card.growthPointDescription
  });
});

test('getDetailedProfile falls back to the common profile for missing fields', () => {
  assert.deepEqual(tarot.getDetailedProfile({ profileDescription: 'fallback' }), {
    strength: 'fallback',
    shadow: 'fallback',
    relationship: 'fallback',
    workStyle: 'fallback',
    growthPoint: 'fallback'
  });
});

test('resetProfileDetails closes every open profile detail', () => {
  const originalQuerySelectorAll = global.document.querySelectorAll;
  const details = [{ open: true }, { open: true }, { open: false }];
  global.document.querySelectorAll = (selector) =>
    selector === '.profile-detail' ? details : originalQuerySelectorAll(selector);

  try {
    tarot.resetProfileDetails();
    assert.deepEqual(details.map((detail) => detail.open), [false, false, false]);
  } finally {
    global.document.querySelectorAll = originalQuerySelectorAll;
  }
});

test('getShareText includes the configured production URL', () => {
  assert.equal(typeof tarot.getShareText, 'function');

  const profile = tarot.buildTarotProfile(
    {
      year: 1997,
      month: 10,
      day: 17
    },
    new Date('2026-04-12T00:00:00+09:00')
  );

  const shareText = tarot.getShareText(profile);

  assert.match(shareText, /https:\/\/tarot-zeta-two\.vercel\.app\/?/);
});

test('getShareText omits persona when the profile has no persona card', () => {
  const profile = tarot.buildTarotProfile(
    { year: 1997, month: 10, day: 17 },
    new Date('2026-09-01T00:00:00+09:00')
  );
  const shareText = tarot.getShareText(profile);

  assert.match(shareText, /탄생카드: 8 힘/);
  assert.doesNotMatch(shareText, /페르소나카드:/);
});

test('getShareText includes persona when the profile has a persona card', () => {
  const profile = tarot.buildTarotProfile(
    { year: 1993, month: 12, day: 31 },
    new Date('2026-09-01T00:00:00+09:00')
  );
  const shareText = tarot.getShareText(profile);

  assert.match(shareText, /탄생카드: 2 여사제/);
  assert.match(shareText, /페르소나카드: 11 정의/);
});

test('optional persona implementation has no integrated-state remnants', () => {
  const contentSource = fs.readFileSync(
    path.join(__dirname, '..', 'data', 'card-content.js'),
    'utf8'
  );

  assert.doesNotMatch(scriptSource, /hasDistinctPersona|personaIntegrated|is-integrated/);
  assert.doesNotMatch(contentSource, /personaIntegrated|탄생·페르소나 통합형/);
  assert.doesNotMatch(styleCss, /\.is-integrated/);
});

test('buildKakaoSharePayload creates a Kakao share payload with runtime URL', () => {
  assert.equal(typeof tarot.buildKakaoSharePayload, 'function');

  const profile = tarot.buildTarotProfile(
    {
      year: 1997,
      month: 10,
      day: 17
    },
    new Date('2026-04-12T00:00:00+09:00')
  );

  const payload = tarot.buildKakaoSharePayload(profile);

  assert.equal(payload.objectType, 'text');
  assert.equal(payload.link.mobileWebUrl, 'https://tarot-zeta-two.vercel.app/');
  assert.equal(payload.link.webUrl, 'https://tarot-zeta-two.vercel.app/');
  assert.match(payload.text, /탄생카드: 8 힘/);
});

async function withMockNavigator(mockNavigator, run) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', {
    value: mockNavigator,
    configurable: true,
    writable: true
  });

  try {
    await run();
  } finally {
    if (original) {
      Object.defineProperty(globalThis, 'navigator', original);
    } else {
      delete globalThis.navigator;
    }
  }
}

function createShareTestProfile() {
  return tarot.buildTarotProfile(
    { year: 1997, month: 10, day: 17 },
    new Date('2026-09-01T00:00:00+09:00')
  );
}

test('shareProfile does not copy text when the user cancels the share sheet', async () => {
  let copiedText = null;

  await withMockNavigator(
    {
      share: async () => {
        const error = new Error('Share canceled');
        error.name = 'AbortError';
        throw error;
      },
      clipboard: {
        writeText: async (text) => {
          copiedText = text;
        }
      }
    },
    async () => {
      const result = await tarot.shareProfile(createShareTestProfile());
      assert.equal(result, 'cancelled');
    }
  );

  assert.equal(copiedText, null);
});

test('shareProfile falls back to clipboard when the share sheet fails', async () => {
  let copiedText = null;

  await withMockNavigator(
    {
      share: async () => {
        throw new Error('Share unavailable');
      },
      clipboard: {
        writeText: async (text) => {
          copiedText = text;
        }
      }
    },
    async () => {
      const result = await tarot.shareProfile(createShareTestProfile());
      assert.equal(result, 'copied');
    }
  );

  assert.match(copiedText, /탄생카드: 8 힘/);
});

test('buildDeck returns 78 unique cards with existing images and daily fortune fields', () => {
  assert.equal(typeof tarot.buildDeck, 'function');

  const deck = tarot.buildDeck();
  assert.equal(deck.length, 78);

  const ids = new Set();
  let majorCount = 0;
  let minorCount = 0;

  for (const card of deck) {
    assert.ok(card.id, 'card must have an id');
    assert.equal(ids.has(card.id), false, `duplicate id: ${card.id}`);
    ids.add(card.id);

    if (card.arcana === 'major') {
      majorCount += 1;
    } else if (card.arcana === 'minor') {
      minorCount += 1;
    }

    assert.ok(card.name, `missing name for ${card.id}`);
    assert.ok(card.englishName, `missing englishName for ${card.id}`);
    assert.ok(Array.isArray(card.keywords) && card.keywords.length >= 3, `invalid keywords for ${card.id}`);
    assert.ok(card.symbolismDescription, `missing symbolismDescription for ${card.id}`);
    assert.ok(card.dailyMessage, `missing dailyMessage for ${card.id}`);
    assert.ok(card.dailyAdvice, `missing dailyAdvice for ${card.id}`);
    assert.ok(card.imagePath, `missing imagePath for ${card.id}`);
    assert.equal(
      fs.existsSync(path.join(__dirname, '..', card.imagePath)),
      true,
      `image file does not exist for ${card.id}: ${card.imagePath}`
    );
  }

  assert.equal(majorCount, 22);
  assert.equal(minorCount, 56);
});

test('getDailyCardContent resolves major and minor cards by id', () => {
  assert.equal(typeof tarot.getDailyCardContent, 'function');

  const fool = tarot.getDailyCardContent('major-00');
  assert.equal(fool.name, '바보');
  assert.equal(fool.displayNumber, '0/22');

  const cupsKing = tarot.getDailyCardContent('cups-14');
  assert.equal(cupsKing.name, '컵 왕');
  assert.equal(cupsKing.suit, 'cups');
  assert.equal(cupsKing.rank, 14);

  assert.equal(tarot.getDailyCardContent('unknown-99'), null);
});

test('shuffleDeck deterministically shuffles 78 cards without mutation or loss', () => {
  assert.equal(typeof tarot.shuffleDeck, 'function');

  const deck = tarot.buildDeck();
  const originalIds = deck.map((card) => card.id);

  function createSeededRng(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 0x100000000;
    };
  }

  const shuffledA = tarot.shuffleDeck(deck, createSeededRng(42));
  const shuffledB = tarot.shuffleDeck(deck, createSeededRng(42));

  assert.deepEqual(
    deck.map((card) => card.id),
    originalIds,
    'shuffleDeck should not mutate original deck'
  );
  assert.equal(shuffledA.length, 78);
  assert.deepEqual(
    shuffledA.map((card) => card.id),
    shuffledB.map((card) => card.id),
    'same seed should produce identical order'
  );
  assert.notDeepEqual(
    shuffledA.map((card) => card.id),
    originalIds,
    'shuffled order should differ from canonical order'
  );
  assert.deepEqual(
    [...shuffledA.map((card) => card.id)].sort(),
    [...originalIds].sort(),
    'shuffled deck should contain the exact same 78 cards'
  );
});

test('reopening daily fortune clears the result and ignores a pending reveal', () => {
  const originalDocument = global.document;
  const originalWindow = global.window;
  const elements = new Map();
  const timers = [];
  const getElement = (id) => {
    if (!elements.has(id)) {
      elements.set(id, createMockElement());
    }
    return elements.get(id);
  };
  global.document = { ...originalDocument, getElementById: getElement };
  global.window = {
    ...originalWindow,
    setTimeout(callback) { timers.push(callback); }
  };

  try {
    const assertFreshSpread = () => {
      assert.equal(getElement('daily-spread-stage').hidden, false);
      for (const id of ['daily-result-panel', 'daily-draw-confirm', 'daily-redraw', 'share-daily']) {
        assert.equal(getElement(id).hidden, true, id);
      }
    };

    tarot.openDailyScreen();
    assertFreshSpread();
    tarot.handleDailyPick('pentacles-04');
    timers.shift()();
    for (const id of ['daily-headline-box', 'daily-details', 'share-daily']) {
      assert.equal(getElement(id).hidden, true, id);
    }
    timers.shift()();
    assert.equal(getElement('res-daily-name').textContent, '펜타클 4');
    assert.equal(getElement('daily-redraw').hidden, false);

    tarot.openDailyScreen();
    assertFreshSpread();
    tarot.handleDailyPick('major-00');
    tarot.openDailyScreen();
    timers.shift()();
    assertFreshSpread();
    assert.equal(timers.length, 0);
  } finally {
    global.document = originalDocument;
    global.window = originalWindow;
  }
});

test('getDailyShareText and buildDailyKakaoSharePayload include daily card details', () => {
  assert.equal(typeof tarot.getDailyShareText, 'function');
  assert.equal(typeof tarot.buildDailyKakaoSharePayload, 'function');

  const card = tarot.getDailyCardContent('wands-01');
  const text = tarot.getDailyShareText(card);

  assert.match(text, /오늘의 타로 운세/);
  assert.match(text, /오늘의 카드: 완드 에이스/);
  assert.match(text, /한 줄 조언:/);
  assert.match(text, /https:\/\/tarot-zeta-two\.vercel\.app\/?/);

  const payload = tarot.buildDailyKakaoSharePayload(card);
  assert.equal(payload.objectType, 'text');
  assert.equal(payload.link.mobileWebUrl, 'https://tarot-zeta-two.vercel.app/');
  assert.match(payload.text, /오늘의 카드: 완드 에이스/);
});

test('index.html focuses landing on daily tarot CTA, hides birth input form, and orders daily reading message before symbolism', () => {
  const latestHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

  assert.match(latestHtml, /id="mode-daily"[^>]*class="[^"]*btn-primary[^"]*"/);
  assert.match(latestHtml, /id="mode-daily"[^>]*>오늘의 운세 보기<\/button>/);
  assert.doesNotMatch(latestHtml, /class="mode-selector"/);
  assert.doesNotMatch(latestHtml, /id="mode-birth"/);
  assert.match(latestHtml, /id="birth-input-card"[^>]*\bhidden\b/);
  assert.match(latestHtml, /id="birth-year"/);
  assert.match(latestHtml, /id="cta-start"/);
  assert.match(latestHtml, /class="[^"]*landing-card-emblem[^"]*"/);

  assert.match(latestHtml, /id="daily"/);
  assert.match(latestHtml, /id="daily-spread"/);
  assert.match(latestHtml, /id="daily-result-panel"/);
  assert.match(latestHtml, /id="res-daily-art"/);
  assert.match(latestHtml, /id="res-daily-name"/);
  assert.match(latestHtml, /id="res-daily-meaning"/);
  assert.match(latestHtml, /id="res-daily-symbolism"/);
  assert.match(latestHtml, /id="res-daily-message"/);
  assert.match(latestHtml, /id="res-daily-advice"/);
  assert.ok(
    latestHtml.indexOf('id="res-daily-advice"') < latestHtml.indexOf('id="res-daily-art"'),
    'one-line flow should appear before the card artwork'
  );
  assert.ok(
    latestHtml.indexOf('id="res-daily-art"') < latestHtml.indexOf('id="daily-details"'),
    'card artwork should appear before collapsed details'
  );
  assert.ok(
    latestHtml.indexOf('id="daily-details"') < latestHtml.indexOf('id="res-daily-message"'),
    'daily message should live inside collapsed details'
  );
  assert.ok(
    latestHtml.indexOf('id="res-daily-message"') < latestHtml.indexOf('id="res-daily-meaning"'),
    'daily message should appear before basic meaning'
  );
  assert.ok(
    latestHtml.indexOf('id="res-daily-meaning"') < latestHtml.indexOf('id="res-daily-symbolism"'),
    'basic meaning should appear before symbolism'
  );
  assert.match(latestHtml, /id="share-daily"/);
  assert.match(latestHtml, /id="daily-redraw"[^>]*>다시 뽑기<\/button>/);
  assert.match(latestHtml, /id="daily-restart"/);
  assert.match(latestHtml, /<script src="data\/minor-arcana-content\.js"><\/script>/);
  assert.match(latestHtml, /<script src="data\/topic-readings\.js"><\/script>/);
});

test('openDailyScreen focuses daily-guide for immediate keyboard and screen-reader guidance', () => {
  const originalDocument = global.document;
  const elements = new Map();
  let focusedOptions = null;
  const getElement = (id) => {
    if (!elements.has(id)) {
      const el = createMockElement();
      if (id === 'daily-guide') {
        el.focus = (opts) => {
          focusedOptions = opts || {};
        };
      }
      elements.set(id, el);
    }
    return elements.get(id);
  };
  global.document = { ...originalDocument, getElementById: getElement };

  try {
    tarot.openDailyScreen();
    assert.deepEqual(focusedOptions, { preventScroll: true });
  } finally {
    global.document = originalDocument;
  }
});

test('shareDailyCard does not copy text when the user cancels the share sheet', async () => {
  assert.equal(typeof tarot.shareDailyCard, 'function');

  let copiedText = null;
  const card = tarot.getDailyCardContent('cups-14');

  await withMockNavigator(
    {
      share: async () => {
        const error = new Error('Share canceled');
        error.name = 'AbortError';
        throw error;
      },
      clipboard: {
        writeText: async (text) => {
          copiedText = text;
        }
      }
    },
    async () => {
      const result = await tarot.shareDailyCard(card);
      assert.equal(result, 'cancelled');
    }
  );

  assert.equal(copiedText, null);
});

test('shareDailyCard falls back to clipboard when the share sheet fails', async () => {
  let copiedText = null;
  const card = tarot.getDailyCardContent('swords-01');

  await withMockNavigator(
    {
      share: async () => {
        throw new Error('Share unavailable');
      },
      clipboard: {
        writeText: async (text) => {
          copiedText = text;
        }
      }
    },
    async () => {
      const result = await tarot.shareDailyCard(card);
      assert.equal(result, 'copied');
    }
  );

  assert.match(copiedText, /오늘의 카드: 소드 에이스/);
});

test('a pending daily clipboard copy does not show feedback on the next draw', async (t) => {
  const feedback = createMockElement();
  const getElement = global.document.getElementById;
  t.mock.method(global.document, 'getElementById', (id) => {
    return id === 'daily-share-feedback' ? feedback : getElement(id);
  });

  let finishCopy;
  const pendingCopy = new Promise((resolve) => { finishCopy = resolve; });
  await withMockNavigator({ clipboard: { writeText: () => pendingCopy } }, async () => {
    const sharing = tarot.shareDailyCard(tarot.getDailyCardContent('swords-01'));
    tarot.openDailyScreen();
    finishCopy();
    assert.equal(await sharing, 'copied');
    assert.equal(feedback.textContent, '');
  });
});

test('daily spread supports two-step card levitation, reshuffle, and 3D stage flip markup', () => {
  const latestHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const latestCss = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

  assert.match(latestHtml, /id="daily-selection-status"/);
  assert.doesNotMatch(latestHtml, /78장의 카드가 펼쳐져 있습니다/);
  assert.match(latestHtml, /id="daily-draw-confirm"/);
  assert.match(latestHtml, /id="daily-reshuffle"/);
  assert.match(latestHtml, /id="daily-stage-card-inner"/);
  assert.match(latestCss, /\.spread-card-inner\s*\{[^}]*display:\s*block/s);
  assert.match(latestCss, /\.spread-card\.is-selected/);
  assert.match(latestCss, /\.daily-stage-card\.is-flipped\s+\.daily-stage-card-inner/);

  tarot.resetView();
  const selection = tarot.selectDailySpreadCard('wands-01', 12);
  assert.deepEqual(selection, {
    cardId: 'wands-01',
    index: 12
  });
});

test('service title is updated to 오늘과 너의 타로 and Kakao AdFit slot is configured', () => {
  const latestHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

  assert.match(latestHtml, /<h1 class="glow-text">오늘과 너의 타로<\/h1>/);
  assert.match(latestHtml, /id="adfit-container"/);
  assert.match(latestHtml, /class="kakao_ad_area"/);

  const profile = tarot.buildTarotProfile(
    { year: 1997, month: 10, day: 17 },
    new Date('2026-09-01T00:00:00+09:00')
  );
  assert.match(tarot.getShareText(profile), /오늘과 너의 타로 \| 나의 타로 프로필/);

  const dailyCard = tarot.getDailyCardContent('wands-01');
  assert.match(tarot.getDailyShareText(dailyCard), /오늘과 너의 타로 \| 오늘의 타로 운세/);

  const prevConfig = globalThis.APP_CONFIG;
  try {
    globalThis.APP_CONFIG = {
      kakaoAdfitUnit: 'DAN-UNIT999',
      kakaoAdfitWidth: '320',
      kakaoAdfitHeight: '100'
    };
    assert.deepEqual(tarot.getKakaoAdfitConfig(), {
      enabled: true,
      unit: 'DAN-UNIT999',
      width: '320',
      height: '100'
    });
  } finally {
    globalThis.APP_CONFIG = prevConfig;
  }
});

test('Coupang Partners dynamic banner and config validate URLs and disclosure', () => {
  const latestHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

  assert.match(latestHtml, /id="coupang-container"/);
  assert.match(latestHtml, /id="coupang-banner-frame"/);
  assert.match(latestHtml, /ads-partners\.coupang\.com\/g\.js/);
  assert.match(latestHtml, /"id":1060641/);
  assert.match(latestHtml, /"trackingCode":"AF4503430"/);
  assert.doesNotMatch(latestHtml, /행운 아이템 보러가기/);
  assert.match(latestHtml, /쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다/);

  const prevConfig = globalThis.APP_CONFIG;
  try {
    delete globalThis.APP_CONFIG;
    assert.equal(tarot.getCoupangPartnersConfig().link, 'https://link.coupang.com/a/i3LZplPsqq');

    globalThis.APP_CONFIG = {
      coupangPartnersLink: 'https://link.coupang.com/a/TAROT777',
      coupangPartnersTitle: '라이더 웨이트 타로 카드 78장 세트'
    };

    const config = tarot.getCoupangPartnersConfig();
    assert.equal(config.enabled, true);
    assert.equal(config.link, 'https://link.coupang.com/a/TAROT777');
    assert.equal(config.title, '라이더 웨이트 타로 카드 78장 세트');
  } finally {
    globalThis.APP_CONFIG = prevConfig;
  }
});

test('full-size cards display uncropped artwork and place both labels in a caption', () => {
  const cardArt = styleCss.match(/^\.card-art\s*\{([^}]*)\}/m)?.[1] || '';
  assert.match(cardArt, /object-fit:\s*contain/);
  assert.doesNotMatch(cardArt, /border-radius:\s*[1-9]/);

  for (const prefix of ['res-birth', 'res-persona', 'res-daily']) {
    const resultCard = indexHtml.slice(indexHtml.indexOf('id="' + prefix + '-art"'));
    const caption = resultCard.match(/^[^>]*>\s*<div class="card-caption">([\s\S]*?)<\/div>/)?.[1] || '';
    assert.ok(caption.includes('id="' + prefix + '-num"'), prefix + ' number');
    assert.ok(caption.includes('id="' + prefix + '-name"'), prefix + ' name');
  }
});

test('updated card symbolism matches the content guides', () => {
  const profileDoc = fs.readFileSync(path.join(__dirname, '..', 'docs', 'content-cards.md'), 'utf8');
  const dailyDoc = fs.readFileSync(path.join(__dirname, '..', 'docs', 'content-daily-cards.md'), 'utf8');

  for (const card of tarot.buildDeck()) {
    if (card.arcana === 'major') {
      assert.ok(profileDoc.includes('**그림 속 상징:** ' + card.symbolismDescription), card.id);
      assert.ok(profileDoc.includes('**왜 이렇게 읽을까요?:** ' + card.symbolismInterpretation), card.id);
    } else {
      assert.ok(dailyDoc.includes('- 그림 속 상징: ' + card.symbolismDescription), card.id);
    }
  }
});

test('daily results display the pictured details and their interpretation for major and minor cards', () => {
  const elements = new Map();
  const originalGetElementById = global.document.getElementById;
  global.document.getElementById = (id) => {
    if (!elements.has(id)) {
      elements.set(id, createMockElement());
    }
    return elements.get(id);
  };

  try {
    const major = tarot.getDailyCardContent('major-08');
    tarot.renderDailyCardSection(major);
    assert.equal(
      elements.get('res-daily-symbolism').textContent,
      major.symbolismDescription + ' ' + tarot.getCardContent(8).symbolismInterpretation
    );

    const minor = tarot.getDailyCardContent('pentacles-04');
    tarot.renderDailyCardSection(minor);
    const interpretation = elements.get('res-daily-symbolism').textContent;
    assert.equal(interpretation, minor.symbolismDescription);
    assert.match(interpretation, /(?:금화|펜타클)\s*(?:네\s*개|4개)|네\s*개의\s*(?:금화|펜타클)/);
    assert.match(interpretation, /머리\s*위|왕관\s*위/);
    assert.match(interpretation, /발밑|발아래|발\s*아래/);
  } finally {
    global.document.getElementById = originalGetElementById;
  }
});

test('landing provides 4 topic radios and conditional 3 horizon radios for non-daily topics', () => {
  const latestHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const topicValues = [...latestHtml.matchAll(/name="reading-topic"\s+value="([^"]+)"/g)].map((m) => m[1]);
  const horizonValues = [...latestHtml.matchAll(/name="reading-horizon"\s+value="([^"]+)"/g)].map((m) => m[1]);

  assert.deepEqual(topicValues, ['daily', 'love', 'money', 'situation']);
  assert.deepEqual(horizonValues, ['now', '3m', '6m']);
  assert.match(latestHtml, /id="horizon-selector"[^>]*\bhidden\b/);
  assert.match(latestHtml, /<details class="daily-details" id="daily-details">/);

  const elements = new Map();
  const originalGetElementById = global.document.getElementById;
  global.document.getElementById = (id) => {
    if (!elements.has(id)) {
      elements.set(id, createMockElement());
    }
    return elements.get(id);
  };

  try {
    tarot.setReadingSelection('love', '3m');
    assert.equal(elements.get('horizon-selector').hidden, false);
    assert.equal(elements.get('mode-daily').textContent, '연애운 카드 뽑기');

    tarot.setReadingSelection('daily', 'now');
    assert.equal(elements.get('horizon-selector').hidden, true);
    assert.equal(elements.get('mode-daily').textContent, '오늘의 운세 보기');
  } finally {
    global.document.getElementById = originalGetElementById;
  }
});

test('non-daily topic readings use TOPIC_READINGS with graceful fallback, period-specific question, and homepage share URL', () => {
  const prevTopicReadings = globalThis.TOPIC_READINGS;
  const elements = new Map();
  const originalGetElementById = global.document.getElementById;
  global.document.getElementById = (id) => {
    if (!elements.has(id)) {
      elements.set(id, createMockElement());
    }
    return elements.get(id);
  };

  try {
    const card = tarot.getDailyCardContent('major-00');

    // Graceful fallback when TOPIC_READINGS has no entry for the card
    globalThis.TOPIC_READINGS = {};
    assert.equal(tarot.getReadingOneLine(card, 'love'), card.dailyAdvice);

    // Contracted TOPIC_READINGS data
    globalThis.TOPIC_READINGS = {
      'major-00': {
        love: '가벼운 호기심이 새로운 대화의 물꼬를 틉니다.',
        money: '익숙한 지출 습관을 한 번 더 점검해볼 때입니다.',
        situation: '완벽한 준비보다 작은 첫걸음이 흐름을 바꿉니다.'
      }
    };

    assert.equal(
      tarot.getReadingOneLine(card, 'love'),
      '가벼운 호기심이 새로운 대화의 물꼬를 틉니다.'
    );

    // Render non-daily result: collapsed details, no daily message, period question shown
    global.document.getElementById('daily-details').open = true;
    tarot.renderDailyCardSection(card, { topic: 'love', horizon: '3m' });
    assert.equal(elements.get('res-daily-topic-badge').textContent, '연애운 · 3개월');
    assert.equal(elements.get('res-daily-advice').textContent, '가벼운 호기심이 새로운 대화의 물꼬를 틉니다.');
    assert.equal(elements.get('daily-details').open, false);
    assert.equal(elements.get('daily-message-block').hidden, true);
    assert.equal(elements.get('daily-question-block').hidden, false);
    assert.equal(elements.get('res-daily-message').textContent, '');
    assert.match(elements.get('res-daily-question').textContent, /3개월/);

    // Period-specific questions differ across now / 3m / 6m
    const qNow = tarot.getTopicCheckQuestion('money', 'now');
    const q3m = tarot.getTopicCheckQuestion('money', '3m');
    const q6m = tarot.getTopicCheckQuestion('money', '6m');
    assert.notEqual(qNow, q3m);
    assert.notEqual(q3m, q6m);
    assert.equal(tarot.getTopicCheckQuestion('daily', 'now'), '');

    // Share text includes topic/horizon, one-line flow, and always homepage URL
    const shareText = tarot.getDailyShareText(card, { topic: 'love', horizon: '6m' });
    assert.match(shareText, /오늘과 너의 타로 \| 연애운 · 6개월/);
    assert.match(shareText, /한 줄 흐름: 가벼운 호기심이 새로운 대화의 물꼬를 틉니다\./);
    assert.match(shareText, /https:\/\/tarot-zeta-two\.vercel\.app\/?/);

    const payload = tarot.buildDailyKakaoSharePayload(card, { topic: 'love', horizon: '6m' });
    assert.equal(payload.link.webUrl, 'https://tarot-zeta-two.vercel.app/');
    assert.equal(payload.link.mobileWebUrl, 'https://tarot-zeta-two.vercel.app/');
    assert.equal(payload.buttonTitle, '오늘과 너의 타로 보기');
  } finally {
    if (prevTopicReadings === undefined) {
      delete globalThis.TOPIC_READINGS;
    } else {
      globalThis.TOPIC_READINGS = prevTopicReadings;
    }
    global.document.getElementById = originalGetElementById;
    tarot.setReadingSelection('daily', 'now');
  }
});

test('every card includes a separate one-line reading for each topic', () => {
  const readings = require('../data/topic-readings.js');
  const cardIds = tarot.buildDeck().map((card) => card.id);
  assert.deepEqual(Object.keys(readings).sort(), cardIds.sort());
  for (const id of cardIds) {
    const { love, money, situation } = readings[id];
    for (const line of [love, money, situation]) {
      assert.ok(typeof line === 'string' && line.trim().length > 0, id);
    }
    assert.equal(new Set([love, money, situation]).size, 3, id);
  }
});

test('landing shows topic descriptions and topic-horizon-CTA order', () => {
  const latestHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

  for (const desc of ['하루 흐름', '마음과 관계', '소비와 일', '고민과 선택']) {
    assert.ok(latestHtml.includes(desc), `missing topic description: ${desc}`);
  }

  assert.ok(
    latestHtml.indexOf('id="topic-selector"') < latestHtml.indexOf('id="horizon-selector"'),
    'topic selector should appear before horizon selector'
  );
  assert.ok(
    latestHtml.indexOf('id="horizon-selector"') < latestHtml.indexOf('id="mode-daily"'),
    'horizon selector should appear before CTA button'
  );

});

test('collapsed details show the card interpretation above the question or daily message', () => {
  const latestHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

  assert.match(latestHtml, /id="daily-details-summary">해석과 카드 상징 보기<\/summary>/);
  assert.match(latestHtml, /<script src="data\/topic-details\.js"><\/script>/);
  assert.match(latestHtml, /id="daily-topic-detail-block"[^>]*\bhidden\b/);
  assert.match(latestHtml, /id="res-daily-topic-detail"/);
  assert.ok(
    latestHtml.indexOf('id="res-daily-topic-detail"') < latestHtml.indexOf('id="res-daily-question"'),
    'topic detail should appear before period question'
  );

  const prevTopicDetails = globalThis.TOPIC_READING_DETAILS;
  const elements = new Map();
  const originalGetElementById = global.document.getElementById;
  global.document.getElementById = (id) => {
    if (!elements.has(id)) {
      elements.set(id, createMockElement());
    }
    return elements.get(id);
  };

  try {
    const card = tarot.getDailyCardContent('major-00');

    // Missing details -> hide topic detail block
    globalThis.TOPIC_READING_DETAILS = {};
    assert.equal(tarot.getTopicReadingDetail(card, 'love'), '');
    tarot.renderDailyCardSection(card, { topic: 'love', horizon: 'now' });
    assert.equal(elements.get('daily-topic-detail-block').hidden, true);
    assert.equal(elements.get('daily-topic-detail-divider').hidden, true);
    assert.equal(elements.get('res-daily-topic-detail').textContent, '');
    assert.equal(elements.get('daily-question-block').hidden, false);

    // Provided details -> show topic detail block for non-daily topic
    globalThis.TOPIC_READING_DETAILS = {
      'major-00': {
        love: '설렘과 열린 태도가 관계에 새 공기를 불어넣는 시기입니다.',
        money: '익숙한 방식에서 벗어나 새로운 선택지를 가볍게 탐색해보세요.',
        situation: '완벽한 답을 기다리기보다 작은 시도를 먼저 열어두는 흐름입니다.'
      }
    };
    assert.equal(
      tarot.getTopicReadingDetail(card, 'love'),
      '설렘과 열린 태도가 관계에 새 공기를 불어넣는 시기입니다.'
    );
    tarot.renderDailyCardSection(card, { topic: 'love', horizon: '3m' });
    assert.equal(elements.get('daily-topic-detail-block').hidden, false);
    assert.equal(elements.get('daily-topic-detail-divider').hidden, false);
    assert.equal(
      elements.get('res-daily-topic-detail').textContent,
      '설렘과 열린 태도가 관계에 새 공기를 불어넣는 시기입니다.'
    );
    assert.equal(elements.get('daily-message-block').hidden, true);
    assert.equal(elements.get('daily-question-block').hidden, false);

    // Daily topic uses the general card detail and keeps the existing daily message
    assert.equal(tarot.getTopicReadingDetail(card, 'daily'), globalThis.TOPIC_READING_DETAILS['major-00'].situation);
    tarot.renderDailyCardSection(card, { topic: 'daily', horizon: 'now' });
    assert.equal(elements.get('daily-topic-detail-block').hidden, false);
    assert.equal(elements.get('daily-topic-detail-divider').hidden, false);
    assert.equal(elements.get('daily-message-block').hidden, false);
    assert.equal(elements.get('res-daily-message').textContent, card.dailyMessage);
  } finally {
    if (prevTopicDetails === undefined) {
      delete globalThis.TOPIC_READING_DETAILS;
    } else {
      globalThis.TOPIC_READING_DETAILS = prevTopicDetails;
    }
    global.document.getElementById = originalGetElementById;
  }
});

test('every card has a distinct detailed interpretation for each topic', () => {
  const details = require('../data/topic-details.js');
  const summaries = require('../data/topic-readings.js');
  assert.deepEqual(Object.keys(details).sort(), tarot.buildDeck().map((card) => card.id).sort());
  for (const [id, topics] of Object.entries(details)) {
    assert.deepEqual(Object.keys(topics).sort(), ['love', 'money', 'situation']);
    assert.equal(new Set(Object.values(topics)).size, 3, id);
    for (const [topic, detail] of Object.entries(topics)) {
      assert.ok(typeof detail === 'string' && detail.trim(), id + ' ' + topic);
      assert.notEqual(detail, summaries[id][topic], id + ' ' + topic);
    }
  }
});
