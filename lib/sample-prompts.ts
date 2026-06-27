export type Prompt = {
  id: number;
  title: string;
  description: string;
  content: string;
  category: string;
  author_nickname: string;
  author_id?: string;
  likes_count: number;
  created_at: string;
};

export const SAMPLE_PROMPTS: Prompt[] = [
  {
    id: 10001,
    title: "비즈니스 이메일 작성 도우미",
    description: "상황에 맞는 전문적인 비즈니스 이메일을 빠르게 작성해드립니다.",
    content: `다음 조건에 맞는 비즈니스 이메일을 작성해줘.

수신자: [이름 / 직함]
목적: [이메일 목적 — 예: 미팅 요청, 제안서 전달, 감사 인사]
핵심 메시지: [전달할 내용을 2~3줄로 요약]
톤: [공식적 / 친근함]

형식: 인사말 → 핵심 본문 → 다음 행동 유도 → 마무리 인사`,
    category: "업무/직장",
    author_nickname: "prompto",
    likes_count: 142,
    created_at: "2025-06-20",
  },
  {
    id: 10002,
    title: "코드 리뷰어",
    description: "버그, 성능 문제, 가독성을 체계적으로 분석하고 개선 방안을 제안해줍니다.",
    content: `아래 코드를 리뷰해줘. 다음 항목을 중심으로 분석해줘.

1. 잠재적 버그 및 엣지 케이스
2. 성능 개선 포인트
3. 가독성 및 네이밍 컨벤션
4. 구체적인 리팩토링 제안 (코드 예시 포함)

[코드를 여기에 붙여넣기]`,
    category: "개발",
    author_nickname: "devmaster",
    likes_count: 98,
    created_at: "2025-06-19",
  },
  {
    id: 10003,
    title: "블로그 포스트 구조 설계",
    description: "주제를 입력하면 SEO 친화적인 블로그 구조와 소제목을 설계해줍니다.",
    content: `다음 주제로 블로그 포스트 구조를 설계해줘.

주제: [블로그 주제]
타겟 독자: [예: 개발 입문자, 직장인, 학생]
목표: [정보 전달 / 설득 / 경험 공유]

출력 형식:
- 제목 후보 3개 (SEO 키워드 포함)
- 소제목 구성 (H2, H3 포함)
- 각 섹션별 핵심 내용 요약
- 마무리 CTA 문구`,
    category: "글쓰기",
    author_nickname: "writer_k",
    likes_count: 76,
    created_at: "2025-06-18",
  },
  {
    id: 10004,
    title: "마케팅 카피라이팅",
    description: "제품/서비스 특징을 입력하면 클릭율을 높이는 광고 카피를 생성해줍니다.",
    content: `다음 제품/서비스의 마케팅 카피를 작성해줘.

제품명: [제품 또는 서비스명]
핵심 기능: [주요 기능 3가지]
타겟 고객: [나이대, 직업, 관심사]
경쟁 차별점: [다른 제품과 다른 점]

출력:
- 헤드라인 카피 3가지
- 서브 카피 (2문장)
- SNS용 짧은 카피 (30자 이내) 3가지
- CTA 버튼 문구 3가지`,
    category: "마케팅",
    author_nickname: "mktpro",
    likes_count: 115,
    created_at: "2025-06-17",
  },
  {
    id: 10005,
    title: "단편 소설 시작 도우미",
    description: "장르와 주인공 설정을 넣으면 독자를 끌어당기는 첫 문단을 생성해줍니다.",
    content: `다음 설정으로 단편 소설의 첫 문단을 3가지 버전으로 써줘.

장르: [예: 스릴러, 로맨스, SF, 판타지]
주인공: [이름, 나이, 직업, 성격]
배경: [시대, 장소, 분위기]
핵심 갈등: [이야기의 중심 문제]

조건:
- 각 버전은 다른 시점(1인칭 / 3인칭 / 현재 시제)으로 작성
- 첫 문장부터 긴장감 또는 궁금증 유발
- 200자 내외`,
    category: "창작",
    author_nickname: "novelist_j",
    likes_count: 63,
    created_at: "2025-06-16",
  },
  {
    id: 10006,
    title: "개념 쉽게 설명하기",
    description: "어려운 개념을 초등학생도 이해할 수 있도록 비유와 예시로 풀어설명해줍니다.",
    content: `다음 개념을 초등학생도 이해할 수 있도록 쉽게 설명해줘.

개념: [설명할 개념]
설명 대상: [예: 초등학생 / 비전공자 / 외국인]

조건:
- 일상생활의 비유를 최소 2개 사용
- 전문 용어는 사용하지 않거나 괄호 안에 쉽게 풀어서 설명
- 핵심 포인트를 3줄 이내로 요약
- 마지막에 이해 확인 퀴즈 1개 추가`,
    category: "학습",
    author_nickname: "teacherbot",
    likes_count: 89,
    created_at: "2025-06-15",
  },
];
