# Trip Note — 아키텍처

> 최종 업데이트: 2026-04-26
> 본 문서는 현재 백엔드 코드(`Desktop/trip-note-backend`)와 노션 기획서를 기준으로 정리된 것이며, 모노레포 이전 후 본 레포 내부 경로로 갱신될 예정.

---

## 1. 기술 스택

### 백엔드 (구현됨, 이전 예정)

| 항목 | 선택 | 비고 |
|---|---|---|
| 언어 | TypeScript 5.9 | strict mode |
| 런타임 | Node.js | |
| 프레임워크 | Express 5 | |
| ORM | TypeORM 0.3 | decorator 기반, `synchronize: true` (개발용) |
| DB | PostgreSQL (Supabase 호스팅) | `timestamptz`, soft delete 사용 |
| 캐시 | Redis (ioredis) | 구현 안 됨, 코드만 있음 (`// import './redis'`) |
| 인증 | JWT + bcrypt | accessToken 7일, OAuth: Google/Kakao/Naver |
| 파일 스토리지 | AWS S3 | `@aws-sdk/client-s3` + multer |
| 외부 API | Google Places API v1 | `searchNearby` + FieldMask 사용 |
| 검증 | class-validator + class-transformer | (DTO에서 활용 예정) |
| 빌드 | tsc | |
| 개발 실행 | ts-node --transpile-only | |
| 호스팅 | Render (검토) | |

### 프론트엔드 (미시작, 노션 기준)

| 항목 | 선택 | 비고 |
|---|---|---|
| 언어 | TypeScript | |
| 프레임워크 | React | |
| 빌드 | Vite | |
| 서버 상태 | TanStack Query (React Query) | |
| 클라이언트 상태 | Zustand 또는 Context | 미정 |
| 호스팅 | Vercel 또는 Render | 미정 |

### 인프라/공통

- 패키지 매니저: **npm workspaces** (Node 20.10.0 환경 호환)
- 컨테이너: Docker (선택, 운영 단계에서 검토)
- 형상 관리: GitHub
- CI/CD: 미정 (Phase 4)
- 모니터링: 미정 (Phase 4)

---

## 2. 모노레포 구조 (현행)

```
Trip_note/
├── apps/
│   ├── backend/          # @trip-note/backend (Express + TypeORM)
│   └── frontend/         # @trip-note/frontend (React + Vite)
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   └── TASKS.md
├── .env.example          # 백엔드 환경 변수 명세
├── .gitignore
├── package.json          # 루트 (workspaces 정의)
├── README.md
└── CLAUDE.md
```

**스크립트** (루트에서):
- `npm install` — 모든 워크스페이스 의존성 설치
- `npm run dev:backend` — 백엔드 개발 서버
- `npm run dev:frontend` — 프론트엔드 개발 서버
- `npm run build:backend` / `npm run build:frontend` — 빌드

---

## 3. 백엔드 폴더 구조 (현행)

```
src/
├── app.ts                    # Express 부트스트랩
├── data-source.ts            # TypeORM DataSource 설정
├── redis.ts                  # Redis 클라이언트 (현재 비활성)
├── config/                   # AWS S3 클라이언트 등 외부 SDK 설정
├── constants/                # USER_ROLE, FIELD_MASK 등 상수
├── controllers/              # HTTP 요청 핸들러
├── services/                 # 비즈니스 로직
├── repositories/             # (현재 비어있음, TypeORM repo 직접 사용 중)
├── entities/                 # TypeORM 엔티티
├── dto/                      # request/response DTO (현재 비어있음)
├── middlewares/              # auth, response, validation
├── routes/                   # Express 라우터
├── jobs/                     # 데이터 인제스트 스크립트 (Google Places)
├── types/                    # 공용 타입 선언
└── utils/                    # ApiResponse, CustomError 등
```

**계층**: `route → controller → service → repository (또는 typeorm repo)` 순서로 의존. 컨트롤러는 입력 검증·응답, 서비스는 비즈니스 로직, 엔티티는 영속성에만 관여.

---

## 4. 도메인 모델

### 4.1 현재 구현된 엔티티

