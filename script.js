const contentSource = (() => {
  if (typeof globalThis !== 'undefined' && globalThis.TAROT_CARD_CONTENT) {
    return globalThis;
  }

  try {
    return require('./data/card-content.js');
  } catch (error) {
    return {};
  }
})();

const minorContentSource = (() => {
  if (typeof globalThis !== 'undefined' && globalThis.MINOR_ARCANA_CONTENT) {
    return globalThis;
  }

  try {
    return require('./data/minor-arcana-content.js');
  } catch (error) {
    return {};
  }
})();

const TAROT_CARD_CONTENT = contentSource.TAROT_CARD_CONTENT || {};
const MINOR_ARCANA_CONTENT = minorContentSource.MINOR_ARCANA_CONTENT || {};
const APP_COPY = contentSource.APP_COPY || {};
const SERVICE_TITLE = '오늘과 너의 타로';
const DEFAULT_SHARE_BASE_URL = 'https://tarot-zeta-two.vercel.app/';
const DEFAULT_COUPANG_PARTNERS_LINK = 'https://link.coupang.com/a/i3LZplPsqq';
const KAKAO_SDK_MESSAGE = '카카오 공유를 열었어요.';
const KAKAO_ADFIT_SCRIPT_SRC = 'https://t1.daumcdn.net/kas/static/ba.min.js';

const DAILY_TOPICS = {
  daily: {
    id: 'daily',
    label: '오늘의 운세',
    shareTitle: '오늘의 타로 운세',
    ctaLabel: '오늘의 운세 보기',
    hasHorizon: false
  },
  love: {
    id: 'love',
    label: '연애운',
    shareTitle: '연애운 타로',
    ctaLabel: '연애운 카드 뽑기',
    hasHorizon: true
  },
  money: {
    id: 'money',
    label: '재물운',
    shareTitle: '재물운 타로',
    ctaLabel: '재물운 카드 뽑기',
    hasHorizon: true
  },
  situation: {
    id: 'situation',
    label: '현재 상황',
    shareTitle: '현재 상황 타로',
    ctaLabel: '현재 상황 카드 뽑기',
    hasHorizon: true
  }
};

const READING_HORIZONS = {
  now: { id: 'now', label: '지금', questionHeading: '지금 점검해볼 질문' },
  '3m': { id: '3m', label: '3개월', questionHeading: '3개월 흐름을 위한 점검 질문' },
  '6m': { id: '6m', label: '6개월', questionHeading: '6개월 흐름을 위한 점검 질문' }
};

const TOPIC_CHECK_QUESTIONS = {
  love: {
    now: '지금 이 관계나 마음에서 내가 가장 먼저 솔직하게 확인하고 싶은 감정은 무엇인가요?',
    '3m': '앞으로 3개월 동안 관계의 온도를 지키기 위해 내가 조금씩 바꿔보고 싶은 태도는 무엇인가요?',
    '6m': '6개월 뒤에도 이 인연과 마음이 편안하려면 지금 어떤 기준과 경계를 세워두면 좋을까요?'
  },
  money: {
    now: '지금 내 소비와 수입의 흐름에서 가장 먼저 정리하거나 점검해야 할 지점은 어디인가요?',
    '3m': '앞으로 3개월 동안 생활의 안정감을 높이기 위해 줄이거나 재배치해볼 수 있는 지출 습관은 무엇인가요?',
    '6m': '6개월 뒤의 여유를 위해 지금부터 꾸준히 쌓아두고 싶은 일의 기반이나 생활 리듬은 무엇인가요?'
  },
  situation: {
    now: '지금 눈앞에 놓인 일들 중 내가 당장 힘을 집중해야 할 가장 중요한 한 가지는 무엇인가요?',
    '3m': '앞으로 3개월 동안 이 상황을 원하는 방향으로 옮기기 위해 시도해볼 작은 변화는 무엇인가요?',
    '6m': '6개월 뒤 이 시기를 돌아봤을 때 잘 선택했다고 느끼려면 지금 어떤 기준으로 우선순위를 정할까요?'
  }
};

function getTopicReadingsData() {
  if (typeof globalThis !== 'undefined' && globalThis.TOPIC_READINGS && typeof globalThis.TOPIC_READINGS === 'object') {
    return globalThis.TOPIC_READINGS;
  }

  try {
    const loaded = require('./data/topic-readings.js');
    if (loaded && typeof loaded === 'object') {
      return loaded.TOPIC_READINGS || loaded;
    }
  } catch (error) {
    return {};
  }

  return {};
}

function getTopicDetailsData() {
  if (
    typeof globalThis !== 'undefined' &&
    globalThis.TOPIC_READING_DETAILS &&
    typeof globalThis.TOPIC_READING_DETAILS === 'object'
  ) {
    return globalThis.TOPIC_READING_DETAILS;
  }

  try {
    const loaded = require('./data/topic-details.js');
    if (loaded && typeof loaded === 'object') {
      return loaded.TOPIC_READING_DETAILS || loaded;
    }
  } catch (error) {
    return {};
  }

  return {};
}

function getTopicReadingDetail(card, topic = 'daily') {
  if (!card) {
    return '';
  }

  const normalizedTopic = normalizeReadingTopic(topic);
  const detailTopic = normalizedTopic === 'daily' ? 'situation' : normalizedTopic;
  const topicDetails = getTopicDetailsData();
  const detail = topicDetails?.[card.id]?.[detailTopic];
  return typeof detail === 'string' && detail.trim() ? detail.trim() : '';
}

function normalizeReadingTopic(topic) {
  return Object.prototype.hasOwnProperty.call(DAILY_TOPICS, topic) ? topic : 'daily';
}

function normalizeReadingHorizon(horizon) {
  return Object.prototype.hasOwnProperty.call(READING_HORIZONS, horizon) ? horizon : 'now';
}

function getReadingLabel(topic = 'daily', horizon = 'now') {
  const normalizedTopic = normalizeReadingTopic(topic);
  const topicConfig = DAILY_TOPICS[normalizedTopic];

  if (!topicConfig.hasHorizon) {
    return topicConfig.label;
  }

  const normalizedHorizon = normalizeReadingHorizon(horizon);
  return `${topicConfig.label} · ${READING_HORIZONS[normalizedHorizon].label}`;
}

function getReadingOneLine(card, topic = 'daily') {
  if (!card) {
    return '';
  }

  const normalizedTopic = normalizeReadingTopic(topic);
  if (normalizedTopic === 'daily') {
    return card.dailyAdvice || '';
  }

  const topicReadings = getTopicReadingsData();
  const topicLine = topicReadings?.[card.id]?.[normalizedTopic];
  if (typeof topicLine === 'string' && topicLine.trim()) {
    return topicLine.trim();
  }

  if (card.dailyAdvice) {
    return card.dailyAdvice;
  }

  if (Array.isArray(card.keywords) && card.keywords.length) {
    return `${card.keywords.slice(0, 2).join(', ')}의 흐름을 차분히 살펴보세요.`;
  }

  return '카드가 보여주는 핵심 흐름을 천천히 살펴보세요.';
}

function getTopicCheckQuestion(topic = 'daily', horizon = 'now') {
  const normalizedTopic = normalizeReadingTopic(topic);
  if (normalizedTopic === 'daily') {
    return '';
  }

  const normalizedHorizon = normalizeReadingHorizon(horizon);
  return TOPIC_CHECK_QUESTIONS[normalizedTopic]?.[normalizedHorizon] || '';
}

