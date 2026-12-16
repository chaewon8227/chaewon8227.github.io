// =====================================================
// 0. 요소 선택 + 기준값 (README에 명시)
// =====================================================
const html = document.documentElement;
const header = document.querySelector(".header");
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");
const themeToggle = document.querySelector(".theme-toggle");
const scrollTopBtn = document.querySelector(".scroll-top");
const projectList = document.querySelector(".project-list");
const specList = document.querySelector(".spec-list");
const filterBox = document.querySelector(".filter-buttons");
const filterBtns = document.querySelectorAll(".filter-btn");
const form = document.querySelector(".contact-form");
const successMsg = document.querySelector(".success-msg");

const SCROLL_TOP_LIMIT = 300;   // 스크롤 탑 버튼 표시 기준
const HEADER_LIMIT = 60;        // 헤더 배경 변경 기준
const OBSERVER_THRESHOLD = 0.2; // 스크롤 애니메이션 기준
const GITHUB_USER = "chaewon8227";

// =====================================================
// 1. 중앙 상태(STATE)
//    화면을 바꾸는 값은 모두 여기 한 곳에 모은다.
//    상태는 반드시 setState()로만 바꾼다.
// =====================================================
const state = {
  theme: localStorage.getItem("theme") || "light",
  menuOpen: false,
  projects: { status: "loading", repos: [], message: "" },
  specFilter: "all",
};

// =====================================================
// 2. 데이터
// =====================================================
const SPEC_DATA = [
  {
    org: "한국수자원공사", type: "공기업", track: "체험형 인턴 · 행정 (2026 하반기)",
    items: [
      { name: "어학 85점 (토스 IM2 → 700점 환산)", status: "doing" },
      { name: "한국사 1~2급 (5점)", status: "done" },
      { name: "KBS한국어 3+급 이상 (5점)", status: "doing" },
      { name: "컴활 1급 (5점, 2급 미인정)", status: "todo" },
    ],
    note: "",
  },
  {
    org: "한국철도공사", type: "공기업", track: "체험형 인턴 · 사무영업 (2026 하반기)",
    items: [
      { name: "어학 60% (토스 IH 이상 만점)", status: "doing" },
      { name: "유통관리사 2급", status: "done" },
      { name: "한국사능력검정", status: "done" },
      { name: "컴퓨터활용능력", status: "doing" },
      { name: "ADsP", status: "doing" },
    ],
    note: "",
  },
  {
    org: "국민건강보험공단", type: "공단", track: "청년인턴 (2026)",
    items: [
      { name: "KBS한국어 2-급 이상", status: "doing" },
      { name: "ADsP", status: "doing" },
      { name: "영어 공인어학 (인정 시험 확인)", status: "todo" },
    ],
    note: "우대자격증 전체 목록 공고 확인 필요",
  },
  {
    org: "국민연금공단", type: "공단", track: "체험형 청년인턴",
    items: [
      { name: "한국사능력검정", status: "done" },
      { name: "컴퓨터활용능력", status: "doing" },
      { name: "KBS한국어", status: "doing" },
    ],
    note: "인턴 가점 기준 미확인 · 공고 확인 필요",
  },
];

const STATUS_ICON = { done: "✅", doing: "⏳", todo: "❌" };

// =====================================================
// 3. 데이터 변환 함수 (화면과 분리)
// =====================================================
const toRepoCards = (data) =>
  data
    .filter((repo) => !repo.fork) // 포크 저장소 제외
    .map(({ name, description, html_url, stargazers_count, language }) => ({
      name,
      description: description || "설명이 없습니다.",
      url: html_url,
      stars: stargazers_count,
      language: language || "기타",
    }));

const toSpecView = ({ items, ...rest }) => {
  const doneCount = items.filter(({ status }) => status === "done").length;
  return { ...rest, items, rate: Math.round((doneCount / items.length) * 100) };
};

const getErrorMessage = (status) => {
  if (status === 403) return "요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.";
  if (status === 404) return "GitHub 사용자를 찾을 수 없습니다.";
  return "네트워크 상태를 확인해 주세요.";
};

// =====================================================
// 4. 렌더 함수 (state를 읽어서 화면만 그린다)
// =====================================================
const renderTheme = () => {
  html.setAttribute("data-theme", state.theme);
  themeToggle.textContent = state.theme === "dark" ? "☀️" : "🌙";
};

const renderMenu = () => {
  navMenu.classList.toggle("active", state.menuOpen);
  hamburger.setAttribute("aria-expanded", state.menuOpen);
};

const renderProjects = () => {
  const { status, repos, message } = state.projects;

  if (status === "loading") {
    projectList.innerHTML = `
      <div class="status-msg">
        <div class="spinner"></div>
        <p>로딩 중...</p>
      </div>`;
    return;
  }

  if (status === "error") {
    projectList.innerHTML = `
      <div class="status-msg">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <p>${message}</p>
        <button class="btn retry-btn" type="button">다시 시도</button>
      </div>`;
    return;
  }

  if (repos.length === 0) {
    projectList.innerHTML = `<div class="status-msg"><p>표시할 프로젝트가 없습니다.</p></div>`;
    return;
  }

  projectList.innerHTML = repos
    .map(({ name, description, url, stars, language }) => `
      <article class="project-card">
        <h3>${name}</h3>
        <p>${description}</p>
        <p>⭐ ${stars} · ${language}</p>
        <a href="${url}" target="_blank">GitHub에서 보기 →</a>
      </article>`)
    .join("");
};