| 엔티티 | 테이블 | 핵심 필드 | 비고 |
|---|---|---|---|
| User | `users` | email, password, nickname, provider, role, profileImage | OAuth: provider+providerId |
| Country | `countries` | id (PK 직접), name | 어드민이 등록 |
| City | `cities` | id (PK 직접), countryId, name | 어드민이 등록 |
| Schedule | `schedules` | userId, countryId, title, content, startDate, endDate, memberInfos (JSON) | 멤버는 현재 JSON 컬럼 (정규화 필요) |
| FoodPlace | `food_places` | placeId (Google), countryId, cityId, 30+ 컬럼 | Google Places 응답을 평탄화. **Place와 별도** (마이그레이션 검토 필요) |
| **Place** | `places` | userId, cityId, title, content(HTML), category, type, isPublic, isPublished, latitude, longitude, thumbnailImageId | 어드민/유저 작성 통합. type으로 PUBLIC/PRIVATE 구분 |
| **PlaceImage** | `place_images` | placeId, s3Key, originalFilename, fileSize, mimeType | Place와 cascade 삭제. 본문 임베드 `{{IMAGE:imageId}}` |
| **Plan** | `plans` | scheduleId, placeId, memo, date, time, priority | Plan 1행 = 카드 1개. Day는 `date`로 구분 (단일 테이블 모델) |

### 4.2 미구현 도메인 (예정 — 결정 완료)

| 엔티티 | 테이블 | 설계 |
|---|---|---|
| **Schedule** (변경) | `schedules` | `userId` → **`ownerId`** 리네임. 위임 가능 (현재 owner 추적) |
| **ScheduleMember** | `schedule_members` | scheduleId, userId. **owner 제외 멤버만**. role 컬럼 없음 |
| **PlaceLike** | `place_likes` | userId, placeId. UNIQUE(userId, placeId) |
| **ScheduleLike** | `schedule_likes` | userId, scheduleId. UNIQUE(userId, scheduleId) |
| **Comment** | `comments` | userId, targetType(`'place'`/`'schedule'`), targetId, content, photos[] |

> 💡 **권한 모델** (Schedule)
> - **Owner**: `Schedule.ownerId === userId`. 스케쥴 삭제, 멤버 관리, owner 위임
> - **Member**: `schedule_members`에 등록. Plan 조회/추가/수정/삭제
> - 권한 가드: `assertOwner()`, `assertOwnerOrMember()` 헬퍼로 일원화

### 4.3 ERD

원본: https://www.erdcloud.com/d/HCwTZvxB6mu6BTRHM

---

## 5. API 컨벤션

### 5.1 응답 포맷

전 응답이 `responseMiddleware`를 통과해 표준화됨.

```ts
// 성공
res.success(data, message?)   // 200, { code, message, data }
res.created(data, message?)   // 201

// 실패
res.error(400, '메시지')                            // case 1
res.error({ code, message, e })                    // case 2
res.error(e)                                        // case 3, e가 CustomError면 statusCode 활용
```

응답 본문:
```json
{
  "code": 200,
  "message": "success",
  "data": { ... }
}
```

### 5.2 인증

- `Authorization: Bearer <token>` 헤더
- `authMiddleware`가 모든 라우터 앞에서 토큰 디코딩 → `req.user`에 주입
- 토큰 없으면 `req.user = undefined` (선택적 인증)
- 토큰 있는데 invalid면 `401`
- 권한 체크는 컨트롤러에서 `req.user`를 보고 직접 (`role !== USER_ROLE.ADMIN`)

### 5.3 에러

- `CustomError` 클래스로 statusCode + message 들고 throw
- ORM/외부 API 에러는 일반 `Error` → `ApiResponse.error`가 500 처리, 메시지는 숨기고 기본 메시지 사용
- 클라이언트에 내부 에러 메시지 노출 금지

---

## 6. 데이터 처리 패턴

### 6.1 Soft Delete

모든 도메인 엔티티에 `deletedAt: Date | null`. TypeORM `@DeleteDateColumn`. 조회 시 `deletedAt IS NULL` 자동 필터링은 안 쓰고, 컨트롤러에서 명시적으로 체크하는 편.

### 6.2 Timestamps

- `createdAt`, `updatedAt`은 `timestamptz` (timezone-aware)
- 클라이언트에서 날짜는 epoch ms (number) 로 받음 → 서버에서 Date로 변환 (예: Schedule)

### 6.3 외부 데이터 인제스트 (Google Places)

`src/jobs/googlePlacesIngest.ts`:
- Google Places API v1 (`searchNearby`)
- FieldMask로 필요한 필드만 요청 (요금 절감)
- 5xx/429 에러는 지수 백오프 재시도 (최대 4회)
- `placeId`로 upsert (`orUpdate` + `skipUpdateIfNoValuesChanged`)
- 페이지 사이 1.2초 sleep (rate limit 회피)

### 6.4 파일 업로드

- multer로 메모리에 받음
- `s3.service.ts`에서 S3에 PUT
- DB에는 S3 URL만 저장

---

## 7. 보안