function getTopicQuestionHeading(horizon = 'now') {
  const normalizedHorizon = normalizeReadingHorizon(horizon);
  return READING_HORIZONS[normalizedHorizon].questionHeading;
}
const CARD_IMAGE_FILES = {
  0: 'img/00-TheFool.png',
  1: 'img/01-TheMagician.png',
  2: 'img/02-TheHighPriestess.png',
  3: 'img/03-TheEmpress.png',
  4: 'img/04-TheEmperor.png',
  5: 'img/05-TheHierophant.png',
  6: 'img/06-TheLovers.png',
  7: 'img/07-TheChariot.png',
  8: 'img/08-Strength.png',
  9: 'img/09-TheHermit.png',
  10: 'img/10-WheelOfFortune.png',
  11: 'img/11-Justice.png',
  12: 'img/12-TheHangedMan.png',
  13: 'img/13-Death.png',
  14: 'img/14-Temperance.png',
  15: 'img/15-TheDevil.png',
  16: 'img/16-TheTower.png',
  17: 'img/17-TheStar.png',
  18: 'img/18-TheMoon.png',
  19: 'img/19-TheSun.png',
  20: 'img/20-Judgement.png',
  21: 'img/21-TheWorld.png'
};

let currentProfile = null;
let currentDailyCard = null;
let currentDailyDeck = [];
let selectedDailyCardId = null;
let selectedDailyCardIndex = null;
let isDailyPicking = false;
let dailyRound = 0;
let suppressNextSpreadClick = false;
let currentReadingTopic = 'daily';
let currentReadingHorizon = 'now';
let activeReadingTopic = 'daily';
let activeReadingHorizon = 'now';

function sumDigits(number) {
  return String(Math.abs(number))
    .split('')
    .reduce((total, digit) => total + Number(digit), 0);
}

function parseBirthDate(input, now = new Date()) {
  const normalized = String(input || '').trim();
  const match = normalized.match(/^(\d{4})[./\s-]?(\d{1,2})[./\s-]?(\d{1,2})$/);

  if (!match) {
    throw new Error(APP_COPY.messages?.invalidDate || '생년월일 형식이 올바르지 않습니다.');
  }

  const [, yearRaw, monthRaw, dayRaw] = match;
  const year = Number(yearRaw);
  const month = Number(monthRaw);
  const day = Number(dayRaw);

  const parsed = new Date(year, month - 1, day);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    throw new Error(APP_COPY.messages?.invalidDate || '생년월일 형식이 올바르지 않습니다.');
  }

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (parsed > today) {
    throw new Error(APP_COPY.messages?.futureDate || '미래 날짜는 입력할 수 없습니다.');
  }

  return { year, month, day };
}

function normalizeBirthDateFields(fields) {
  const year = String(fields?.year || '').replace(/\D/g, '').slice(0, 4);
  const monthDigits = String(fields?.month || '').replace(/\D/g, '').slice(0, 2);
  const dayDigits = String(fields?.day || '').replace(/\D/g, '').slice(0, 2);
  const month = monthDigits ? monthDigits.padStart(2, '0') : '';
  const day = dayDigits ? dayDigits.padStart(2, '0') : '';

  return [year, month, day].join('.');
}

function getBirthDateInputValue() {
  if (typeof document === 'undefined') {
    return '';
  }

  return normalizeBirthDateFields({
    year: document.getElementById('birth-year')?.value || '',
    month: document.getElementById('birth-month')?.value || '',
    day: document.getElementById('birth-day')?.value || ''
  });
}

function reduceToBirthCard(year, month, day) {
  const total = year + month + day;
  const steps = [total];
  let current = total;
  let personaRaw = null;

  while (current > 9) {
    current = sumDigits(current);
    steps.push(current);

    if (personaRaw === null && current >= 10 && current <= 22) {
      personaRaw = current;
    }
  }

  return {
    total,
    steps,
    birthNumber: current,
    personaRaw,
    personaNumber: personaRaw === null ? null : normalizeCardNumber(personaRaw)
  };
}

function getPersonaCard(reductionResult) {
  return reductionResult.personaNumber;
}

function getYearCard(month, day, year) {
  const total = month + day + year;
  const steps = [total];
  let current = total;

  while (current > 22) {
    current = sumDigits(current);
    steps.push(current);
  }

  return {
    year,
    total,
    steps,
    rawNumber: current,
    number: normalizeCardNumber(current)
  };
}

function getYearFlow(cardNumber) {
  return getCardContent(cardNumber).yearFlowDescription;
}

function normalizeCardNumber(number) {
  if (number === 22) {
    return 0;
  }

  return number;
}

function getDisplayNumber(number) {
  return normalizeCardNumber(number) === 0 ? '0/22' : String(number);
}

function getCardContent(cardNumber) {
  const normalized = normalizeCardNumber(cardNumber);

  return (
    TAROT_CARD_CONTENT[normalized] || {
      canonicalNumber: normalized,
      displayNumber: getDisplayNumber(normalized),
      name: '알 수 없는 카드',
      englishName: 'Unknown',
      keywords: ['데이터 확인 필요'],
      symbolismDescription: '카드 데이터를 아직 연결하지 못했어요.',
      symbolismInterpretation: '카드 이미지와 상징 해석 데이터를 다시 확인해주세요.',
      profileDescription: '문서와 데이터 파일을 다시 확인해주세요.',
      roleDescriptions: {},
      yearFlowDescription: '연도 흐름 데이터를 아직 연결하지 못했어요.'
    }
  );
}

function getRoleDescription(cardContent, role) {
  return cardContent.roleDescriptions?.[role] || cardContent.profileDescription || '';
}

function formatProfileCardLabel(cardContent) {
  return `${cardContent.displayNumber} ${cardContent.name}`;
}

function buildProfileRelationship(profile) {
  if (!profile.hasPersona || !profile.personaCard) {
    return null;
  }

  const birthContent = profile.birthCard;
  const personaContent = profile.personaCard;

  return {
    badge: '내 중심이 다른 모습으로 표현돼요',
    birthLabel: formatProfileCardLabel(birthContent),
    personaLabel: formatProfileCardLabel(personaContent),
    description: `내면에서는 “${birthContent.tagline}”의 성향이 중심을 이루고, 사람들에게는 “${personaContent.tagline}”의 모습이 먼저 보일 수 있어요.`
  };
}

function getProfileResultVisibility(profile) {
  const showPersona = Boolean(profile?.hasPersona && profile.personaCard);

  return {
    showPersona,
    showNavigation: showPersona,
    showSwipeHint: showPersona
  };
}

function getDetailedProfile(cardContent) {
  const fallback = cardContent?.profileDescription || '';

  return {
    strength: cardContent?.strengthDescription || fallback,
    shadow: cardContent?.shadowDescription || fallback,
    relationship: cardContent?.relationshipDescription || fallback,
    workStyle: cardContent?.workStyleDescription || fallback,
    growthPoint: cardContent?.growthPointDescription || fallback
  };
}

function getCardImagePath(cardNumber) {
  return CARD_IMAGE_FILES[normalizeCardNumber(cardNumber)] || '';
}

function buildDeck() {
  const deck = [];

  for (let number = 0; number <= 21; number += 1) {
    const content = getCardContent(number);
    const id = `major-${String(number).padStart(2, '0')}`;
    deck.push({
      id,
      arcana: 'major',
      canonicalNumber: number,
      displayNumber: content.displayNumber || getDisplayNumber(number),
      name: content.name,
      englishName: content.englishName,
      imagePath: getCardImagePath(number),
      keywords: content.keywords || [],
      symbolismDescription: content.symbolismDescription || '',
      symbolismInterpretation: content.symbolismInterpretation || '',
      dailyMessage: content.dailyMessage || '',
      dailyAdvice: content.dailyAdvice || ''
    });
  }

  const suits = ['wands', 'cups', 'swords', 'pentacles'];
  for (const suit of suits) {
    for (let rank = 1; rank <= 14; rank += 1) {
      const id = `${suit}-${String(rank).padStart(2, '0')}`;
      const minor = MINOR_ARCANA_CONTENT[id];
      if (minor) {
        deck.push({
          ...minor,
          id,
          arcana: 'minor'
        });
      }
    }
  }

  return deck;
}

function getDailyCardContent(cardId) {
  if (!cardId) {
    return null;
  }

  const normalizedId = String(cardId).trim();
  const deck = buildDeck();
  return deck.find((card) => card.id === normalizedId) || null;
}