const renderSpecs = () => {
  const { specFilter } = state;
  const visible = SPEC_DATA
    .filter(({ type }) => specFilter === "all" || type === specFilter)
    .map(toSpecView);

  specList.innerHTML = visible
    .map(({ org, type, track, items, note, rate }) => `
      <article class="spec-card">
        <span class="spec-type">${type}</span>
        <h3>${org}</h3>
        <p class="spec-track">${track}</p>
        <p>달성률 ${rate}%</p>
        <progress value="${rate}" max="100"></progress>
        <ul class="spec-items">
          ${items.map(({ name, status }) => `<li>${STATUS_ICON[status]} ${name}</li>`).join("")}
        </ul>
        ${note ? `<p class="spec-note">${note}</p>` : ""}
      </article>`)
    .join("");

  filterBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === specFilter);
  });
};

// 상태 이름 → 그 상태를 그리는 함수
const RENDERERS = {
  theme: renderTheme,
  menuOpen: renderMenu,
  projects: renderProjects,
  specFilter: renderSpecs,
};

// 상태 변경 → 바뀐 상태의 렌더 함수만 다시 실행
const setState = (changes) => {
  Object.assign(state, changes);
  Object.keys(changes).forEach((key) => RENDERERS[key]());
};

// =====================================================
// 5. 비동기: GitHub API
// =====================================================
const fetchRepos = async () => {
  setState({ projects: { status: "loading", repos: [], message: "" } });

  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos`);

    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }

    const data = await response.json();
    setState({ projects: { status: "success", repos: toRepoCards(data), message: "" } });
  } catch (error) {
    console.error(error);
    setState({ projects: { status: "error", repos: [], message: getErrorMessage(error.status) } });
  }
};

// =====================================================
// 6. 이벤트 연결
//    HTML의 onclick 대신 addEventListener를 쓰는 이유
//    - HTML(구조)과 JS(동작)를 분리해 유지보수가 쉽다
//    - 한 요소에 여러 리스너를 붙일 수 있다
//    - 전역 함수가 필요 없어 이름 충돌이 없다
// =====================================================
themeToggle.addEventListener("click", () => {
  const theme = state.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", theme);
  setState({ theme });
});

hamburger.addEventListener("click", () => {
  setState({ menuOpen: !state.menuOpen });
});

// [이벤트 위임 ①] 페이지의 모든 # 링크를 리스너 1개로 처리
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;

  event.preventDefault();
  const target = document.querySelector(link.getAttribute("href"));
  if (target) target.scrollIntoView({ behavior: "smooth" });
  if (state.menuOpen) setState({ menuOpen: false });
});

// [이벤트 위임 ②] 필터 버튼들을 부모 1곳에서 처리
filterBox.addEventListener("click", (event) => {
  const btn = event.target.closest(".filter-btn");
  if (!btn) return;
  setState({ specFilter: btn.dataset.filter });
});

// [이벤트 위임 ③] innerHTML로 새로 생기는 재시도 버튼도 동작
projectList.addEventListener("click", (event) => {
  if (event.target.closest(".retry-btn")) fetchRepos();
});

// 스크롤: 헤더 색 + 스크롤 탑 버튼
window.addEventListener("scroll", () => {
  const { scrollY } = window;
  header.classList.toggle("scrolled", scrollY > HEADER_LIMIT);
  scrollTopBtn.classList.toggle("show", scrollY > SCROLL_TOP_LIMIT);
});

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// =====================================================
// 7. 스크롤 애니메이션 (Intersection Observer)
// =====================================================
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: OBSERVER_THRESHOLD }
);

document.querySelectorAll("section:not(.hero)").forEach((section) => {
  section.classList.add("fade-in");
  observer.observe(section);
});

// =====================================================
// 8. 폼 검사: 입력 → 유효성 판단 → 에러 메시지 표시/숨김
// =====================================================
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fields = form.querySelectorAll("input, textarea");

const validateField = (field) => {
  const value = field.value.trim();
  let message = "";

  if (value === "") {
    message = "필수 입력 항목입니다.";
  } else if (field.id === "email" && !EMAIL_PATTERN.test(value)) {
    message = "올바른 이메일 형식이 아닙니다.";
  }

  field.nextElementSibling.textContent = message;
  field.classList.toggle("invalid", message !== "");
  return message === "";
};

// [이벤트 위임 ④] 입력칸 3개를 form 1곳에서 처리
form.addEventListener("input", (event) => {
  if (!event.target.matches("input, textarea")) return;
  validateField(event.target);
  successMsg.textContent = "";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const isAllValid = [...fields].map(validateField).every((ok) => ok);

  if (isAllValid) {
    successMsg.textContent = "메시지가 전송되었습니다. 감사합니다!";
    form.reset();
  }
});

// =====================================================
// 9. 첫 화면 그리기
// =====================================================
Object.values(RENDERERS).forEach((render) => render());
fetchRepos();