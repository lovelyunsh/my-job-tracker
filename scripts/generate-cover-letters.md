# 자소서 자동 생성 가이드

## 전체 프로세스

### 1단계: 미작성 자소서 조회
```bash
curl -s http://localhost:3000/api/applications/pending-letters | jq .
```

응답 예시:
```json
[
  {
    "id": "clxx...",
    "companyName": "네이버",
    "position": "백엔드 개발자",
    "jobPostingText": "채용공고 원문...",
    "coverLetters": [
      {
        "id": "clxy...",
        "question": "지원 동기를 작성해주세요.",
        "charLimit": 500,
        "isWritten": false
      }
    ]
  }
]
```

### 2단계: 경험 데이터 수집
다음 파일들을 읽어서 사용 가능한 경험을 파악:
- `data/experiences/work-experience.md`
- `data/experiences/projects.md`
- `data/experiences/skills.md`
- `data/experiences/education.md`
- `data/experiences/achievements.md`

### 3단계: 기존 자소서 참고
- `data/past-cover-letters/` 폴더의 기존 자소서들을 읽어서 톤앤매너 파악

### 4단계: 경험 분배 전략

질문 유형별 경험 매핑:
| 질문 키워드 | 추천 경험 카테고리 |
|------------|------------------|
| 지원 동기, 왜 이 회사 | 회사 관련 경험 + 기술 스택 연결 |
| 직무 역량, 전문성 | 직무 경험 + 프로젝트 |
| 협업, 팀워크, 갈등 | 프로젝트 내 협업 경험 |
| 성장, 도전, 실패 | 도전적 프로젝트 + 학습 경험 |
| 목표, 비전, 계획 | 커리어 방향 + 학습 계획 |
| 성과, 문제 해결 | 직무 경험의 구체적 성과 |

### 5단계: 자소서 작성 규칙
1. **글자수 관리**: `charLimit`의 90~100% 사용 목표
2. **경험 중복 금지**: 같은 Application 내 항목들 간 경험 중복 방지
3. **구체적 수치**: 가능한 한 수치와 데이터 포함
4. **STAR 기법**: 상황(Situation) → 과제(Task) → 행동(Action) → 결과(Result)
5. **채용공고 연결**: `jobPostingText`의 요구사항과 경험 연결

### 6단계: 저장
```bash
curl -X PUT http://localhost:3000/api/cover-letters/{id} \
  -H "Content-Type: application/json" \
  -d '{"answer": "작성된 자소서 내용"}'
```

응답에 `warning` 필드가 있으면 글자수 초과. 내용을 줄여서 재저장.

## 주의사항
- 서버가 실행 중이어야 합니다 (`npm run dev`)
- 경험 데이터 파일이 비어있으면 먼저 작성을 요청하세요
- 각 자소서는 독립적이면서도 전체적으로 일관된 스토리를 유지해야 합니다
