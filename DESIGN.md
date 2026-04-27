# Design System — Travel Project

> **Concept**: "Cloud Travel" — 하늘처럼 가볍고 깨끗한 여행 경험.
> Airbnb의 따뜻한 정보 구조 + Linear의 미니멀한 톤 + Coinbase의 신뢰감 있는 블루 + Apple의 시네마틱한 여백, 그 위에 3D 캐릭터의 친근함을 얹는다.

---

## 1. Brand Personality

- **Friendly but premium** — 친근하지만 싸구려처럼 보이지 않는다
- **Clean over decorative** — 장식보다 여백으로 말한다
- **Trust through clarity** — 복잡함을 줄이는 것이 신뢰의 시작
- **Playful in details** — 큰 구조는 진중하게, 디테일에서 미소 짓게

**Inspiration brands:**
- 정보 구조 & 카드 레이아웃 → Airbnb
- 미니멀한 톤 & 타이포 → Linear
- 신뢰감 있는 블루 & CTA → Coinbase
- 시네마틱한 히어로 & 여백 → Apple
- 마스코트 활용 → Duolingo, Headspace

---

## 2. Color Tokens

### Primary — Sky Blue Family
하늘색을 메인으로, 연한 톤부터 진한 톤까지 그라데이션으로 운영.

```
--sky-50:  #F0F9FF   (배경, 가장 옅은 강조)
--sky-100: #E0F2FE   (카드 배경, hover 영역)
--sky-200: #BAE6FD   (구분선, 부드러운 액센트)
--sky-300: #7DD3FC   (서브 텍스트 강조, 일러스트)
--sky-400: #38BDF8   (보조 CTA, 링크)
--sky-500: #0EA5E9   ★ 메인 브랜드 컬러
--sky-600: #0284C7   (Primary CTA, 강조 버튼)
--sky-700: #0369A1   (hover 상태, 진한 강조)
--sky-800: #075985   (헤더, 푸터)
--sky-900: #0C4A6E   (가장 진한 텍스트 액센트)
```

### Neutral — Soft Gray
흰색에 가까운 따뜻한 회색 운영. 차가운 회색 금지.

```
--white:    #FFFFFF
--gray-50:  #FAFAFA   (페이지 배경)
--gray-100: #F4F4F5   (섹션 구분)
--gray-200: #E4E4E7   (보더)
--gray-400: #A1A1AA   (placeholder)
--gray-600: #52525B   (보조 텍스트)
--gray-900: #18181B   (본문 텍스트)
```

### Semantic
```
--success: #10B981   (예약 완료, 가능 상태)
--warning: #F59E0B   (주의, 마감 임박)
--error:   #EF4444   (오류, 매진)
--info:    --sky-500
```

### Accent (액센트로만 절제해서 사용)
```
--coral:   #FB7185   (좋아요, 인기 표시)
--mint:    #6EE7B7   (자연/에코 여행 카테고리)
--peach:   #FED7AA   (선셋/리조트 카테고리)
```

---

## 3. Typography

### Font Family
```
--font-display: "Pretendard", "SF Pro Display", system-ui, sans-serif;
--font-body:    "Pretendard", "Inter", system-ui, sans-serif;
--font-mono:    "JetBrains Mono", monospace;
```

> 한국어 서비스라면 Pretendard, 영문 위주면 Inter를 메인으로.

### Scale (Linear 스타일 — 절제된 위계)
```
--text-xs:   12px / line-height 1.5  (캡션, 라벨)
--text-sm:   14px / line-height 1.5  (보조 텍스트)
--text-base: 16px / line-height 1.6  (본문)
--text-lg:   18px / line-height 1.5  (서브 헤딩)
--text-xl:   24px / line-height 1.4  (섹션 타이틀)
--text-2xl:  32px / line-height 1.3  (페이지 타이틀)
--text-3xl:  48px / line-height 1.15 (히어로 타이틀)
--text-4xl:  72px / line-height 1.05 (랜딩 메인)
```

### Weight
```
--font-regular:  400
--font-medium:   500   (UI 기본)
--font-semibold: 600   (헤딩)
--font-bold:     700   (히어로만)
```

### 타이포 원칙
- 헤드라인은 **굵고 크게**, 본문은 **얇고 차분하게** (Linear 룰)
- 한 화면에 폰트 사이즈는 4단계 이내로 제한
- letter-spacing: 큰 헤딩은 -0.02em (Apple 스타일)

---

