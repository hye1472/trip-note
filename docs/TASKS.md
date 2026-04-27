# Trip Note — 작업 체크리스트

> 최종 업데이트: 2026-04-26
> 한 작업 단위 = 약 **2~4시간**. 더 크면 쪼개고, 너무 작으면 합칠 것.
> 우선순위는 [PRD](./PRD.md)의 Phase를 따른다.

범례
- `[ ]` 미시작 / `[~]` 진행중 / `[x]` 완료
- 🟢 해야 함 / 🟡 검토·결정 필요 / 🔴 블로커
- ⏱️ 예상 소요시간 (시간)

---

## Phase 0 — 모노레포 셋업 & 기존 백엔드 이전

> 본격 개발 들어가기 전 1회성 정비.

- [x] **0.1** 루트 `package.json` + npm workspaces 셋업 (pnpm 대신 npm — Node 20.10.0 호환)
- [x] **0.2** 기존 `Desktop/trip-note-backend` → `apps/backend/`로 단순 복사 (git history 미보존)
- [x] **0.3** `apps/backend/` 패키지 정리 (`name: @trip-note/backend`, `private: true`)
- [x] **0.4** `apps/frontend/` Vite + React + TS 직접 셋업 (`@trip-note/frontend`)
- [x] **0.5** 루트 README.md, 루트 통합 `.gitignore` 작성
- [x] **0.6** `.env.example` 작성 (DB/JWT/OAuth/AWS/Google API 키 명세, 루트 위치)
- [x] **0.7** 백엔드 dotenv 로딩을 모노레포 루트 `.env`로 변경 (`app.ts`, `data-source.ts`)
- [ ] **0.8** GitHub 레포 연결 + `dev` 브랜치 생성, 브랜치 보호 규칙 ⏱️ 30m (사용자 작업)
- [x] **0.9** CodeRabbit 설정 — 기존 `.coderabbit.yaml` backend 루트에 존재
- [ ] **0.10** `npm install` 후 backend dev 실행 검증 (`.env` 채우기 필요)
- [ ] **0.11** `npm run dev:frontend` 실행 검증 (Vite 서버)

---

## Phase 1 — MVP 핵심 (메인 화면 + 장소 노출)

### 백엔드

#### 이미 완료 ✅

- [x] 1.0a 인증 (이메일 가입·로그인 + Google/Kakao/Naver OAuth, JWT)
- [x] 1.0b 사용자 프로필 (조회·수정)
- [x] 1.0c Country / City CRUD (어드민) + 조회 (유저)
- [x] 1.0d Google Places 인제스트 파이프라인 (`googlePlacesIngest.ts`)
- [x] 1.0e **Place 도메인 완성** — `places.entity.ts` (category·type·isPublic·isPublished·thumbnailImageId), [PlaceCategory enum 10종](apps/backend/src/types/place.type.ts), [PlaceType enum (PUBLIC=어드민/PRIVATE=유저)](apps/backend/src/types/place.type.ts)
- [x] 1.0f **PlaceImage 엔티티 + S3 업로드** — cascade 삭제, 본문 임베드 (`{{IMAGE:imageId}}` 패턴)
- [x] 1.0g **Place CRUD API**
  - `GET /api/places` (로그인: 어드민 공개 + 내 장소 / 비로그인: 어드민 공개)
  - `GET /api/places/:placeId` (상세, 권한 체크)
  - `POST /api/places` (빈 레코드 생성, 임시저장)
  - `PUT /api/places/:placeId` (본인만)
  - `DELETE /api/places/:placeId` (본인 또는 어드민)
  - `PUT /api/admin/places/:placeId` (어드민 전용)
- [x] 1.0h **이미지 업로드 API** — `POST /api/places/:placeId/images` (multer + S3), `DELETE /api/images/:imageId`
- [x] 1.0i **입력 검증 DTO 도입** — `CreatePlaceRequest`, `UpdatePlaceRequest`, `CreatePlaceResponse` (class-validator + class-transformer)

#### 해야 할 것