function shuffleDeck(deck, rng = Math.random) {
  const copy = Array.isArray(deck) ? [...deck] : [];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(rng() * (index + 1));
    const clampedIndex = Math.max(0, Math.min(index, randomIndex));
    const temp = copy[index];
    copy[index] = copy[clampedIndex];
    copy[clampedIndex] = temp;
  }

  return copy;
}

function formatDigitsExpression(value) {
  return String(value).split('').join(' + ');
}

function formatReducedValue(value) {
  return value === 22 ? '22 (0/22 바보)' : String(value);
}

function formatReductionTrace(prefix, steps) {
  if (!steps.length) {
    return prefix;
  }

  let trace = prefix;

  for (let index = 1; index < steps.length; index += 1) {
    trace += ` -> ${formatDigitsExpression(steps[index - 1])} = ${formatReducedValue(steps[index])}`;
  }

  return trace;
}

function formatBirthTrace(year, month, day, reductionResult) {
  return formatReductionTrace(
    `${year} + ${month} + ${day} = ${reductionResult.total}`,
    reductionResult.steps
  );
}

function formatYearTrace(month, day, yearResult) {
  return formatReductionTrace(
    `${month} + ${day} + ${yearResult.year} = ${yearResult.total}`,
    yearResult.steps
  );
}

function buildTarotProfile(parsedDate, today = new Date()) {
  const birthReduction = reduceToBirthCard(parsedDate.year, parsedDate.month, parsedDate.day);
  const birthCard = getCardContent(birthReduction.birthNumber);
  const personaNumber = getPersonaCard(birthReduction);
  const hasPersona = personaNumber !== null;
  const personaCard = hasPersona ? getCardContent(personaNumber) : null;
  const currentYear = today.getFullYear();

  const years = [currentYear - 1, currentYear, currentYear + 1].map((year) => {
    const card = getYearCard(parsedDate.month, parsedDate.day, year);

    return {
      ...card,
      cardContent: getCardContent(card.number),
      flow: getYearFlow(card.number),
      trace: formatYearTrace(parsedDate.month, parsedDate.day, card)
    };
  });

  return {
    birthDate: parsedDate,
    birthReduction,
    birthCard,
    personaNumber,
    personaCard,
    hasPersona,
    years
  };
}

function showScreen(screenId) {
  if (typeof document === 'undefined') {
    return;
  }

  document.querySelectorAll('.screen').forEach((screen) => {
    screen.classList.remove('active');
  });

  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
  }
}

function updateProfileSteps(index, enabled = true) {
  if (typeof document === 'undefined') {
    return;
  }

  document.querySelectorAll('.profile-step').forEach((step, stepIndex) => {
    const isActive = enabled && stepIndex === index;
    step.classList.toggle('active', isActive);

    if (isActive) {
      step.setAttribute('aria-current', 'step');
    } else {
      step.removeAttribute('aria-current');
    }
  });

  document
    .getElementById('item-persona')
    ?.classList.toggle('relationship-visible', enabled && index === 1);
}

function setElementHidden(element, hidden) {
  if (element) {
    element.hidden = hidden;
  }
}

function renderProfileResultVisibility(profile) {
  if (typeof document === 'undefined') {
    return;
  }

  const visibility = getProfileResultVisibility(profile);
  setElementHidden(document.getElementById('item-persona'), !visibility.showPersona);
  setElementHidden(document.querySelector('.profile-steps'), !visibility.showNavigation);
  setElementHidden(document.querySelector('.swipe-hint'), !visibility.showSwipeHint);
}

function setElementText(id, value) {
  if (typeof document === 'undefined') {
    return;
  }

  const element = document.getElementById(id);
  if (element) {
    element.textContent = value;
  }
}

function setImageSource(id, imagePath, altText, options = {}) {
  if (typeof document === 'undefined') {
    return;
  }

  const image = document.getElementById(id);
  if (!image) {
    return;
  }

  if (!imagePath || options.hidden) {
    image.removeAttribute('src');
    image.setAttribute('alt', altText || '');
    image.classList.add('is-hidden');
    return;
  }

  image.src = imagePath;
  image.alt = altText;
  image.classList.remove('is-hidden');
}

function renderCardSection(prefix, typeCopy, cardContent, options = {}) {
  setElementText(`${prefix}-type-def`, options.typeDefinition || typeCopy.definition);
  setElementText(`${prefix}-num`, options.displayNumber || cardContent.displayNumber);
  setElementText(`${prefix}-name`, options.name || cardContent.name);
  setElementText(`${prefix}-tagline`, options.tagline || cardContent.tagline || '');
  setElementText(
    `${prefix}-overview`,
    options.commonProfileDescription || cardContent.profileDescription || ''
  );
  setElementText(
    `${prefix}-meaning`,
    Array.isArray(options.keywords || cardContent.keywords)
      ? (options.keywords || cardContent.keywords).join(', ')
      : options.keywords || cardContent.keywords
  );
  setElementText(
    `${prefix}-symbolism`,
    options.symbolismDescription || cardContent.symbolismDescription
  );
  setElementText(
    `${prefix}-symbolism-interpretation`,
    options.symbolismInterpretation || cardContent.symbolismInterpretation || ''
  );
  setElementText(
    `${prefix}-profile`,
    options.profileDescription || getRoleDescription(cardContent, options.role)
  );
  setElementText(`${prefix}-trace`, options.trace || '');
  setImageSource(
    `${prefix}-art`,
    options.imagePath === undefined ? getCardImagePath(cardContent.canonicalNumber) : options.imagePath,
    `${options.name || cardContent.name} 카드 이미지`,
    { hidden: options.hideImage }
  );
}

function renderBirthCardSection(profile) {
  renderCardSection('res-birth', APP_COPY.birth, profile.birthCard, {
    role: 'birth',
    trace: formatBirthTrace(
      profile.birthDate.year,
      profile.birthDate.month,
      profile.birthDate.day,
      profile.birthReduction
    )
  });
}

function renderPersonaCardSection(profile) {
  if (!profile.hasPersona || !profile.personaCard) {
    return;
  }

  const relationship = buildProfileRelationship(profile);
  const trace = `탄생카드 축약 과정에서 ${formatReducedValue(profile.birthReduction.personaRaw)}이 나타나 페르소나 카드로 읽습니다.`;

  setElementText('res-relationship-badge', relationship.badge);
  setElementText('res-relationship-birth', relationship.birthLabel);
  setElementText('res-relationship-persona', relationship.personaLabel);
  setElementText('res-relationship-description', relationship.description);

  renderCardSection('res-persona', APP_COPY.persona, profile.personaCard, {
    role: 'persona',
    trace
  });
}

function renderDetailedProfileSection(profile) {
  const details = getDetailedProfile(profile.birthCard);

  setElementText('res-detail-strength', details.strength);
  setElementText('res-detail-shadow', details.shadow);
  setElementText('res-detail-relationship', details.relationship);
  setElementText('res-detail-work', details.workStyle);
  setElementText('res-detail-growth', details.growthPoint);
}

function resetProfileDetails() {
  if (typeof document === 'undefined') {
    return;
  }

  document.querySelectorAll('.profile-detail').forEach((detail) => {
    detail.open = false;
  });
}

function renderYearFlowSection(profile) {
  const keys = ['prev', 'curr', 'next'];

  profile.years.forEach((yearResult, index) => {
    const key = keys[index];
    setElementText(`year-${key}-label`, String(yearResult.year));
    setElementText(`year-${key}-number`, yearResult.cardContent.displayNumber);
    setElementText(`year-${key}-name`, yearResult.cardContent.name);
    setElementText(`year-${key}-desc`, yearResult.flow);
    setElementText(`year-${key}-trace`, yearResult.trace);
    setImageSource(
      `year-${key}-art`,
      getCardImagePath(yearResult.cardContent.canonicalNumber),
      `${yearResult.year}년 ${yearResult.cardContent.name} 카드 이미지`
    );
  });
}

