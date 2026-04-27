# Trip Note

> 구글맵 기반으로 친구와 함께 여행 일정을 짜고 공유하는 웹 서비스

## 모노레포 구조

```
Trip_note/
├── apps/
│   ├── backend/      # Node.js + Express + TypeORM + PostgreSQL
│   └── frontend/     # React + TypeScript + Vite
├── docs/             # 기획·아키텍처·작업 문서
├── CLAUDE.md         # Claude Code 작업 가이드
└── .env.example      # 환경 변수 명세
```

## 시작하기

### 1. 의존성 설치

루트에서 한 번에:

```bash
npm install
```

(npm workspaces가 모든 앱의 의존성을 자동 설치)

### 2. 환경 변수 설정

```bash
cp .env.example .env
# 루트의 .env 파일을 열어 실제 값 채우기
# (백엔드는 모노레포 루트의 .env를 자동 로드)
```

### 3. 개발 서버 실행

```bash
# 백엔드 (http://localhost:3000)
npm run dev:backend

# 프론트엔드 (http://localhost:5173)
npm run dev:frontend
```

## 문서

- [docs/PRD.md](docs/PRD.md) — 제품 요구사항
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — 기술 스택·도메인 모델·코드 컨벤션
- [docs/TASKS.md](docs/TASKS.md) — Phase 별 작업 체크리스트
- [CLAUDE.md](CLAUDE.md) — Claude Code 가이드

## 기술 스택

- **백엔드**: Node.js · TypeScript · Express 5 · TypeORM · PostgreSQL(Supabase)
- **프론트엔드**: React 18 · TypeScript · Vite 5
- **인프라**: AWS S3 · Render · (Vercel 검토)
- **외부 API**: Google Places · Google/Kakao/Naver OAuth

## Git 컨벤션

- 브랜치: `main` ← `dev` ← `feature/<phase>.<num>-<설명>`
- 커밋: Conventional Commits prefix + 한국어 본문 (예: `feat: place 리스트 API 추가`)
