# 이채원 포트폴리오

순수 HTML, CSS, JavaScript로 만든 반응형 포트폴리오 웹사이트입니다.
공기업 체험형 인턴 목표 기관별 서류 기준 대비 나의 준비 현황을 보여주는 **Spec Tracker**를 포함합니다.

## 배포 URL
https://chaewon8227.github.io

## 사용 기술
- HTML5 (시맨틱 태그)
- CSS3 (Flexbox, Grid, CSS 변수, 미디어 쿼리)
- JavaScript ES6+ (fetch, async/await, Intersection Observer)
- GitHub API, GitHub Pages

## 주요 기능
- 반응형 레이아웃 (모바일 퍼스트, 768px / 1024px 브레이크포인트)
- 햄버거 메뉴, 부드러운 스크롤, 스크롤 탑 버튼
- 다크 모드 (로컬스토리지 저장)
- GitHub 저장소 목록 불러오기 (로딩 / 성공 / 에러 / 빈 상태)
- 문의 폼 유효성 검사 (필수값, 이메일 형식)
- Spec Tracker: 기관 유형 필터 (array.filter)

## 기준값
| 항목 | 값 |
|---|---|
| 스크롤 탑 버튼 표시 | 300px 이상 |
| 네비게이션 배경 변경 | 60px 이상 |
| Intersection Observer threshold | 0.2 |

## 상태 → 렌더링 흐름
1. 다크 모드 버튼 클릭 → `theme` 상태 변경 → `renderTheme()`
2. GitHub API 호출 → `projectState` 변경 → `renderProjects()`
3. 폼 입력 → 유효성 상태 변경 → 에러 메시지 표시/숨김
4. 필터 버튼 클릭 → `specFilter` 상태 변경 → `renderSpecs()`

## 스크린샷
### 데스크톱
![데스크톱](images/desktop.png)

### 모바일
![모바일](images/mobile.png)

### 다크 모드
![다크 모드](images/dark.png)