function getShareUrl() {
  const configuredShareBaseUrl =
    (typeof globalThis !== 'undefined' && globalThis.APP_CONFIG?.shareBaseUrl) ||
    DEFAULT_SHARE_BASE_URL;

  return String(configuredShareBaseUrl || DEFAULT_SHARE_BASE_URL).trim() || DEFAULT_SHARE_BASE_URL;
}

function getShareText(profile = currentProfile) {
  if (!profile) {
    return '';
  }

  const birth = profile.birthCard;
  const currentYearFlow = profile.years[1];
  const shareUrl = getShareUrl();
  const profileLines = [`탄생카드: ${birth.displayNumber} ${birth.name}`];

  if (profile.hasPersona && profile.personaCard) {
    profileLines.push(
      `페르소나카드: ${profile.personaCard.displayNumber} ${profile.personaCard.name}`
    );
  }

  return [
    `${SERVICE_TITLE} | 나의 타로 프로필`,
    '',
    ...profileLines,
    `기본 의미: ${birth.keywords.join(', ')}`,
    `올해 흐름: ${currentYearFlow.cardContent.displayNumber} ${currentYearFlow.cardContent.name}`,
    '',
    '나의 타로 프로필을 확인해보세요.',
    shareUrl
  ].join('\n');
}

function getKakaoJavaScriptKey() {
  return String(
    (typeof globalThis !== 'undefined' && globalThis.APP_CONFIG?.kakaoJavaScriptKey) || ''
  ).trim();
}

function getKakaoAdfitConfig() {
  const runtimeConfig = (typeof globalThis !== 'undefined' && globalThis.APP_CONFIG) || {};
  const unit = String(runtimeConfig.kakaoAdfitUnit || '').trim();
  const width = String(runtimeConfig.kakaoAdfitWidth || '320').trim() || '320';
  const height = String(runtimeConfig.kakaoAdfitHeight || '100').trim() || '100';

  return {
    enabled: Boolean(unit),
    unit,
    width,
    height
  };
}

function initKakaoAdfit() {
  if (typeof document === 'undefined') {
    return false;
  }

  const adfit = getKakaoAdfitConfig();
  const container = document.getElementById('adfit-container');
  const ins = document.getElementById('kakao-adfit-ins');

  if (!adfit.enabled || !container || !ins) {
    setElementHidden(container, true);
    return false;
  }

  ins.setAttribute('data-ad-unit', adfit.unit);
  ins.setAttribute('data-ad-width', adfit.width);
  ins.setAttribute('data-ad-height', adfit.height);
  setElementHidden(container, false);

  const existingScript =
    typeof document.querySelector === 'function'
      ? document.querySelector(`script[src="${KAKAO_ADFIT_SCRIPT_SRC}"]`)
      : null;

  if (!existingScript && typeof document.createElement === 'function' && document.body?.appendChild) {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = KAKAO_ADFIT_SCRIPT_SRC;
    script.async = true;
    document.body.appendChild(script);
  }

  return true;
}

function getCoupangPartnersConfig() {
  const runtimeConfig = (typeof globalThis !== 'undefined' && globalThis.APP_CONFIG) || {};
  const hasExplicitLink = Object.prototype.hasOwnProperty.call(runtimeConfig, 'coupangPartnersLink');
  const rawLink = String(
    hasExplicitLink ? runtimeConfig.coupangPartnersLink || '' : DEFAULT_COUPANG_PARTNERS_LINK
  ).trim();
  const rawBannerSrc = String(runtimeConfig.coupangPartnersBannerSrc || '').trim();
  const link = /^https?:\/\//i.test(rawLink) ? rawLink : '';
  const bannerSrc = /^https?:\/\//i.test(rawBannerSrc) ? rawBannerSrc : '';
  const title =
    String(
      runtimeConfig.coupangPartnersTitle ||
        '나만의 라이더 웨이트 타로 덱 & 행운의 인센스·원석 구경하기'
    ).trim() || '나만의 라이더 웨이트 타로 덱 & 행운의 인센스·원석 구경하기';
  const width = String(runtimeConfig.coupangPartnersWidth || '320').trim() || '320';
  const height = String(runtimeConfig.coupangPartnersHeight || '100').trim() || '100';

  return {
    enabled: Boolean(link || bannerSrc),
    link,
    title,
    bannerSrc,
    width,
    height
  };
}

function initCoupangPartners() {
  if (typeof document === 'undefined') {
    return false;
  }

  const coupang = getCoupangPartnersConfig();
  const container = document.getElementById('coupang-container');
  const titleEl = document.getElementById('coupang-lucky-title');
  const linkEl = document.getElementById('coupang-lucky-link');
  const bannerFrame = document.getElementById('coupang-banner-frame');
  const bannerIframe = document.getElementById('coupang-banner-iframe');

  if (!coupang.enabled || !container) {
    setElementHidden(container, true);
    return false;
  }

  if (titleEl) {
    titleEl.textContent = coupang.title;
  }

  if (linkEl) {
    if (coupang.link) {
      linkEl.setAttribute('href', coupang.link);
      setElementHidden(linkEl, false);
    } else {
      setElementHidden(linkEl, true);
    }
  }

  if (bannerFrame) {
    if (bannerIframe && coupang.bannerSrc) {
      bannerIframe.setAttribute('src', coupang.bannerSrc);
      bannerIframe.setAttribute('width', coupang.width);
      bannerIframe.setAttribute('height', coupang.height);
    }
    setElementHidden(bannerFrame, false);
  }

  setElementHidden(container, false);
  return true;
}

function buildKakaoSharePayload(profile = currentProfile) {
  if (!profile) {
    return null;
  }

  const shareUrl = getShareUrl();

  return {
    objectType: 'text',
    text: getShareText(profile),
    link: {
      mobileWebUrl: shareUrl,
      webUrl: shareUrl
    },
    buttonTitle: '내 타로 보기'
  };
}

function getDailyShareLabel(card) {
  if (!card) {
    return '';
  }

  if (card.arcana === 'major') {
    return `${card.displayNumber} ${card.name} (${card.englishName})`;
  }

  return `${card.name} (${card.englishName})`;
}

function getDailyShareText(card, options = {}) {
  if (!card) {
    return '';
  }

  const topic = normalizeReadingTopic(options?.topic ?? 'daily');
  const horizon = normalizeReadingHorizon(options?.horizon ?? 'now');
  const shareUrl = getShareUrl();

  if (topic === 'daily') {
    return [
      `${SERVICE_TITLE} | 오늘의 타로 운세`,
      '',
      `오늘의 카드: ${getDailyShareLabel(card)}`,
      `기본 의미: ${(card.keywords || []).join(', ')}`,
      `한 줄 조언: ${card.dailyAdvice || ''}`,
      '',
      '오늘의 타로 운세를 확인해보세요.',
      shareUrl
    ].join('\n');
  }

  const topicLabel = getReadingLabel(topic, horizon);
  const oneLine = getReadingOneLine(card, topic);

  return [
    `${SERVICE_TITLE} | ${topicLabel}`,
    '',
    `뽑은 카드: ${getDailyShareLabel(card)}`,
    `한 줄 흐름: ${oneLine}`,
    `기본 의미: ${(card.keywords || []).join(', ')}`,
    '',
    '타로로 지금의 흐름을 확인해보세요.',
    shareUrl
  ].join('\n');
}

function buildDailyKakaoSharePayload(card, options = {}) {
  if (!card) {
    return null;
  }

  const topic = normalizeReadingTopic(options?.topic ?? 'daily');
  const horizon = normalizeReadingHorizon(options?.horizon ?? 'now');
  const shareUrl = getShareUrl();

  return {
    objectType: 'text',
    text: getDailyShareText(card, { topic, horizon }),
    link: {
      mobileWebUrl: shareUrl,
      webUrl: shareUrl
    },
    buttonTitle: topic === 'daily' ? '오늘의 타로 보기' : '오늘과 너의 타로 보기'
  };
}