## 4. Spacing & Layout

### Spacing Scale (4px 베이스)
```
--space-1:  4px
--space-2:  8px
--space-3:  12px
--space-4:  16px
--space-5:  20px
--space-6:  24px
--space-8:  32px
--space-10: 40px
--space-12: 48px
--space-16: 64px
--space-20: 80px
--space-24: 96px   (섹션 사이)
--space-32: 128px  (랜딩 섹션 대블록)
```

### Container
```
--container-sm: 640px
--container-md: 768px
--container-lg: 1024px
--container-xl: 1280px  ★ 메인
--container-2xl: 1440px (랜딩 풀폭)
```

### 여백 원칙 (Apple/Vercel 스타일)
- **여백을 두려워하지 말 것.** 컴포넌트끼리 80~128px 간격이 기본
- 카드 내부 패딩은 24px 이상
- 모바일에서도 좌우 패딩 20px 이상 확보

---

## 5. Border & Radius

```
--radius-sm:   8px    (작은 태그, 칩)
--radius-md:   12px   (입력 필드, 작은 카드)
--radius-lg:   16px   ★ 기본 카드
--radius-xl:   24px   (큰 카드, 모달)
--radius-2xl:  32px   (히어로 이미지, 대형 컨테이너)
--radius-full: 9999px (버튼, 아바타)
```

### Border
```
--border-default: 1px solid var(--gray-200)
--border-focus:   2px solid var(--sky-500)
--border-card:    1px solid rgba(186, 230, 253, 0.4)  /* sky-200 투명 */
```

---

## 6. Shadow (부드럽고 푸른 기운)

```
--shadow-sm:   0 1px 2px rgba(14, 165, 233, 0.05)
--shadow-md:   0 4px 12px rgba(14, 165, 233, 0.08)
--shadow-lg:   0 12px 32px rgba(14, 165, 233, 0.12)
--shadow-xl:   0 24px 48px rgba(14, 165, 233, 0.16)
--shadow-glow: 0 0 40px rgba(56, 189, 248, 0.25)  /* 호버 시 글로우 */
```

> 회색 그림자 대신 **메인 컬러 톤이 살짝 섞인 그림자**를 쓴다. 이게 "구름 위에 떠있는 느낌"의 핵심.

---

## 7. Components

### Buttons
**Primary**: `bg-sky-600`, `text-white`, `radius-full`, `padding 12px 24px`, hover 시 `bg-sky-700` + 살짝 위로 떠오름 (-1px translateY)
**Secondary**: `bg-white`, `border 1px solid sky-200`, `text-sky-700`, hover 시 `bg-sky-50`
**Ghost**: `bg-transparent`, `text-sky-600`, hover 시 `bg-sky-50`

### Cards (Airbnb 스타일)
- `radius-lg` 또는 `radius-xl`
- `bg-white` 또는 `bg-sky-50`
- `shadow-md` 기본, hover 시 `shadow-lg` + 2px 위로
- 이미지 비율은 4:3 또는 3:2 (여행 사진은 가로형이 잘 어울림)
- 이미지는 카드의 둥근 모서리를 따라 클립

### Input Fields
- `bg-white`, `border 1px solid gray-200`, `radius-md`, `padding 12px 16px`
- focus 시 `border-sky-500` + `shadow-glow`
- placeholder는 `text-gray-400`

### Search Bar (메인 검색 — Airbnb처럼 핵심 요소)
- 큰 가로 바, `radius-full`
- 4개 영역으로 분할: 어디로 / 언제 / 며칠 / 인원
- 각 영역 클릭 시 부드럽게 확장
- 우측에 동그란 검색 버튼 (`bg-sky-600`, 흰 아이콘)

### Tags / Chips
- `radius-full`, `padding 6px 12px`, `text-xs`, `font-medium`
- 카테고리별 컬러: 자연=mint, 도시=sky-500, 휴양=peach

---

## 8. Iconography

- **라이브러리**: Lucide Icons (얇고 깔끔, Linear와 같은 결)
- **크기**: 16 / 20 / 24px
- **굵기**: stroke-width 1.5px 통일
- 컬러는 텍스트 컬러를 따라감 (currentColor)

---

## 9. 3D Mascot Characters

### 컨셉
귀여운 3D 블렌더 스타일 동물 마스코트들. 각 캐릭터는 여행의 한 측면을 담당하는 "여행 친구".