- [x] **1.1** ✅ Place 단일 테이블 + category 컬럼 결정
- [ ] **1.2** **레거시 정리** ⏱️ 1h
  - [x] `apps/backend/src/entities/place.entity.ts` 삭제 (dead code, 2026-04-27 처리)
  - [ ] 🟡 `FoodPlace` 엔티티 (`food_places` 테이블) — Google Places ingest 적재용으로 여전히 사용 중. Place로 통합 마이그레이션 vs 별도 테이블 유지 결정
- [ ] **1.3** Place 조회 API 보강 ⏱️ 3h
  - [x] `GET /api/places` (필터 없음, 단순 조회만)
  - [x] `GET /api/places/:placeId`
  - [ ] **추가**: `countryId`/`cityId`/`category` 필터 + cursor 페이지네이션 (현재는 전체 조회)
- [ ] **1.4** 메인 홈 큐레이션 API
  - [ ] `GET /home/popular?countryId=...` (찜 횟수 기반 인기 장소) ⏱️ 3h
    - 🔴 의존: Like 테이블 (Phase 3) → 임시로 reviewCount/rating 정렬로 시작
  - [ ] `GET /home/personalized` (로그인 유저 기반 추천) ⏱️ 3h
    - 🔴 의존: 유저의 여행 계획 국가 추출 → Schedule 활용
- [x] **1.5** ✅ Place 어드민 CRUD API
- [x] **1.6** ✅ 사진 업로드 API (Place 한정. 댓글 사진은 Phase 3에서 재사용)
- [x] **1.7** ✅ 입력 검증 DTO (Place 완료, Schedule·Plan은 Phase 2에서)
- [ ] **1.8** 운영 안전장치 — TypeORM `synchronize: false` + 마이그레이션 도입 ⏱️ 4h
  - 🔴 운영 배포 전 필수
- [ ] **1.9** 임시저장 정리 크론잡 — `isPublished=false`인 Place 7일 후 자동 삭제 ⏱️ 3h

### 프론트엔드

- [ ] **1.F1** 라우팅 + 레이아웃 + 디자인 시스템 토큰 ⏱️ 4h
- [ ] **1.F2** API 클라이언트 (axios + React Query 셋업) ⏱️ 2h
- [ ] **1.F3** 로그인 페이지 (이메일 + SNS 4종) ⏱️ 4h
- [ ] **1.F4** 메인 홈 화면 (국가별 카드 그리드) ⏱️ 4h
- [ ] **1.F5** 국가 → 도시 → 장소 리스트 화면 ⏱️ 4h
- [ ] **1.F6** 장소 상세 페이지 ⏱️ 4h
- [ ] **1.F7** 마이페이지 (프로필 조회/수정) ⏱️ 3h

### Phase 1 마일스톤

- 🎯 비로그인 유저가 메인에서 큐레이션 장소를 둘러보고 상세까지 볼 수 있음
- 🎯 로그인 유저가 본인 프로필을 관리할 수 있음

---

## Phase 2 — 여행 계획 (MVP 마무리)

### 백엔드

#### 이미 완료 ✅

- [x] 2.0a Schedule 기본 CRUD (조회·생성·수정·삭제)
- [x] 2.0b **Plan 엔티티** (`plans.entity.ts`) — `scheduleId, placeId, memo, date, time, priority` 컬럼 존재
  - ⚠️ 주의: PRD 원안(2.3에서 `plans` + `plan_cards` 2단)과 다른 **단일 테이블 모델** (Plan 1행 = 카드 1개, Day는 `date`로 구분). 결정사항 표 참고
- [x] 2.0c **"내 장소" 통합 모델** — Place 테이블의 `type: PlaceType` 컬럼으로 PUBLIC(어드민)/PRIVATE(유저) 구분 (별도 테이블 없음, 깔끔한 처리)

#### 해야 할 것

- [ ] **2.1** Schedule 스키마 변경 + Member 정규화 ⏱️ 5h
  - `Schedule.userId` → `Schedule.ownerId`로 컬럼 리네임 (의미: 현재 owner)
  - `schedule_members(scheduleId, userId)` 테이블 신규 (owner 제외)
  - 기존 `memberInfos` JSON → `schedule_members` 변환 스크립트
  - 마이그레이션 + 롤백 스크립트
