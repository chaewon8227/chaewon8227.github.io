// =====================================================
// 0. 자주 쓰는 요소 선택
// =====================================================
const html = document.documentElement;
const header = document.querySelector(".header");
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-menu a, .hero-buttons a, .logo");
const themeToggle = document.querySelector(".theme-toggle");
const scrollTopBtn = document.querySelector(".scroll-top");
const projectList = document.querySelector(".project-list");
const form = document.querySelector(".contact-form");
const successMsg = document.querySelector(".success-msg");

// 기준값 (README에 적을 값)
const SCROLL_TOP_LIMIT = 300; // 스크롤 탑 버튼이 나타나는 위치
const HEADER_LIMIT = 60;      // 헤더 배경이 바뀌는 위치
const OBSERVER_THRESHOLD = 0.2; // 섹션이 20% 보이면 애니메이션
const GITHUB_USER = "chaewon8227";

// =====================================================
// 1. 햄버거 메뉴: 클릭 → 메뉴 열림/닫힘
// =====================================================
hamburger.addEventListener("click", () => {
  navMenu.classList.toggle("active");
});

// =====================================================
// 2. 부드러운 스크롤: 메뉴 클릭 → 해당 섹션으로 이동
// =====================================================
navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault(); // 순간이동하는 기본 동작 막기
    const targetId = link.getAttribute("href");
    const target = document.querySelector(targetId);
    target.scrollIntoView({ behavior: "smooth" });
    navMenu.classList.remove("active"); // 모바일 메뉴 닫기
  });
});

// =====================================================
// 3. 스크롤 이벤트: 헤더 색 변경 + 스크롤 탑 버튼
// =====================================================
window.addEventListener("scroll", () => {
  const { scrollY } = window; // 구조분해 할당

  if (scrollY > HEADER_LIMIT) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }

  if (scrollY > SCROLL_TOP_LIMIT) {
    scrollTopBtn.classList.add("show");
  } else {
    scrollTopBtn.classList.remove("show");
  }
});

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// =====================================================
// 4. 다크 모드: 클릭 → 테마 상태 변경 → 화면 변경
// =====================================================
let theme = localStorage.getItem("theme") || "light"; // 상태

const renderTheme = () => {
  html.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
};

themeToggle.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark"; // 상태 변경
  localStorage.setItem("theme", theme);       // 저장
  renderTheme();                              // 화면 업데이트
});

renderTheme(); // 처음 열 때 저장된 테마 적용

// =====================================================
// 5. 스크롤 애니메이션 (Intersection Observer)
// =====================================================
const sections = document.querySelectorAll("section:not(.hero)");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: OBSERVER_THRESHOLD }
);

sections.forEach((section) => {
  section.classList.add("fade-in");
  observer.observe(section);
});

// =====================================================
// 6. GitHub API: 호출 → 상태 변경 → Projects 화면 변경
// =====================================================
let projectState = { status: "loading", repos: [] }; // 상태

const renderProjects = () => {
  const { status, repos } = projectState;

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
        <button class="btn retry-btn" type="button">다시 시도</button>
      </div>`;
    document.querySelector(".retry-btn").addEventListener("click", fetchRepos);
    return;
  }

  if (repos.length === 0) {
    projectList.innerHTML = `
      <div class="status-msg">
        <p>표시할 프로젝트가 없습니다.</p>
      </div>`;
    return;
  }

  // 성공: map으로 데이터를 카드 HTML로 변환
  projectList.innerHTML = repos
    .map(({ name, description, html_url, stargazers_count, language }) => `
      <article class="project-card">
        <h3>${name}</h3>
        <p>${description || "설명이 없습니다."}</p>
        <p>⭐ ${stargazers_count} · ${language || "기타"}</p>
        <a href="${html_url}" target="_blank">GitHub에서 보기 →</a>
      </article>`)
    .join("");
};

const fetchRepos = async () => {
  projectState = { status: "loading", repos: [] };
  renderProjects();

  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos`);

    if (!response.ok) {
      // 403(요청 횟수 초과), 404 등
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const repos = data.filter((repo) => !repo.fork); // 포크한 저장소 제외

    projectState = { status: "success", repos };
  } catch (error) {
    console.error(error);
    projectState = { status: "error", repos: [] };
  }

  renderProjects();
};

fetchRepos();

// =====================================================
// 7. 폼 검사: 입력 → 유효성 상태 변경 → 에러 메시지 표시/숨김
// =====================================================
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateField = (field) => {
  const value = field.value.trim();
  const errorEl = field.nextElementSibling;
  let message = "";

  if (value === "") {
    message = "필수 입력 항목입니다.";
  } else if (field.id === "email" && !EMAIL_PATTERN.test(value)) {
    message = "올바른 이메일 형식이 아닙니다.";
  }

  errorEl.textContent = message;
  field.classList.toggle("invalid", message !== "");
  return message === "";
};

const fields = form.querySelectorAll("input, textarea");

fields.forEach((field) => {
  field.addEventListener("input", () => {
    validateField(field);
    successMsg.textContent = "";
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault(); // 새로고침 막기

  const results = [...fields].map((field) => validateField(field));
  const isAllValid = results.every((ok) => ok);

  if (isAllValid) {
    successMsg.textContent = "메시지가 전송되었습니다. 감사합니다!";
    form.reset();
  }
});
// =====================================================
// 8. 스펙 트래커: 필터 클릭 → 필터 상태 변경 → 목록 변경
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
const specList = document.querySelector(".spec-list");
const filterBtns = document.querySelectorAll(".filter-btn");
let specFilter = "all"; // 상태

const renderSpecs = () => {
  const filtered = specFilter === "all"
    ? SPEC_DATA
    : SPEC_DATA.filter(({ type }) => type === specFilter);

  specList.innerHTML = filtered
    .map(({ org, type, track, items, note }) => {
      const doneCount = items.filter(({ status }) => status === "done").length;
      const rate = Math.round((doneCount / items.length) * 100);

      return `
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
        </article>`;
    })
    .join("");
};

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    specFilter = btn.dataset.filter;                                     // 상태 변경
    filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
    renderSpecs();                                                       // 화면 업데이트
  });
});

renderSpecs();