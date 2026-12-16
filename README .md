# 이채원 포트폴리오

순수 HTML, CSS, JavaScript로 만든 반응형 포트폴리오 웹사이트입니다.
공기업 체험형 인턴 목표 기관별 서류 기준 대비 준비 현황을 보여주는 **Spec Tracker**를 포함합니다.

## 배포 URL
https://chaewon8227.github.io

## 사용 기술
- HTML5 (시맨틱 태그)
- CSS3 (Flexbox, Grid, CSS 변수, 미디어 쿼리)
- JavaScript ES6+ (fetch, async/await, Intersection Observer)
- GitHub API, GitHub Pages

## 주요 기능
- 반응형 레이아웃 (모바일 퍼스트, 768px / 1024px)
- 햄버거 메뉴, 부드러운 스크롤, 스크롤 탑 버튼
- 다크 모드 (로컬스토리지 저장)
- GitHub 저장소 목록 (로딩 / 성공 / 에러 / 빈 상태)
- 문의 폼 유효성 검사 (필수값, 이메일 형식)
- Spec Tracker 기관 유형 필터 (array.filter)

## 기준값
| 항목 | 값 |
|---|---|
| 스크롤 탑 버튼 표시 | 300px 이상 |
| 네비게이션 배경 변경 | 60px 이상 |
| Intersection Observer threshold | 0.2 |

## HTML 구조 설계 (시맨틱 태그)
`div`만 쓰면 브라우저, 검색엔진, 화면낭독기가 영역의 역할을 알 수 없습니다. 그래서 **"이 영역이 페이지에서 어떤 역할을 하는가"**를 기준으로 태그를 골랐습니다.

| 태그 | 사용 위치 | 선택 기준 |
|---|---|---|
| `<header>` | 상단 로고·메뉴 영역 | 모든 화면에서 반복되는 페이지 머리말 |
| `<nav>` | header 안의 메뉴 목록 | 다른 섹션으로 이동하는 링크 묶음 (화면낭독기가 "탐색 영역"으로 인식) |
| `<main>` | Hero~Contact 전체 | 페이지의 핵심 내용. 한 페이지에 1개만 사용 |
| `<section>` | Hero, About, Skills, Specs, Projects, Contact | 제목(`h2`)을 가진 주제별 묶음. `id`를 붙여 메뉴 앵커 링크의 도착점으로 사용 |
| `<article>` | 프로젝트 카드, 스펙 카드 | 떼어서 따로 봐도 의미가 통하는 독립 콘텐츠 |
| `<footer>` | 저작권, GitHub 링크 | 페이지 맺음말 |

**구조 설계 순서**
1. 과제 요구 섹션 6개(Hero, About, Skills, Projects, Contact, Footer)와 직접 추가한 Spec Tracker를 먼저 나열했습니다.
2. 반복 영역(header, footer)과 핵심 내용(main)을 나눴습니다.
3. main 안을 주제별 `section`으로 나누고, 반복되는 카드는 `article`로 만들었습니다.
4. 제목은 `h1`(이름) 1개, 섹션 제목은 모두 `h2`로 맞춰 문서의 단계(계층)를 일정하게 유지했습니다.
5. 접근성을 위해 이미지에는 `alt`, 입력칸에는 `label for`와 `id`, 아이콘만 있는 버튼에는 `aria-label`을 넣었습니다.
## 상태 관리 구조
화면을 바꾸는 값은 모두 중앙 `state` 객체 한 곳에 모았습니다.

| 상태 | 바뀌는 계기 | 다시 그리는 함수 |
|---|---|---|
| `theme` | 다크 모드 버튼 클릭 | `renderTheme()` |
| `menuOpen` | 햄버거 클릭, 메뉴 링크 클릭 | `renderMenu()` |
| `projects` | API 요청 시작 / 성공 / 실패 | `renderProjects()` |
| `specFilter` | 필터 버튼 클릭 | `renderSpecs()` |

- 상태는 `setState()`로만 바꿉니다. `setState()`는 바뀐 상태의 렌더 함수만 다시 실행합니다.
- 여러 곳에서 화면을 직접 고치면 화면과 데이터가 어긋나기 쉽습니다. 상태 하나로 화면을 결정하면 언제나 같은 상태에서 같은 화면이 나옵니다. React의 `useState`와 같은 원리입니다.
- 데이터 변환(`toRepoCards`, `toSpecView`)과 화면 그리기(`render…`)를 분리해서 역할이 섞이지 않게 했습니다.

## 이벤트 처리 방식
**인라인 `onclick`을 쓰지 않은 이유**
- HTML(구조)과 JS(동작)를 분리해 유지보수가 쉽습니다.
- `addEventListener`는 한 요소에 여러 리스너를 붙일 수 있습니다.
- 전역 함수가 필요 없어 이름 충돌이 없습니다.

**이벤트 위임 적용 지점**
이벤트 위임은 자식마다 리스너를 붙이지 않고, 부모 1곳에서 `event.target.closest()`로 클릭한 대상을 찾는 방식입니다.

| 위치 | 처리 대상 | 이유 |
|---|---|---|
| `document` | 모든 `#` 앵커 링크 | 메뉴, 로고, Hero 버튼을 리스너 1개로 처리 |
| `.filter-buttons` | 필터 버튼 3개 | 버튼이 늘어나도 코드 수정 불필요 |
| `.project-list` | 재시도 버튼 | `innerHTML`로 새로 생기는 버튼에도 동작 |
| `.contact-form` | 입력칸 3개 | 입력 이벤트를 한 곳에서 검사 |

## 레이아웃 선택 근거 (Flexbox vs Grid)
- **Flexbox**: 한 방향(가로 또는 세로)으로 요소를 늘어놓을 때 사용
- **Grid**: 가로와 세로 두 방향으로 칸을 나눌 때 사용

| 섹션 | 선택 | 이유 |
|---|---|---|
| 네비게이션 | Flex | 로고·메뉴·버튼을 가로 한 줄로 배치하고, `margin-right: auto`로 로고는 왼쪽, 메뉴는 오른쪽 정렬 |
| Hero | Flex (세로) | 문구와 버튼을 세로로 쌓고 화면 가운데 정렬 |
| About | Flex | 모바일은 세로, 768px 이상은 사진과 글을 가로로 전환 |
| Skills | Flex + wrap | 개수가 정해지지 않은 태그를 줄바꿈하며 나열 |
| Projects, Spec Tracker | Grid | `repeat(auto-fit, minmax())`로 화면 너비에 맞춰 열 개수가 자동으로 바뀌는 카드 배치 |

## 모바일 퍼스트를 택한 이유
- 기본 CSS를 가장 단순한 모바일 화면 기준으로 작성하고, `min-width` 미디어 쿼리로 넓은 화면에서만 스타일을 추가했습니다.
- 모바일 기기는 불필요한 데스크톱 스타일을 덮어쓰는 계산을 하지 않아도 되어 더 가볍게 렌더링됩니다.
- 작은 화면에서 꼭 필요한 내용부터 설계하게 되어 구조가 단순해집니다.

## 스크린샷
### 데스크톱
![데스크톱](images/desktop.png)

### 모바일
![모바일](images/mobile.png)

### 다크 모드
![다크 모드](images/dark.png)