- [ ] **2.2** Schedule Member API (Owner/Member 2단계 모델)
  - [ ] 멤버 초대 `POST /schedules/:id/members` (Owner만) ⏱️ 2h
  - [ ] 멤버 제거 `DELETE /schedules/:id/members/:userId` (Owner만) ⏱️ 1h
  - [ ] **Owner 위임** `PATCH /schedules/:id/owner { newOwnerId }` (Owner만) ⏱️ 3h
    - 트랜잭션: ① newOwnerId가 멤버인지 검증 → ② 멤버 테이블에서 제거 → ③ 기존 owner 멤버로 강등(INSERT) → ④ `ownerId` 업데이트
  - [ ] 권한 가드 헬퍼 — `assertOwner(scheduleId, userId)`, `assertOwnerOrMember(scheduleId, userId)` ⏱️ 2h
- [ ] **2.3** 🟡 Plan 모델 결정 — **현행 단일 테이블** vs **PRD 원안(`plans` + `plan_cards`)** ⏱️ 검토 1h
  - 현행 장점: 단순, 이미 구현됨
  - 원안 장점: Day별 메타데이터(예: Day 제목·날씨·메모) 분리 가능
  - **권장: 현행 유지** (Day 메타데이터 필요해지면 그때 분리)
- [ ] **2.4** Plan API
  - [ ] `GET /schedules/:id/plans` (date·priority 정렬) ⏱️ 2h
  - [ ] `POST /schedules/:id/plans` (카드 추가) ⏱️ 3h
  - [ ] `PATCH /plans/:planId` (수정 — date·time·priority·memo) ⏱️ 3h
  - [ ] `DELETE /plans/:planId` ⏱️ 1h
  - [ ] 권한: Schedule의 owner 또는 member만
- [x] **2.5** ✅ "내 장소" — Place의 `type` 컬럼으로 통합 (위 2.0c)
- [x] **2.6** ✅ 카드 간 거리 계산: **프론트 Haversine으로 시작** (서버 작업 불필요)

### 프론트엔드

- [ ] **2.F1** 여행 계획 리스트 페이지 ⏱️ 3h
- [ ] **2.F2** 새 여행 만들기 (폼: 국가, 기간) ⏱️ 3h
- [ ] **2.F3** 여행 상세 — Day별 카드 리스트 UI ⏱️ 6h
  - 🟡 큰 작업 → 2.F3a 레이아웃 + 2.F3b 드래그앤드롭으로 분리 가능
- [ ] **2.F4** Google Maps 통합 (지도 표시 + 핀 + 즐겨찾기 import) ⏱️ 6h
- [ ] **2.F5** 멤버 초대 UI ⏱️ 3h
- [ ] **2.F6** 내 장소 등록·관리 UI ⏱️ 4h

### Phase 2 마일스톤

- 🎯 사용자가 여행을 시작해서 일별 일정을 짜고, 친구를 초대할 수 있음
- 🎯 MVP 1차 완성 → 유저 테스트 가능 상태

---

## Phase 3 — 소셜·고도화

### 백엔드

- [x] **3.1** ✅ Like 도메인: **분리 (`place_likes`, `schedule_likes`)**
- [ ] **3.2** Like API
  - [ ] `POST /places/:id/like`, `DELETE /places/:id/like` ⏱️ 2h
  - [ ] `POST /schedules/:id/like`, `DELETE /schedules/:id/like` ⏱️ 2h
  - [ ] 마이페이지 — `GET /me/liked-places`, `GET /me/liked-schedules` ⏱️ 2h
- [ ] **3.3** Comment 도메인 (장소·계획 공통)
  - [ ] `comments (userId, targetType, targetId, content, photos[], createdAt)` ⏱️ 3h
  - [ ] 사진 첨부 — S3 (1.6 재사용) ⏱️ 1h
- [ ] **3.4** Comment API
  - [ ] `GET /comments?targetType=...&targetId=...` ⏱️ 2h
  - [ ] `POST /comments`, `PATCH /comments/:id`, `DELETE /comments/:id` ⏱️ 3h