- 비밀번호: bcrypt rounds 10
- JWT secret, OAuth 시크릿, DB 자격증명, AWS 키, Google API 키는 모두 `.env`
- `.env` gitignore 처리됨 ✅
- SQL: TypeORM ORM 경유, raw concat 없음
- Supabase: SSL `rejectUnauthorized: false` (Supabase 정책상 필요)
- 운영 단계 보완 필요:
  - JWT refresh token 도입
  - rate limiting (express-rate-limit)
  - helmet
  - CORS 정책

---

## 8. 코드 컨벤션

### 8.1 TypeScript

- `strict: true`
- target ES2020 / module CommonJS
- decorator 활성화 (TypeORM)

### 8.2 Prettier

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "bracketSpacing": true,
  "arrowParens": "always"
}
```

### 8.3 네이밍

- DB 컬럼: `snake_case` (예: `user_id`, `created_at`) — TypeORM `@Column({ name: '...' })`로 매핑
- TS 변수/필드: `camelCase`
- 상수: `UPPER_SNAKE_CASE` (예: `USER_ROLE`, `MEMBER_INFO`)
- Boolean: `is/has/can/should` 접두사

### 8.4 Git

- 브랜치 전략: `main` ← `dev` ← `feature/*` (PR 기반)
- 커밋 컨벤션: Conventional Commits prefix (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:`)
- 커밋 메시지는 한국어
- PR 리뷰: CodeRabbit + 사람 리뷰

---

## 9. 알려진 부채 (Tech Debt)

| 항목 | 영향 | 해결 우선순위 |
|---|---|---|
| `synchronize: true` 운영 환경 위험 | High | 마이그레이션 도입 (typeorm-migrations) — [TASKS 1.8](TASKS.md) |
| `repositories/` 비어있음, TypeORM repo 직접 사용 | Medium | 도메인 별 repository 추출 (테스트성) |
| Schedule.memberInfos가 JSON | High | `schedule_members` 정규화 + `Schedule.userId → ownerId` 리네임 — [TASKS 2.1](TASKS.md) |
| FoodPlace와 Place 별도 존재 | Medium | Google Places 적재용 `food_places`와 `places` 통합 마이그레이션 검토 — [TASKS 1.2](TASKS.md) |
| `// import './redis'` 비활성 | Low | 캐시·세션 도입 시점에 활성화 |
| 테스트 코드 0개 | Medium | 핵심 서비스부터 단위 테스트 추가 |
| Place 리스트 API 페이지네이션 없음 | Low | 데이터 늘어나면 cursor 기반 추가 — [TASKS 1.3](TASKS.md) |

---

## 10. 주요 기술 결정 (ADR 요약)

각 결정의 상세 비교는 [TASKS.md "결정됨"](TASKS.md#-결정됨-2026-04-26) 섹션 참고.

| 영역 | 결정 | 핵심 이유 |
|---|---|---|
| Place 일반화 | 단일 `places` 테이블 + `category` 컬럼 | 식당/관광지/액티비티가 90% 같은 속성. 테이블 분리 비용 > 이득 |
| Schedule 권한 | Owner / Member 2단계 + `Schedule.ownerId` (위임 가능) | 단순한 모델. 위임도 ownerId UPDATE 한 번이면 됨 |
| Like 모델 | 분리 (`place_likes`, `schedule_likes`) | FK 무결성 + 인덱스 효율 + 마이페이지 UI 자연스러움. 폴리모픽 안티패턴 회피 |
| 거리 계산 | 프론트 + Haversine으로 시작 | 카드 순서가 자주 바뀜 → 서버 왕복 비효율. 정확도 필요 시 Distance Matrix API로 업그레이드 |
| PDF 생성 | `@react-pdf/renderer` (클라이언트) | 서버 부담 0, React 컴포넌트로 작성 가능, 활발한 유지보수 |
| 인증 | JWT 단일 토큰 7일 | MVP 단순화. Phase 4에서 refresh 도입 |
| 파일 저장 | AWS S3 + multer 메모리 파싱 | 서버 디스크 비사용 (Render 호환) |
| 외부 데이터 수집 | Google Places API + 배치 인제스트 | 사용자 요청마다 호출 X, 큐레이션 사전 적재 |

---

## 11. 외부 의존성 다이어그램

```
[Browser/React]
     │ HTTPS
     ▼
[Express API (Render)]
     │
     ├─→ [Supabase PostgreSQL]      ← 본 데이터
     ├─→ [AWS S3]                    ← 이미지·파일
     ├─→ [Google OAuth / Kakao / Naver]   ← 로그인
     ├─→ [Google Places API]         ← 장소 데이터 인제스트 (배치)
     └─→ [Redis (예정)]              ← 캐시·세션
```
