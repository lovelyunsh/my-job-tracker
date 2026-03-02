# 채용 지원 자소서 생성 시스템

## 프로젝트 개요
채용 지원 과정을 관리하고, 자소서를 자동 생성하는 시스템.
- **기술 스택**: Next.js 15, PostgreSQL, Prisma, Tailwind CSS
- **로컬 서버**: http://localhost:3000

## 자소서 생성 워크플로우
사용자가 "자소서 작성해줘" 또는 유사한 요청을 하면:

1. `curl http://localhost:3000/api/applications/pending-letters` 로 미작성 항목 조회
2. `curl http://localhost:3000/api/profile` 로 프로필(학력/경력/자격증/교육/스킬/수상) 조회
3. `data/experiences/` 폴더의 경험 데이터 읽기
4. `data/past-cover-letters/` 폴더의 기존 자소서 참고
5. 해당 지원의 채용공고 원문(`jobPostingText`)을 참고하여 맞춤 작성
6. 각 항목별로 경험을 적절히 분배하여 자소서 생성
7. 글자수 제한 준수
8. `curl -X PUT http://localhost:3000/api/cover-letters/{id} -H "Content-Type: application/json" -d '{"answer": "작성된 내용"}'` 로 저장

## API 레퍼런스

### 미작성 자소서 조회
```bash
curl http://localhost:3000/api/applications/pending-letters
```
응답: 미작성 자소서가 있는 Application 배열. 각 항목에 `coverLetters` (미작성만) 포함.

### 자소서 저장
```bash
curl -X PUT http://localhost:3000/api/cover-letters/{coverletter-id} \
  -H "Content-Type: application/json" \
  -d '{"answer": "작성된 자소서 내용"}'
```
`isWritten`이 자동으로 `true`로 설정됨. 글자수 초과 시 `warning` 필드 반환.

### 지원 상세 조회
```bash
curl http://localhost:3000/api/applications/{id}
```

### 프로필 전체 조회
```bash
curl http://localhost:3000/api/profile
```
응답: `{ basicInfo, militaryService, educations, certifications, trainings, careers, skills, languages, projects, awards }` — 기본정보/병역/학력/자격증/교육/경력/스킬/어학/프로젝트/수상 전체 데이터

### 기본정보 조회/수정 (단일 레코드, upsert)
```bash
curl http://localhost:3000/api/profile/basic-info
curl -X PUT http://localhost:3000/api/profile/basic-info -H "Content-Type: application/json" -d '{"name": "홍길동", ...}'
```

### 병역 조회/수정 (단일 레코드, upsert)
```bash
curl http://localhost:3000/api/profile/military
curl -X PUT http://localhost:3000/api/profile/military -H "Content-Type: application/json" -d '{"serviceType": "군필", ...}'
```

### 어학 CRUD
```bash
curl http://localhost:3000/api/profile/languages
curl -X POST http://localhost:3000/api/profile/languages -H "Content-Type: application/json" -d '{"language": "영어", "testName": "TOEIC", "score": "850"}'
curl -X PUT http://localhost:3000/api/profile/languages/{id} -H "Content-Type: application/json" -d '{...}'
curl -X DELETE http://localhost:3000/api/profile/languages/{id}
```

### 프로젝트 CRUD (경력과 1:N 연결 가능)
```bash
curl http://localhost:3000/api/profile/projects
curl -X POST http://localhost:3000/api/profile/projects -H "Content-Type: application/json" -d '{"name": "프로젝트명", "careerId": "경력ID(선택)", ...}'
curl -X PUT http://localhost:3000/api/profile/projects/{id} -H "Content-Type: application/json" -d '{...}'
curl -X DELETE http://localhost:3000/api/profile/projects/{id}
```

## 생성 원칙
- 같은 지원 내 여러 항목에 동일 경험 중복 사용 금지
- 질문의 의도에 맞는 경험 선택
- 글자수 제한의 70~100% 활용
- 과거 자소서의 톤앤매너 유지
- 구체적 수치/성과 포함
- 채용공고의 요구사항과 연결하여 작성
- 특수문자 사용 금지 (·, →, ▎ 등 특수기호 대신 일반 텍스트로 작성)

## 경험 데이터 위치
- `data/experiences/work-experience.md` - 직무 경험
- `data/experiences/projects.md` - 프로젝트 경험
- `data/experiences/skills.md` - 기술 스택/역량
- `data/experiences/education.md` - 학력/교육
- `data/experiences/achievements.md` - 성과/수상
- `data/past-cover-letters/` - 기존 자소서 참고

## 개발 환경
- **Node.js**: nvm으로 v20 사용 (`nvm use 20`)
- **Prisma CLI 실행 시**: 반드시 nvm으로 Node 20 활성화 후 실행

```bash
nvm use 20           # Node 20 활성화 (필수)
npm run dev          # 개발 서버 (localhost:3000)
npm run build        # 프로덕션 빌드
npx prisma studio    # DB 관리 UI
npx prisma db push   # 스키마 변경 로컬 적용
```

## 배포
- **Docker**로 배포 (`docker compose up -d --build`)
- DB 마이그레이션은 컨테이너 시작 시 `prisma migrate deploy`로 자동 실행
- 스키마 변경 시 `prisma/migrations/`에 마이그레이션 SQL 파일 필수 생성
- 업로드 파일은 `./uploads` 볼륨으로 호스트에 영속 저장