- [ ] **3.5** 메인 홈 큐레이션 고도화 — 1.4의 "찜 횟수 기반"을 실제 Like 데이터로 교체 ⏱️ 2h
- [x] **3.6** ✅ PDF 라이브러리: **@react-pdf/renderer** (클라이언트 측, 서버 작업 불필요)

### 프론트엔드

- [ ] **3.F1** 찜 버튼 (장소/계획 카드) ⏱️ 2h
- [ ] **3.F2** 댓글 컴포넌트 (작성/조회/삭제 + 사진 업로드) ⏱️ 5h
- [ ] **3.F3** 마이페이지 — 찜 리스트, 댓글 리스트 ⏱️ 4h
- [ ] **3.F4** PDF 미리보기·다운로드 UI ⏱️ 2h

### Phase 3 마일스톤

- 🎯 다른 유저와의 인터랙션(찜·댓글)으로 서비스 활성화
- 🎯 큐레이션 화면이 실제 사용자 데이터로 동작

---

## Phase 4 — 운영·인프라

- [ ] **4.1** 백엔드 Render 배포 자동화 (GitHub Actions or Render auto-deploy) ⏱️ 3h
- [ ] **4.2** 프론트엔드 Vercel 배포 ⏱️ 1h
- [ ] **4.3** CORS, helmet, rate limit 적용 ⏱️ 3h
- [ ] **4.4** JWT refresh token 도입 ⏱️ 4h
- [ ] **4.5** 로그·모니터링 (콘솔 → 구조화 로깅, Sentry 등 검토) ⏱️ 4h
- [ ] **4.6** Redis 활성화 — 메인 홈 큐레이션 캐시 ⏱️ 4h
- [ ] **4.7** 핵심 서비스 단위 테스트 ⏱️ 8h (점진적)
- [ ] **4.8** 통합 테스트 환경 (테스트 DB, 시드) ⏱️ 4h
- [ ] **4.9** 친구 시스템 (멤버 초대 시 자동 추가, 친구 리스트) ⏱️ 6h
- [ ] **4.10** 공개/비공개 여행 권한 세밀화 ⏱️ 3h
- [ ] **4.11** 댓글 좋아요 (🟡 노션 "고민" 항목) ⏱️ 3h

---

## 의존성 / 결정 사항

### ✅ 결정됨 (2026-04-26)

| 항목 | 결정 | 영향 |
|---|---|---|
| FoodPlace → Place 일반화 (1.1) | **Place 테이블에 `category` 컬럼 추가**. 식당 한정 컬럼들은 그대로 두되, 다른 카테고리에서는 일부만 채움 | 1.2, 1.3, 1.5, 2.5 |
| Schedule Member 권한 (2.2) | **Owner / Member 2단계**. Owner = `Schedule.userId`인 사람, 스케쥴 삭제·멤버 관리 가능. Member = `schedule_members`에 등록된 사람, Plan 조회/추가/수정/삭제 가능. 별도 role 컬럼 불필요 | 2.2, 2.4 |
| Like 통합 vs 분리 (3.1) | **분리 (`place_likes`, `schedule_likes`)**. FK 무결성 + 인덱스 효율 + 마이페이지 UI 자연스러움 | 3.2, 3.5 |
| 카드 간 거리 계산 (2.6) | **프론트 + Haversine으로 시작**. 정확한 도로거리 필요 시 Distance Matrix API로 업그레이드 | 2.F4 |
| PDF 라이브러리 (3.6) | **@react-pdf/renderer** (클라이언트 측 다운로드, 서버 부담 0) | 3.F4 |

### 🟡 아직 결정 대기

| 항목 | 차단되는 작업 | 비고 |
|---|---|---|
| 댓글 좋아요 (4.11) | — | 노션 "고민" 항목 — 우선순위 낮음 |

---

## 작업 추적

각 작업이 PR로 진행될 때:
1. `feature/<phase>.<num>-<짧은-설명>` 브랜치 생성 (예: `feature/1.3-place-list-api`)
2. PR 제목: `feat: place 리스트 API 추가` 형식
3. 본 파일의 체크박스를 `[~]` → `[x]`로 업데이트
4. 머지 후 `dev` 브랜치 정리