function initKakaoShare() {
  if (typeof window === 'undefined' || !window.Kakao?.init || !window.Kakao?.isInitialized) {
    return false;
  }

  const kakaoJavaScriptKey = getKakaoJavaScriptKey();
  if (!kakaoJavaScriptKey) {
    return false;
  }

  if (!window.Kakao.isInitialized()) {
    window.Kakao.init(kakaoJavaScriptKey);
  }

  return true;
}

async function copyShareText(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  return false;
}

function setShareFeedback(message) {
  setElementText('share-feedback', message);
}

function setDailyShareFeedback(message) {
  setElementText('daily-share-feedback', message);
}

function getDailyBadgeText(card) {
  if (!card) {
    return '';
  }

  if (card.arcana === 'major') {
    return card.displayNumber || String(card.canonicalNumber ?? '');
  }

  const suitLabels = {
    wands: 'WANDS',
    cups: 'CUPS',
    swords: 'SWORDS',
    pentacles: 'PENTACLES'
  };
  return `${suitLabels[card.suit] || 'MINOR'} · ${String(card.rank || '').padStart(2, '0')}`;
}

function renderDailyCardSection(card, options = {}) {
  if (!card) {
    return;
  }

  const topic = normalizeReadingTopic(options?.topic ?? activeReadingTopic);
  const horizon = normalizeReadingHorizon(options?.horizon ?? activeReadingHorizon);
  const isDailyTopic = topic === 'daily';
  const topicDetail = getTopicReadingDetail(card, topic);
  const hasTopicDetail = Boolean(topicDetail);

  setElementText('res-daily-topic-badge', getReadingLabel(topic, horizon));
  setElementText('res-daily-num', getDailyBadgeText(card));
  setElementText('res-daily-name', card.name);
  setElementText(
    'res-daily-meaning',
    Array.isArray(card.keywords) ? card.keywords.join(', ') : String(card.keywords || '')
  );
  const symbolism = [card.symbolismDescription, card.symbolismInterpretation].filter(Boolean).join(' ');
  setElementText('res-daily-symbolism', symbolism);
  setElementText('res-daily-advice', getReadingOneLine(card, topic));
  setElementText('res-daily-topic-detail', topicDetail);
  setElementText('res-daily-message', isDailyTopic ? card.dailyMessage || '' : '');
  setElementText('res-daily-question-label', isDailyTopic ? '' : getTopicQuestionHeading(horizon));
  setElementText('res-daily-question', isDailyTopic ? '' : getTopicCheckQuestion(topic, horizon));
  setImageSource('res-daily-art', card.imagePath, `${card.name} 카드 이미지`);

  if (typeof document !== 'undefined') {
    const badgeEl = document.getElementById('res-daily-num');
    const resultPanel = document.getElementById('daily-result-panel');
    const stageCard = document.getElementById('daily-card-visual');
    const readingBox = document.getElementById('daily-reading-box');
    const detailsEl = document.getElementById('daily-details');
    const shareBtn = document.getElementById('share-daily');
    const isRevealing = Boolean(options.animateFlip);

    if (detailsEl) {
      detailsEl.open = false;
    }

    setElementHidden(document.getElementById('daily-topic-detail-block'), !hasTopicDetail);
    setElementHidden(document.getElementById('daily-topic-detail-divider'), !hasTopicDetail);
    setElementHidden(document.getElementById('daily-message-block'), !isDailyTopic);
    setElementHidden(document.getElementById('daily-message-divider'), !isDailyTopic);
    setElementHidden(document.getElementById('daily-question-block'), isDailyTopic);
    setElementHidden(document.getElementById('daily-question-divider'), isDailyTopic);

    if (shareBtn) {
      shareBtn.textContent = isDailyTopic
        ? '카카오톡으로 오늘의 운세 공유하기'
        : '카카오톡으로 타로 결과 공유하기';
    }

    badgeEl?.classList.toggle('is-minor-badge', card.arcana === 'minor');
    setElementHidden(resultPanel, false);
    if (isRevealing) {
      resultPanel?.setAttribute('aria-hidden', 'true');
    } else {
      resultPanel?.removeAttribute('aria-hidden');
    }
    setElementHidden(document.getElementById('daily-headline-box'), isRevealing);
    setElementHidden(detailsEl, isRevealing);
    setElementHidden(shareBtn, isRevealing);

    if (!options.animateFlip) {
      stageCard?.classList.remove('is-ceremony-entering');
      stageCard?.classList.add('is-flipped');
      readingBox?.classList.remove('is-revealing');
    }
  }
}

function updateDailySelectionStatus(index = null) {
  if (typeof document === 'undefined') {
    return;
  }

  const statusEl = document.getElementById('daily-selection-status');
  const confirmBtn = document.getElementById('daily-draw-confirm');

  if (index === null || index === undefined) {
    setElementText('daily-selection-status', '');
    setElementText('daily-guide', '카드를 옆으로 밀거나 끌어서 한 장을 골라보세요.');
    statusEl?.classList.remove('is-active');
    setElementHidden(statusEl, true);
    setElementHidden(confirmBtn, true);
    return;
  }

  const orderLabel = index + 1;
  setElementText(
    'daily-selection-status',
    `${orderLabel}번째 카드 선택됨`
  );
  setElementText(
    'daily-guide',
    '고른 카드를 한 번 더 누르거나 아래 버튼으로 뒤집어보세요.'
  );
  statusEl?.classList.add('is-active');
  setElementHidden(statusEl, false);
  setElementHidden(confirmBtn, false);
}

function buildTarotCardBackSvg() {
  return [
    '<svg class="tarot-back-svg" viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
    '  <rect x="3" y="3" width="114" height="194" rx="9" fill="none" stroke="#d4af37" stroke-width="1.6" stroke-opacity="0.88"/>',
    '  <rect x="8" y="8" width="104" height="184" rx="6" fill="none" stroke="#f4d46a" stroke-width="0.9" stroke-opacity="0.55" stroke-dasharray="2 2"/>',
    '  <path d="M8 22 L22 8 M98 8 L112 22 M8 178 L22 192 M98 192 L112 178" stroke="#d4af37" stroke-width="1.1" stroke-opacity="0.7"/>',
    '  <circle cx="16" cy="16" r="2.2" fill="#f4d46a" fill-opacity="0.8"/>',
    '  <circle cx="104" cy="16" r="2.2" fill="#f4d46a" fill-opacity="0.8"/>',
    '  <circle cx="16" cy="184" r="2.2" fill="#f4d46a" fill-opacity="0.8"/>',
    '  <circle cx="104" cy="184" r="2.2" fill="#f4d46a" fill-opacity="0.8"/>',
    '  <line x1="60" y1="20" x2="60" y2="180" stroke="#d4af37" stroke-width="0.7" stroke-opacity="0.35"/>',
    '  <line x1="16" y1="100" x2="104" y2="100" stroke="#d4af37" stroke-width="0.7" stroke-opacity="0.35"/>',
    '  <polygon points="60,24 98,100 60,176 22,100" fill="none" stroke="#d4af37" stroke-width="1" stroke-opacity="0.48"/>',
    '  <circle cx="60" cy="100" r="34" fill="#180a2d" fill-opacity="0.85" stroke="#d4af37" stroke-width="1.4" stroke-opacity="0.85"/>',
    '  <circle cx="60" cy="100" r="26" fill="none" stroke="#f4d46a" stroke-width="0.8" stroke-opacity="0.55" stroke-dasharray="3 2"/>',
    '  <rect x="42" y="82" width="36" height="36" fill="none" stroke="#d4af37" stroke-width="1" stroke-opacity="0.65" transform="rotate(45 60 100)"/>',
    '  <rect x="42" y="82" width="36" height="36" fill="none" stroke="#d4af37" stroke-width="1" stroke-opacity="0.65"/>',
    '  <polygon points="60,76 65,95 84,100 65,105 60,124 55,105 36,100 55,95" fill="#f4d46a" fill-opacity="0.9"/>',
    '  <circle cx="60" cy="100" r="4.5" fill="#1b0c33" stroke="#f4d46a" stroke-width="1.2"/>',
    '  <path d="M53 42 A9 9 0 1 0 67 42 A7 7 0 1 1 53 42 Z" fill="#f4d46a" fill-opacity="0.78"/>',
    '  <path d="M53 158 A9 9 0 1 1 67 158 A7 7 0 1 0 53 158 Z" fill="#f4d46a" fill-opacity="0.78"/>',
    '</svg>'
  ].join('');
}