### 캐릭터 가이드
- **스타일**: Low-poly, 둥글둥글한 실루엣, 부드러운 그림자
- **렌더링**: 매트한 표면, 약간의 SSS(서브서피스 스캐터링)로 따뜻함
- **컬러**: 메인 컬러(sky 계열)와 어울리는 파스텔 톤
- **표정**: 단순하지만 감정이 분명함 (점 두 개 눈 + 단순한 입)
- **포즈**: 정적이지만 살아있는 느낌. 약간 기울이거나 한쪽 발을 든 자세

### 캐릭터 후보 (여행 컨셉)
- 🐻‍❄️ **북극곰** — 추운 지역/스키 여행 가이드
- 🦊 **여우** — 도시 탐험 가이드
- 🦦 **수달** — 바다/리조트 가이드
- 🦉 **부엉이** — 야간 여행/일정 추천
- 🐢 **거북이** — 느린 여행/장기 체류

### 사용 패턴
- 히어로 섹션: 큰 마스코트 1마리 (300px+)
- 빈 상태(empty state): 작은 마스코트 + 위트 있는 한 마디
- 로딩: 마스코트가 살짝 흔들리는 애니메이션
- 카테고리 카드: 작은 마스코트 아이콘으로 구분

### 리소스
- **threedee.design** — 유료, 리깅 완료된 마스코트 5종 (Blender 소스 포함)
- **Sketchfab Mascot 컬렉션** — 무료/유료 혼재
- **Spline** — 웹에서 바로 3D 인터랙션 추가 가능
- **AI 생성**: Meshy, Luma AI로 텍스트→3D 모델 생성 후 Blender 보정

---

## 10. Imagery

### 사진 스타일
- **자연광 위주**, 인공적인 보정 최소화
- **톤**: 약간 차갑고 산뜻하게 (sky 계열과 조화)
- **구도**: 광활한 풍경 또는 사람의 뒷모습 (Airbnb 스타일)
- **금지**: 스톡사진 같은 어색한 미소, 과한 채도

### 일러스트 스타일
- 3D 마스코트 외에는 일러스트 거의 사용 안 함
- 사용한다면 단색 라인 일러스트 (Linear 스타일)

---

## 11. Motion

### 원칙
- **부드럽고 자연스럽게.** 빠르게 튕기는 모션 금지
- **Easing**: `cubic-bezier(0.32, 0.72, 0, 1)` (자연스러운 가속/감속)
- **Duration**: 200~400ms 기본, 800ms 이상은 히어로/페이지 전환만

### 마이크로 인터랙션
- 카드 hover: 200ms, -2px translateY + shadow 증가
- 버튼 hover: 150ms, 색상 darken
- 페이지 전환: 400ms, fade + 살짝 슬라이드 업

---

## 12. Sample Layouts

### Landing Hero
```
[좌측 60%]
  - 헤드라인: "구름 위 같은 여행을 시작하세요" (text-3xl, font-bold, gray-900)
  - 서브: "복잡한 예약은 그만, 단순하게 떠나세요" (text-lg, gray-600)
  - CTA: Primary 버튼 "여행 찾기" + Ghost 버튼 "둘러보기"

[우측 40%]
  - 큰 3D 마스코트 (수달이 캐리어 끌고 가는 포즈)
  - 배경에 부드러운 sky-100 원형 그라데이션
```

### Search Result Card
```
- 이미지 (3:2 비율, radius-lg로 클립)
- 위치 + 평점 (text-sm, font-medium)
- 한 줄 설명 (text-base, gray-600)
- 가격 (text-lg, font-semibold, gray-900)
- 태그 (mint/sky/peach 중 카테고리별)
```

---

## 13. ⚠️ 절대 하지 말 것

- ❌ **차가운 회색 사용 금지** (#666 같은 거. 항상 약간 푸른 기 도는 회색)
- ❌ **순수 검정(#000) 사용 금지** (gray-900까지만)
- ❌ **Drop shadow에 검정 사용 금지** (항상 sky 톤이 섞인 그림자)
- ❌ **그라데이션 남발 금지** (히어로 배경 1~2곳에만)
- ❌ **이모지를 UI 아이콘으로 사용 금지** (Lucide만)
- ❌ **3D 캐릭터를 너무 많이 노출하지 말 것** (한 페이지 1~2마리)
- ❌ **타이포 굵기 4단계 초과 금지**
- ❌ **둥근 모서리 8px 미만 금지** (날카로운 모서리는 본 디자인과 안 맞음)
