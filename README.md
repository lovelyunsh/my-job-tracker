# 채용 지원 자소서 생성 시스템

채용 지원 과정을 관리하고, 자소서를 자동 생성하는 웹 애플리케이션.

## 기술 스택

- Next.js 15 / React 19 / TypeScript
- PostgreSQL / Prisma ORM
- Tailwind CSS

## 시작하기

### 사전 요구사항

- Node.js 20+ (nvm 권장)
- PostgreSQL

### 설치

```bash
nvm use 20
npm install
```

### 환경 변수

`.env` 파일을 생성하고 DB 연결 정보를 설정합니다.

```
DATABASE_URL="postgresql://user:password@localhost:5432/employ-offer"
```

### DB 설정

```bash
npx prisma migrate deploy   # 마이그레이션 적용
npx prisma studio           # DB 관리 UI (선택)
```

### 실행

```bash
npm run dev     # 개발 서버 (http://localhost:3000)
npm run build   # 프로덕션 빌드
npm start       # 프로덕션 실행
```

## Docker 배포

```bash
docker compose up -d --build
```

DB 마이그레이션은 컨테이너 시작 시 자동 실행됩니다.

## 데이터 디렉토리

프로젝트 루트에 아래 디렉토리를 생성하고 데이터를 넣어 사용합니다.

```
data/
  experiences/       # 경험 데이터 (직무, 프로젝트, 스킬, 학력, 성과)
  past-cover-letters/  # 기존 자소서 참고용
uploads/             # 업로드 파일 저장
.static_file/        # 정적 문서 (이력서, 증명서 등)
```

> 위 디렉토리는 개인정보 보호를 위해 `.gitignore`에 포함되어 있습니다.