function selectDailySpreadCard(cardId, index) {
  if (isDailyPicking || currentDailyCard) {
    return null;
  }

  selectedDailyCardId = cardId;
  selectedDailyCardIndex = index;
  updateDailySelectionStatus(index);

  if (typeof document !== 'undefined') {
    const buttons = document.querySelectorAll('.spread-card');
    buttons.forEach((button) => {
      const btnIndex = Number(button.dataset?.cardIndex);
      const isTarget = button.dataset?.cardId === cardId;
      button.classList.toggle('is-selected', isTarget);
      button.classList.toggle('is-neighbor-left', btnIndex === index - 1 || btnIndex === index - 2);
      button.classList.toggle('is-neighbor-right', btnIndex === index + 1 || btnIndex === index + 2);
      button.setAttribute('aria-pressed', isTarget ? 'true' : 'false');

      if (isTarget) {
        button.scrollIntoView?.({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest'
        });
      }
    });
  }

  return {
    cardId: selectedDailyCardId,
    index: selectedDailyCardIndex
  };
}

function handleDailyCardTap(cardId, index, button) {
  if (suppressNextSpreadClick) {
    suppressNextSpreadClick = false;
    return;
  }

  if (isDailyPicking || currentDailyCard) {
    return;
  }

  if (selectedDailyCardId === cardId) {
    handleDailyPick(cardId, button);
    return;
  }

  selectDailySpreadCard(cardId, index);
}

function renderDailySpread(deck) {
  if (typeof document === 'undefined') {
    return;
  }

  const spreadContainer = document.getElementById('daily-spread');
  if (!spreadContainer || typeof document.createElement !== 'function') {
    return;
  }

  spreadContainer.innerHTML = '';
  const total = deck.length || 1;
  const midpoint = (total - 1) / 2;
  const cardBackSvg = buildTarotCardBackSvg();

  deck.forEach((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'spread-card';
    button.dataset.cardId = card.id;
    button.dataset.cardIndex = String(index);
    button.setAttribute('aria-label', `78장 중 ${index + 1}번째 카드 고르기`);
    button.setAttribute('aria-pressed', 'false');

    const normalizedOffset = (index - midpoint) / midpoint;
    const arcY = Math.round(Math.pow(normalizedOffset, 2) * 14 + Math.sin(index * 0.45) * 3);
    const angle = (normalizedOffset * 5).toFixed(2);
    button.style.setProperty('--fan-y', `${arcY}px`);
    button.style.setProperty('--fan-rot', `${angle}deg`);
    button.style.setProperty('--card-order', String(index));

    const indexLabel = String(index + 1).padStart(2, '0');
    button.innerHTML = [
      '<span class="spread-card-inner">',
      '  <span class="spread-card-back">',
      `    ${cardBackSvg}`,
      `    <span class="spread-card-index">${indexLabel}</span>`,
      '  </span>',
      '  <span class="spread-card-front">',
      `    <img src="${card.imagePath}" alt="${card.name} 카드 이미지" loading="lazy" draggable="false">`,
      '  </span>',
      '</span>'
    ].join('');

    button.addEventListener('click', () => {
      handleDailyCardTap(card.id, index, button);
    });

    spreadContainer.appendChild(button);
  });
}

function bindDailySpreadDrag() {
  if (typeof document === 'undefined') {
    return;
  }

  const spreadTrack = document.getElementById('daily-spread');
  if (!spreadTrack) {
    return;
  }

  let isPointerDown = false;
  let startX = 0;
  let startScrollLeft = 0;
  let draggedDistance = 0;

  spreadTrack.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    isPointerDown = true;
    draggedDistance = 0;
    startX = event.clientX;
    startScrollLeft = spreadTrack.scrollLeft;
    spreadTrack.classList.add('is-dragging');
  });

  spreadTrack.addEventListener('pointermove', (event) => {
    if (!isPointerDown) {
      return;
    }

    const deltaX = event.clientX - startX;
    draggedDistance = Math.max(draggedDistance, Math.abs(deltaX));

    if (draggedDistance > 6) {
      suppressNextSpreadClick = true;
      spreadTrack.scrollLeft = startScrollLeft - deltaX;
    }
  });

  const endDrag = () => {
    if (!isPointerDown) {
      return;
    }
    isPointerDown = false;
    spreadTrack.classList.remove('is-dragging');
    if (draggedDistance <= 6) {
      suppressNextSpreadClick = false;
    }
  };

  spreadTrack.addEventListener('pointerup', endDrag);
  spreadTrack.addEventListener('pointercancel', endDrag);
  spreadTrack.addEventListener('pointerleave', endDrag);
}

function reshuffleDailySpread() {
  if (isDailyPicking || currentDailyCard) {
    return;
  }

  selectedDailyCardId = null;
  selectedDailyCardIndex = null;
  updateDailySelectionStatus(null);

  const spreadTrack = typeof document !== 'undefined' ? document.getElementById('daily-spread') : null;
  spreadTrack?.classList.add('is-shuffling');

  const round = dailyRound;
  const finishShuffle = () => {
    if (round !== dailyRound) {
      return;
    }

    spreadTrack?.classList.remove('is-shuffling');
    if (isDailyPicking || currentDailyCard) {
      return;
    }

    selectedDailyCardId = null;
    selectedDailyCardIndex = null;
    updateDailySelectionStatus(null);
    currentDailyDeck = shuffleDeck(buildDeck());
    renderDailySpread(currentDailyDeck);
    if (spreadTrack) {
      spreadTrack.scrollLeft = Math.max(0, (spreadTrack.scrollWidth - spreadTrack.clientWidth) / 3);
    }
  };

  if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
    window.setTimeout(finishShuffle, 240);
  } else {
    finishShuffle();
  }
}

function handleDailyPick(cardId = selectedDailyCardId, pickedButton = null) {
  if (isDailyPicking || currentDailyCard || !cardId) {
    return;
  }

  const card = getDailyCardContent(cardId);
  if (!card) {
    return;
  }

  isDailyPicking = true;
  currentDailyCard = card;
  const round = dailyRound;
  const roundTopic = activeReadingTopic;
  const roundHorizon = activeReadingHorizon;

  if (typeof document !== 'undefined') {
    document.querySelectorAll('.spread-card').forEach((button) => {
      if (button === pickedButton || button.dataset?.cardId === cardId) {
        button.classList.remove('is-selected');
        button.classList.add('is-picked');
      } else {
        button.classList.add('is-dimmed');
      }
    });
  }

  const startStageCeremony = () => {
    if (round !== dailyRound) {
      return;
    }

    const spreadStage = typeof document !== 'undefined' ? document.getElementById('daily-spread-stage') : null;
    const stageCard = typeof document !== 'undefined' ? document.getElementById('daily-card-visual') : null;
    const readingBox = typeof document !== 'undefined' ? document.getElementById('daily-reading-box') : null;

    spreadStage?.classList.add('is-drawing');
    renderDailyCardSection(card, { animateFlip: true, topic: roundTopic, horizon: roundHorizon });
    setDailyShareFeedback('');

    // 1단계: 중앙 스테이지에 카드 뒷면 상태로 등장
    stageCard?.classList.remove('is-flipped');
    stageCard?.classList.add('is-ceremony-entering');
    readingBox?.classList.add('is-revealing');

    const completeFlip = () => {
      if (round !== dailyRound) {
        return;
      }

      setElementHidden(spreadStage, true);
      spreadStage?.classList.remove('is-drawing');
      stageCard?.classList.add('is-flipped');
      isDailyPicking = false;

      if (typeof document !== 'undefined') {
        setElementHidden(document.getElementById('daily-headline-box'), false);
        setElementHidden(document.getElementById('daily-details'), false);
        setElementHidden(document.getElementById('share-daily'), false);
        setElementHidden(document.getElementById('daily-redraw'), false);
        const resultPanel = document.getElementById('daily-result-panel');
        resultPanel?.removeAttribute('aria-hidden');
        resultPanel?.focus?.({ preventScroll: true });
        resultPanel?.scrollIntoView?.({
          behavior: 'smooth',
          block: 'start'
        });
      }
    };

    if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
      window.setTimeout(completeFlip, 240);
    } else {
      completeFlip();
    }
  };

  if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
    window.setTimeout(startStageCeremony, 280);
  } else {
    startStageCeremony();
  }
}

