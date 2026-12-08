# 콘텐츠 모델

관련 문서: [content-writing-guide.md](./content-writing-guide.md), [content-cards.md](./content-cards.md), [ui-ux-spec.md](./ui-ux-spec.md)

## 1. 목적

- 카드 설명 데이터를 UI에서 일관되게 렌더링하기 위한 구조를 정의한다.
- 탄생/페르소나 카드의 공통 상징과 역할별 프로필 설명을 분리한다.
- 일반 카드 해석과 연도 카드 전용 흐름 해석을 분리한다.
- 현재 정적 웹 구조에서도 바로 사용할 수 있어야 한다.

## 2. 카드 데이터 구조

```js
{
  canonicalNumber: 8,
  displayNumber: "8",
  name: "힘",
  englishName: "Strength",
  keywords: ["인내", "내면의 힘", "조절", "회복력"],
  symbolismDescription: "그림에서 직접 확인되는 장면 설명",
  symbolismInterpretation: "그 장면이 카드 의미로 이어지는 이유",
  profileDescription: "역할별 문구가 없을 때 사용할 공통 설명",
  roleDescriptions: {
    birth: "내 중심 성향으로 읽는 설명",
    persona: "사회적 인상으로 읽는 설명"
  },
  yearFlowDescription: "연도 카드에서만 사용하는 흐름 해석"
}
```

## 3. 필드 설명

- `canonicalNumber`: 내부 저장 기준 번호. 바보 카드는 `0`.
- `displayNumber`: UI 노출 문자열. 바보 카드는 `0/22`.
- `name`, `englishName`: 한국어 카드명과 보조 영어명.
- `keywords`: 기본 의미에 사용하는 짧은 키워드 3~5개.
- `tagline`: 카드 성향을 압축한 한 줄 정체성.
- `symbolismDescription`: Rider-Waite-Smith 계열 이미지에서 실제로 확인되는 주요 장면과 상징의 개수·위치·의미.
- `symbolismInterpretation`: 앞의 요소가 카드 의미와 성향 해석으로 이어지는 이유.
- `profileDescription`: `그래서 어떤 사람인가`에 사용하는 공통 성향 설명이자 예외 상황 fallback.
- `strengthDescription`, `shadowDescription`: 성향이 자원으로 작동할 때의 강점과 과해질 때의 부담.
- `relationshipDescription`, `workStyleDescription`: 관계와 일에서 드러나는 경향.
- `growthPointDescription`: 사용자가 선택할 수 있는 균형점.
- `roleDescriptions.birth`: 탄생카드로 읽을 때의 중심 욕구와 성향. 0~21에 보관하되 현재 계산 결과에서는 1~9만 사용한다.
- `roleDescriptions.persona`: 사회적 인상, 맡기 쉬운 역할, 그 이미지의 부담. 모든 카드가 다른 생년월일에서 페르소나가 될 수 있으므로 0~21 전체에 제공한다.
- `yearFlowDescription`: 작년/올해/내년 영역에서만 사용하는 흐름형 해석.

## 4. 카드 타입 설명

```js
{
  birth: {
    title: "탄생카드",
    definition: "탄생카드는 내가 타고난 중심 성향을 의미합니다."
  },
  persona: {
    title: "페르소나 카드",
    definition: "페르소나 카드는 사회 속에서 드러나는 나의 얼굴을 의미합니다."
  }
}
```

## 5. 프로필 합성 모델

```js
{
  birthCard,
  personaCard,
  personaNumber,
  hasPersona,
  years
}
```

- 별도 페르소나가 있으면 `personaCard`는 해당 카드이고 `hasPersona`는 `true`다.
- 별도 페르소나가 없으면 `personaNumber`와 `personaCard`는 `null`, `hasPersona`는 `false`다.
- 페르소나가 없을 때 UI는 페르소나 슬라이드, 단계 탐색, 스와이프 안내를 숨긴다.
- 페르소나가 있을 때만 관계 합성 결과인 `badge`, 두 카드 label, `description`을 만든다.
- 관계 배지는 `내 중심이 다른 모습으로 표현돼요`를 사용한다.

## 6. 실제 렌더링 위치

### 결과 스와이프 카드

- 카드 번호: `displayNumber`
- 카드명: `name`
- 카드 타입 설명: `APP_COPY.birth/persona.definition`
- 한 줄 정체성: `tagline`
- 그래서 어떤 사람인가: `profileDescription` (탄생카드에서만 노출)
- 기본 의미: `keywords.join(', ')`
- 그림 속 상징: `symbolismDescription`
- 왜 이렇게 읽을까요?: `symbolismInterpretation`
- 내 중심에서 나타나는 모습: `roleDescriptions.birth`
- 다른 사람에게 보이는 모습: `roleDescriptions.persona`

### 상세 프로필

- 강점과 그림자: `strengthDescription`, `shadowDescription`
- 관계와 일: `relationshipDescription`, `workStyleDescription`
- 성장 포인트: `growthPointDescription`
- 상세 프로필은 탄생카드 데이터를 기준으로 한 번만 렌더링한다.

### 연도별 흐름

- 카드명: `name`
- 해석 문장: `yearFlowDescription`
- 현재 연도 카드만 별도 스타일링

### 오늘의 운세 (78장)

- 메이저 22장(`data/card-content.js`)과 마이너 56장(`data/minor-arcana-content.js`) 모두 `keywords`, `symbolismDescription`, `dailyMessage`, `dailyAdvice`를 가지며, 메이저 카드는 `symbolismInterpretation`을 함께 연결해 그림 속 상징과 해석 의미를 함께 보여준다.
- 정방향만 사용한다. 결과는 한 줄 흐름, 카드 그림, 접힌 상세 해석 순서로 보여준다.
- 오늘의 운세는 `dailyAdvice`를 한 줄 흐름으로 쓰고, 상세에서는 카드의 일반 해석과 오늘의 메시지를 함께 보여준다. 연애운·재물운·현재 상황은 `data/topic-readings.js`의 한 줄 문장과 `data/topic-details.js`의 카드·주제별 상세 해석을 사용한다.
- 지금·3개월·6개월은 돌아볼 범위다. 기간에 맞춘 점검 질문을 제공하며, 특정 사건이나 수익을 단정하지 않는다.

## 7. 데이터 관리 원칙

- 런타임 single source of truth는 메이저 `data/card-content.js`, 마이너 `data/minor-arcana-content.js`다.
- 사람이 검토하는 원문은 `docs/content-cards.md` 및 `docs/content-daily-cards.md`와 함께 유지한다.
- 카드 텍스트를 바꾸면 데이터 파일과 문서를 같은 변경에서 동기화한다.
- 정적 사이트이므로 번들러나 fetch 없이 전역 객체와 CommonJS 호환 형태를 유지한다.
