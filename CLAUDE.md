# Trip Note — Claude Code 프로젝트 가이드

> 이 파일은 Claude Code가 세션 시작 시 자동으로 읽어 컨텍스트를 잡는 인덱스 파일입니다.
> 상세 내용은 `docs/` 하위 문서를 참고하세요.

---

## 📚 핵심 문서 (먼저 읽어야 할 것)

| 문서                                         | 목적                                        | 읽어야 할 때                                |
| -------------------------------------------- | ------------------------------------------- | ------------------------------------------- |
| [docs/PRD.md](docs/PRD.md)                   | 제품 요구사항·기능 명세·우선순위            | 새 기능 작업 시작 / 의도 파악할 때          |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | 기술 스택·폴더 구조·도메인 모델·코드 컨벤션 | 코드 작성 / 의사결정 / 신규 도메인 추가 시  |
| [docs/TASKS.md](docs/TASKS.md)               | Phase 별 남은 작업 체크리스트 + 의존성      | 다음에 뭘 할지 정할 때 / 진척 업데이트할 때 |

> **작업 흐름**: PRD에서 "왜"를 읽고 → ARCHITECTURE에서 "어떻게"를 확인하고 → TASKS에서 "지금 무엇을" 결정.

---

## 🗂️ 프로젝트 구조 (모노레포)

```
Trip_note/
├── docs/                  # 본 문서들
├── apps/
│   ├── backend/           # Express + TypeORM (npm workspace)
│   └── frontend/          # React + Vite (npm workspace)
├── .env.example           # 백엔드 환경 변수 명세
├── package.json           # 루트 (npm workspaces)
└── CLAUDE.md
```

> **현재 상태**: 모노레포 셋업 완료 (Phase 0). 원본 `Desktop/trip-note-backend`는 아카이브용.
> **패키지 매니저**: npm workspaces (단일 루트 lock 파일).

---

## 🛠️ 기술 스택 요약

- **백엔드**: Node.js · TypeScript · Express 5 · TypeORM · PostgreSQL(Supabase) · Redis(예정)
- **프론트엔드**: React · TypeScript · Vite · TanStack Query
- **인프라**: AWS S3 · Render(백) · Vercel(프론트, 검토)
- **외부 API**: Google Places · Google/Kakao/Naver OAuth
- **패키지 매니저**: npm workspaces (Node 20.10.0)

---

## ✍️ 코딩 컨벤션 (반드시 지킬 것)

### 일반

- 가독성 > 영리함
- 함수 한 가지 일만, 길어지면 분리
- 주석은 "왜(why)"만, "무엇(what)"은 코드로
- Magic number 금지 → 의미 있는 상수
- 응답은 한국어, 변수/함수명은 영어

### TypeScript

- `strict: true` 위반 금지
- DB 컬럼: `snake_case` (TypeORM `@Column({ name: 'user_id' })`)
- TS 변수/필드: `camelCase`
- 상수: `UPPER_SNAKE_CASE`
- Boolean: `is/has/can/should` 접두사

### Prettier (백엔드 기준)

- semi true / singleQuote true / trailingComma all / printWidth 100 / tabWidth 2 / arrowParens always

### API 응답 (백엔드)

- `responseMiddleware`가 주입한 `res.success(data)` / `res.error(code, message)` / `res.created(data)` 사용
- 표준 응답: `{ code, message, data }`
- 에러는 `CustomError`로 throw → 미들웨어가 statusCode/메시지 처리

### 보안

- 입력 검증 필수 (class-validator DTO 도입 중)
- raw SQL 금지, TypeORM 경유
- 비밀값은 `.env` (절대 코드에 하드코딩 금지)
- 로그에 PII/토큰/비밀번호 출력 금지

---

## 🌿 Git 컨벤션

### 브랜치 전략

```
main  ←  dev  ←  feature/<phase>.<num>-<짧은-설명>
                예: feature/1.3-place-list-api
```

- `main`은 운영 배포 브랜치 (직접 푸시 금지)
- `dev`는 통합 브랜치
- 기능 작업은 `dev`에서 분기, PR로 머지

### 커밋 메시지

- Conventional Commits prefix + 한국어 본문
- `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:`
- 예: `feat: place 리스트 API 추가`
- 한 커밋에 한 가지 변경만, 무관한 변경 섞지 말 것
- 본문에 "왜 이렇게 변경했는지" 설명

### PR

- CodeRabbit + 사람 리뷰
- 기능 단위로 작게 쪼갤 것
- TASKS.md 체크박스 업데이트 잊지 말 것

---

## 🚦 작업 시작 전 체크리스트 (Claude가 따를 것)

새 작업을 받으면 다음 순서로 진행:

1. **PRD 확인** — 이 기능이 어느 Phase에 속하고, 왜 필요한지 확인
2. **TASKS.md 확인** — 의존성·결정 대기 항목 확인 (특히 🟡 표시)
3. **ARCHITECTURE 확인** — 기존 패턴(API 응답, 에러, 인증, soft delete 등)이 있는지 확인
4. **계획 제시** — 5개 이상 파일 수정이거나 새 도메인 추가면 먼저 계획 보여주고 동의받기
5. **기존 코드 컨벤션 우선** — 새 스타일 도입 금지
6. **라이브러리 추가 전** — 이미 비슷한 게 있는지 grep 먼저
7. **변경 후** — 빌드·실행 확인, TASKS.md 체크박스 갱신

---

## ⚠️ 주의사항

- **운영 환경 위험**: 현재 `synchronize: true` 상태. 운영 배포 전 마이그레이션 도입 필수 ([TASKS 1.8](docs/TASKS.md))
- **Schedule.memberInfos**: 현재 JSON 컬럼. 정규화 필요 ([TASKS 2.1](docs/TASKS.md))
- **확신 없는 부분은 추측 금지** — "확인 필요"라고 명시하고 사용자에게 물을 것
- **파일 5개 이상 수정 작업** — 시작 전 의도 재확인
- **DB 마이그레이션·삭제·force push** — 반드시 사용자 확인

---

## 📎 외부 링크

- 노션 메인: https://www.notion.so/259fd777c33480b8ad84de85dcc4c372
- 노션 API 명세: https://www.notion.so/25ffd777c33480d2a2efd06e6ac3fffb
- ERD: https://www.erdcloud.com/d/HCwTZvxB6mu6BTRHM

## Design System

이 프로젝트의 모든 UI 작업은 반드시 `DESIGN.md`를 참고할 것.
새 컴포넌트나 페이지를 만들 때는 먼저 DESIGN.md를 읽고, 거기 정의된 토큰/패턴을 사용한다.