function syncLandingReadingControls() {
  if (typeof document === 'undefined') {
    return;
  }

  const topicConfig = DAILY_TOPICS[currentReadingTopic] || DAILY_TOPICS.daily;
  const horizonSelector = document.getElementById('horizon-selector');
  const ctaButton = document.getElementById('mode-daily');

  setElementHidden(horizonSelector, !topicConfig.hasHorizon);

  if (ctaButton) {
    ctaButton.textContent = topicConfig.ctaLabel;
  }

  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('input[name="reading-topic"]').forEach((input) => {
      const isChecked = input.value === currentReadingTopic;
      input.checked = isChecked;
      input.closest?.('.reading-radio-option')?.classList.toggle('is-checked', isChecked);
    });

    document.querySelectorAll('input[name="reading-horizon"]').forEach((input) => {
      const isChecked = input.value === currentReadingHorizon;
      input.checked = isChecked;
      input.closest?.('.reading-radio-option')?.classList.toggle('is-checked', isChecked);
    });
  }
}

function setReadingSelection(topic = currentReadingTopic, horizon = currentReadingHorizon) {
  currentReadingTopic = normalizeReadingTopic(topic);
  currentReadingHorizon = normalizeReadingHorizon(horizon);
  syncLandingReadingControls();

  return {
    topic: currentReadingTopic,
    horizon: currentReadingHorizon
  };
}

function openDailyScreen(options = {}) {
  dailyRound += 1;
  isDailyPicking = false;
  suppressNextSpreadClick = false;
  currentDailyCard = null;
  selectedDailyCardId = null;
  selectedDailyCardIndex = null;

  activeReadingTopic = normalizeReadingTopic(options?.topic ?? currentReadingTopic);
  activeReadingHorizon = normalizeReadingHorizon(options?.horizon ?? currentReadingHorizon);

  setElementText('daily-screen-title', getReadingLabel(activeReadingTopic, activeReadingHorizon));
  setDailyShareFeedback('');
  updateDailySelectionStatus(null);

  const spreadStage = typeof document !== 'undefined' ? document.getElementById('daily-spread-stage') : null;
  const resultPanel = typeof document !== 'undefined' ? document.getElementById('daily-result-panel') : null;
  const detailsEl = typeof document !== 'undefined' ? document.getElementById('daily-details') : null;
  const shareBtn = typeof document !== 'undefined' ? document.getElementById('share-daily') : null;
  const redrawBtn = typeof document !== 'undefined' ? document.getElementById('daily-redraw') : null;
  const spreadTrack = typeof document !== 'undefined' ? document.getElementById('daily-spread') : null;

  if (detailsEl) {
    detailsEl.open = false;
  }

  spreadStage?.classList.remove('is-drawing');
  spreadTrack?.classList.remove('is-shuffling', 'is-dragging');
  currentDailyDeck = shuffleDeck(buildDeck());
  setElementHidden(spreadStage, false);
  setElementHidden(resultPanel, true);
  setElementHidden(shareBtn, true);
  setElementHidden(redrawBtn, true);
  renderDailySpread(currentDailyDeck);

  showScreen('daily');
  if (spreadTrack) {
    spreadTrack.scrollLeft = 0;
  }
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  if (typeof document !== 'undefined') {
    document.getElementById('daily-guide')?.focus?.({ preventScroll: true });
  }
}

async function shareDailyCard(card = currentDailyCard, options = {}) {
  if (!card) {
    setDailyShareFeedback(APP_COPY.messages?.shareUnavailable || '공유할 결과가 아직 없어요.');
    return 'unavailable';
  }

  const round = dailyRound;
  const topic = normalizeReadingTopic(options?.topic ?? activeReadingTopic);
  const horizon = normalizeReadingHorizon(options?.horizon ?? activeReadingHorizon);
  const shareOptions = { topic, horizon };
  const shareText = getDailyShareText(card, shareOptions);
  const shareUrl = getShareUrl();
  const kakaoPayload = buildDailyKakaoSharePayload(card, shareOptions);

  if (kakaoPayload && initKakaoShare() && typeof window !== 'undefined' && window.Kakao?.Share?.sendDefault) {
    try {
      window.Kakao.Share.sendDefault(kakaoPayload);
      if (round === dailyRound) {
        setDailyShareFeedback(KAKAO_SDK_MESSAGE);
      }
      return 'kakao';
    } catch (error) {
      // SDK 설정/도메인 오류 시 fallback으로 내려간다.
    }
  }

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title: `${SERVICE_TITLE} | ${topic === 'daily' ? '오늘의 타로 운세' : getReadingLabel(topic, horizon)}`,
        text: shareText,
        url: shareUrl
      });
      if (round === dailyRound) {
        setDailyShareFeedback('공유 시트를 열었어요.');
      }
      return 'web-share';
    } catch (error) {
      if (error?.name === 'AbortError') {
        if (round === dailyRound) {
          setDailyShareFeedback('');
        }
        return 'cancelled';
      }
    }
  }

  if (round !== dailyRound) {
    return 'unavailable';
  }

  const copied = await copyShareText(shareText);
  if (round !== dailyRound) {
    return copied ? 'copied' : 'unavailable';
  }

  if (copied) {
    setDailyShareFeedback(APP_COPY.messages?.shareFallback || '결과 텍스트를 복사했어요.');
    return 'copied';
  }

  if (typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert(`${APP_COPY.messages?.shareFallback || '공유 텍스트를 준비했어요.'}\n\n${shareText}`);
  }

  return 'alert';
}

function handleDailyShare() {
  return shareDailyCard(currentDailyCard, {
    topic: activeReadingTopic,
    horizon: activeReadingHorizon
  });
}

async function shareProfile(profile) {
  if (!profile) {
    setShareFeedback(APP_COPY.messages?.shareUnavailable || '공유할 결과가 아직 없어요.');
    return 'unavailable';
  }

  const shareText = getShareText(profile);
  const shareUrl = getShareUrl();
  const kakaoPayload = buildKakaoSharePayload(profile);

  if (kakaoPayload && initKakaoShare() && typeof window !== 'undefined' && window.Kakao?.Share?.sendDefault) {
    try {
      window.Kakao.Share.sendDefault(kakaoPayload);
      setShareFeedback(KAKAO_SDK_MESSAGE);
      return 'kakao';
    } catch (error) {
      // SDK가 있어도 도메인/앱 설정 문제 시 기존 fallback으로 내려간다.
    }
  }

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title: `${SERVICE_TITLE} | 나의 타로 프로필`,
        text: shareText,
        url: shareUrl
      });
      setShareFeedback('공유 시트를 열었어요.');
      return 'web-share';
    } catch (error) {
      // 사용자가 공유 시트를 닫은 경우에는 복사로 넘어가지 않는다.
      if (error?.name === 'AbortError') {
        setShareFeedback('');
        return 'cancelled';
      }
    }
  }

  const copied = await copyShareText(shareText);
  if (copied) {
    setShareFeedback(APP_COPY.messages?.shareFallback || '결과 텍스트를 복사했어요.');
    return 'copied';
  }

  if (typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert(`${APP_COPY.messages?.shareFallback || '공유 텍스트를 준비했어요.'}\n\n${shareText}`);
  }

  return 'alert';
}

function handleShare() {
  return shareProfile(currentProfile);
}

function resetView() {
  dailyRound += 1;
  currentProfile = null;
  currentDailyCard = null;
  selectedDailyCardId = null;
  selectedDailyCardIndex = null;
  isDailyPicking = false;
  activeReadingTopic = currentReadingTopic;
  activeReadingHorizon = currentReadingHorizon;

  const birthYearInput = document.getElementById('birth-year');
  const birthMonthInput = document.getElementById('birth-month');
  const birthDayInput = document.getElementById('birth-day');
  const errorBox = document.getElementById('input-error');
  const swiper = document.getElementById('card-swiper');

  [birthYearInput, birthMonthInput, birthDayInput].forEach((input) => {
    if (input) {
      input.value = '';
    }
  });

  if (errorBox) {
    errorBox.textContent = '';
  }

  setShareFeedback('');
  setDailyShareFeedback('');
  resetProfileDetails();
  showScreen('landing');

  if (swiper) {
    swiper.scrollLeft = 0;
  }

  updateProfileSteps(0);
}

function sanitizeBirthFieldValue(value, maxLength) {
  return String(value || '')
    .replace(/\D/g, '')
    .slice(0, maxLength);
}

function handleBirthFieldInput(event) {
  const input = event.target;
  const maxLength = Number(input?.getAttribute('maxlength')) || 2;

  if (input) {
    input.value = sanitizeBirthFieldValue(input.value, maxLength);
  }
}

function handleBirthFieldBlur(event) {
  const input = event.target;

  if (!input) {
    return;
  }

  const maxLength = Number(input.getAttribute('maxlength')) || 2;
  const sanitizedValue = sanitizeBirthFieldValue(input.value, maxLength);

  if (input.id === 'birth-month' || input.id === 'birth-day') {
    input.value = sanitizedValue ? sanitizedValue.padStart(2, '0') : '';
    return;
  }

  input.value = sanitizedValue;
}

function handleStart() {
  const errorBox = document.getElementById('input-error');
  const inputValue = getBirthDateInputValue();

  if (errorBox) {
    errorBox.textContent = '';
  }

  let parsedDate;
  try {
    parsedDate = parseBirthDate(inputValue);
  } catch (error) {
    if (errorBox) {
      errorBox.textContent = error.message;
    }
    return;
  }

  showScreen('loading');

  window.setTimeout(() => {
    currentProfile = buildTarotProfile(parsedDate);
    resetProfileDetails();
    renderProfileResultVisibility(currentProfile);
    renderBirthCardSection(currentProfile);
    renderPersonaCardSection(currentProfile);
    renderDetailedProfileSection(currentProfile);
    renderYearFlowSection(currentProfile);

    const swiper = document.getElementById('card-swiper');
    if (swiper) {
      swiper.scrollLeft = 0;
    }

    updateProfileSteps(0, currentProfile.hasPersona);
    setShareFeedback('');
    showScreen('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 350);
}

function bindProfileNavigation() {
  const swiper = document.getElementById('card-swiper');
  if (!swiper) {
    return;
  }

  swiper.addEventListener('scroll', () => {
    const width = swiper.offsetWidth || 1;
    const activeIndex = Math.round(swiper.scrollLeft / width);
    updateProfileSteps(activeIndex);
  });

  document.querySelectorAll('.profile-step').forEach((step) => {
    step.addEventListener('click', () => {
      const index = Number(step.dataset.slideIndex);
      swiper.scrollTo({ left: swiper.offsetWidth * index, behavior: 'smooth' });
    });
  });
}

function bindEvents() {
  const startButton = document.getElementById('cta-start');
  const restartButton = document.getElementById('restart');
  const shareButton = document.getElementById('share-kakao');
  const modeDailyButton = document.getElementById('mode-daily');
  const dailyDrawConfirmButton = document.getElementById('daily-draw-confirm');
  const dailyReshuffleButton = document.getElementById('daily-reshuffle');
  const dailyShareButton = document.getElementById('share-daily');
  const dailyRedrawButton = document.getElementById('daily-redraw');
  const dailyRestartButton = document.getElementById('daily-restart');
  const birthYearInput = document.getElementById('birth-year');
  const birthMonthInput = document.getElementById('birth-month');
  const birthDayInput = document.getElementById('birth-day');

  startButton?.addEventListener('click', handleStart);
  restartButton?.addEventListener('click', resetView);
  shareButton?.addEventListener('click', handleShare);
  modeDailyButton?.addEventListener('click', () => {
    openDailyScreen();
  });
  dailyDrawConfirmButton?.addEventListener('click', () => {
    handleDailyPick(selectedDailyCardId);
  });
  dailyReshuffleButton?.addEventListener('click', reshuffleDailySpread);
  dailyShareButton?.addEventListener('click', handleDailyShare);
  dailyRedrawButton?.addEventListener('click', () => {
    openDailyScreen({
      topic: activeReadingTopic,
      horizon: activeReadingHorizon
    });
  });
  dailyRestartButton?.addEventListener('click', () => {
    resetView();
    modeDailyButton?.focus?.();
  });
  document.querySelectorAll('input[name="reading-topic"]').forEach((input) => {
    input?.addEventListener('change', (event) => {
      setReadingSelection(event.target.value, currentReadingHorizon);
    });
  });
  document.querySelectorAll('input[name="reading-horizon"]').forEach((input) => {
    input?.addEventListener('change', (event) => {
      setReadingSelection(currentReadingTopic, event.target.value);
    });
  });
  [birthYearInput, birthMonthInput, birthDayInput].forEach((input) => {
    input?.addEventListener('input', handleBirthFieldInput);
    input?.addEventListener('blur', handleBirthFieldBlur);
  });

  syncLandingReadingControls();
  bindProfileNavigation();
  bindDailySpreadDrag();
}

function initApp() {
  if (typeof document === 'undefined') {
    return;
  }

  initKakaoShare();
  initCoupangPartners();
  initKakaoAdfit();
  bindEvents();
  if (typeof window !== 'undefined' && window.location?.hash === '#daily') {
    openDailyScreen();
    return;
  }
  showScreen('landing');
  updateProfileSteps(0);
}

const exported = {
  parseBirthDate,
  normalizeBirthDateFields,
  sumDigits,
  reduceToBirthCard,
  getPersonaCard,
  getYearCard,
  getYearFlow,
  getCardContent,
  getRoleDescription,
  buildProfileRelationship,
  getProfileResultVisibility,
  getDetailedProfile,
  getCardImagePath,
  buildDeck,
  getDailyCardContent,
  shuffleDeck,
  getShareUrl,
  getShareText,
  getDailyShareText,
  getKakaoJavaScriptKey,
  getKakaoAdfitConfig,
  initKakaoAdfit,
  getCoupangPartnersConfig,
  initCoupangPartners,
  buildKakaoSharePayload,
  buildDailyKakaoSharePayload,
  formatBirthTrace,
  formatYearTrace,
  buildTarotProfile,
  shareProfile,
  shareDailyCard,
  handleShare,
  handleDailyShare,
  openDailyScreen,
  setReadingSelection,
  syncLandingReadingControls,
  normalizeReadingTopic,
  normalizeReadingHorizon,
  getReadingLabel,
  getReadingOneLine,
  getTopicReadingDetail,
  getTopicCheckQuestion,
  selectDailySpreadCard,
  handleDailyCardTap,
  reshuffleDailySpread,
  handleDailyPick,
  renderDailyCardSection,
  renderDailySpread,
  resetView,
  renderBirthCardSection,
  renderPersonaCardSection,
  renderProfileResultVisibility,
  renderDetailedProfileSection,
  resetProfileDetails,
  renderYearFlowSection
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = exported;
}

if (typeof window !== 'undefined') {
  window.tarotApp = exported;
}

if (typeof document !== 'undefined') {
  initApp();
}
