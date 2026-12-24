/**
 * 역할: 모든 페이지를 감싸는 로고·사이드바·상단 메뉴·푸터와 라우팅을 구성한다.
 * 수정 위치: 브랜드와 공통 메뉴는 JSX, 새 메뉴는 groups와 Routes 양쪽에 추가한다. 개별 본문은 pages 폴더에서 수정한다.
 * 연결 흐름: URL → Routes → 각 페이지. 계정·오류 상태는 services/AppState.tsx에서 받는다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Braces,
  ChartNoAxesCombined,
  ChevronRight,
  Code2,
  Flame,
  GraduationCap,
  House,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Moon,
  NotebookPen,
  PanelLeftClose,
  Settings,
  Server,
  PanelsTopLeft,
  ShieldCheck,
  Sun,
  Timer,
  Trophy,
  X,
} from "lucide-react";
import { Suspense, lazy, useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import Auth from "./pages/Auth";
import Explore from "./pages/Explore";
import Home from "./pages/Home";
import Problems from "./pages/Problems";
import { useAppState } from "./services/AppState";
import type { Role } from "./types";
import SupportWidget from "./components/SupportWidget";
import ConnectionStatus from "./components/ConnectionStatus";
import { readLocal, writeLocal } from "./utils/storage";
// 무거운 차트·에디터는 해당 화면에 들어갈 때만 내려받아 첫 화면 로딩을 줄인다.
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Workspace = lazy(() => import("./pages/Workspace"));
const Practice = lazy(() => import("./pages/Practice"));
const Assignments = lazy(() => import("./pages/Assignments"));
// 메뉴 이름·순서·아이콘을 수정하는 곳. 새 주소는 아래 Routes에도 등록해야 실제 화면이 열린다.
const groups: { label: string; items: [string, string, LucideIcon][] }[] = [
  {
    label: "학습 공간",
    items: [
      ["/", "홈", House],
      ["/dashboard", "학습 대시보드", LayoutDashboard],
      ["/problems", "코딩테스트", Code2],
      ["/assignments", "실습 과제", BookOpen],
      ["/practice", "코딩 연습실", Code2],
      ["/languages", "언어별 학습", Braces],
      ["/subjects", "교과목별 학습", BookOpen],
      ["/backend", "백엔드 커리큘럼", Server],
      ["/frontend", "프론트엔드 커리큘럼", PanelsTopLeft],
    ],
  },
  {
    label: "도전과 성장",
    items: [
      ["/exams", "모의 코딩테스트", Timer],
      ["/history", "학습 기록", ChartNoAxesCombined],
      ["/notes", "오답노트", NotebookPen],
      ["/ranking", "랭킹", Trophy],
      ["/community", "커뮤니티", MessageSquare],
    ],
  },
];
export default function App() {
  const [dark, setDark] = useState(() => readLocal("dark", false));
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(
    () => window.matchMedia("(max-width:700px)").matches,
  );
  useEffect(() => {
    // JS 메뉴 동작의 모바일 기준. CSS의 700px 기준과 함께 맞춰야 한다.
    const media = window.matchMedia("(max-width:700px)");
    const update = () => setMobile(media.matches);
    media.addEventListener("change", update);
    // 아래 JSX의 순서: 접근성 링크 → 사이드바/로고 → 상단바 → 오류 안내/라우팅 → 푸터.
    // 화면의 서비스명은 이 공통 레이아웃과 index.html의 title을 함께 확인한다.
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    // 모바일 메뉴를 열면 Tab 초점을 메뉴 안에 유지한다. 닫힌 메뉴는 JSX의 inert로 접근을 막는다.
    if (!open || !mobile) return;
    const sidebar = document.getElementById("navigation");
    const items = () =>
      Array.from(
        sidebar?.querySelectorAll<HTMLElement>(
          'a,button,select,[tabindex="0"]',
        ) ?? [],
      ).filter((e) => e.offsetParent !== null);
    items()[0]?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const elements = items(),
        first = elements[0],
        last = elements.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => document.removeEventListener("keydown", trap);
  }, [open, mobile]);
  const [demoRole, setRole] = useState<Role>("STUDENT");
  const {
    user,
    serverMode,
    storageError,
    dismissStorageError,
    error,
    loading,
  } = useAppState();
  // 실제 모드는 서버가 발급한 역할만 쓴다. demoRole 변경으로 서버 권한을 얻을 수는 없다.
  const role = serverMode ? (user?.role ?? "STUDENT") : demoRole;
  const location = useLocation();
  useEffect(() => {
    // 테마는 html.dark와 CSS 변수를 연결한다. 사용자 선택은 새로고침 후에도 유지한다.
    document.documentElement.classList.toggle("dark", dark);
    writeLocal("dark", dark);
  }, [dark]);
  useEffect(() => {
    // 페이지 이동 뒤 모바일 메뉴를 닫고 본문으로 초점을 옮겨 키보드 탐색을 이어 간다.
    setOpen(false);
    document.getElementById("main")?.focus();
  }, [location.pathname]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.querySelector<HTMLButtonElement>(".mobile-menu")?.focus();
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  return (
    <>
      <a className="skip-link" href="#main">
        본문으로 건너뛰기
      </a>
      <aside
        id="navigation"
        inert={mobile && !open}
        aria-hidden={mobile && !open ? true : undefined}
        className={`sidebar ${open ? "open" : ""}`}
      >
        <Link className="brand" to="/">
          <span className="brand-icon">
            <Code2 size={24} />
          </span>
          Code<span>Axis</span>
          <small>BETA</small>
        </Link>
        <button
          className="mobile-close icon-btn"
          aria-label="메뉴 닫기"
          onClick={() => setOpen(false)}
        >
          <X />
        </button>
        <div className="workspace-label">
          <GraduationCap size={17} /> 우리의 다음 실력을 위해{" "}
          <PanelLeftClose size={15} />
        </div>
        <nav>
          {groups.map((g) => (
            <div className="nav-group" key={g.label}>
              <div className="nav-label">{g.label}</div>
              {g.items.map(([to, label, Icon]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/"}
                  className={({ isActive }) =>
                    isActive ? "nav-item active" : "nav-item"
                  }
                >
                  <Icon size={19} />
                  {label}
                  {to === "/problems" && <span className="nav-dot" />}
                </NavLink>
              ))}
            </div>
          ))}
          <div className="nav-group">
            <div className="nav-label">내 공간</div>
            <NavLink to="/profile" className="nav-item">
              <Settings size={19} />
              마이페이지
            </NavLink>
            {role !== "STUDENT" && (
              <NavLink to="/instructor" className="nav-item">
                <GraduationCap size={19} />
                교수자 페이지
              </NavLink>
            )}
            {role === "ADMIN" && (
              <NavLink to="/admin" className="nav-item">
                <ShieldCheck size={19} />
                관리자 페이지
              </NavLink>
            )}
          </div>
        </nav>
        <div className="sidebar-bottom">
          <div className="daily">
            <span className="daily-icon">
              <Flame size={22} />
            </span>
            <div>
              <strong>하루 한 문제의 힘</strong>
              <p>오늘도 작은 성장을 이어가요.</p>
            </div>
          </div>
          <Link to="/profile" className="profile">
            <span className="avatar">
              {user?.displayName.slice(0, 1) ?? "G"}
            </span>
            <div>
              <strong>
                {user?.displayName ?? "게스트"}{" "}
                <span className="badge neutral">
                  {user ? "회원" : "비회원"}
                </span>
              </strong>
              <p>{user ? "나의 학습 계정" : "가입 없이 바로 학습하세요"}</p>
            </div>
            <ChevronRight size={16} />
          </Link>
        </div>
      </aside>
      {open && (
        <button
          aria-label="메뉴 닫기"
          className="overlay"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="app-shell">
        <header className="topbar">
          <button
            className="icon-btn mobile-menu"
            aria-label="메뉴 열기"
            aria-controls="navigation"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            내 학습 공간 <ChevronRight size={13} />{" "}
            <span>
              {groups
                .flatMap((g) => g.items)
                .find((i) => i[0] === location.pathname)?.[1] ?? "CodeAxis"}
            </span>
          </div>
          <div className="top-actions">
            <span className="demo-label">
              {user ? "계정 저장 모드" : "게스트 · 이 브라우저에 저장"}
            </span>
            {!serverMode && (
              <select
                aria-label="데모 역할 선택"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
              >
                <option value="STUDENT">학생 체험</option>
                <option value="INSTRUCTOR">교수자 체험</option>
                <option value="ADMIN">관리자 체험</option>
              </select>
            )}
            {serverMode && (
              <Link
                className="button secondary"
                to={user ? "/profile" : "/auth"}
              >
                {user?.displayName ?? "로그인"}
              </Link>
            )}
            <button
              className="icon-btn"
              aria-label={dark ? "라이트 모드" : "다크 모드"}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <Link className="top-avatar avatar" to="/profile">
              {user?.displayName.slice(0, 1) ?? "G"}
            </Link>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          <ConnectionStatus />
          {!user && (
            <div className="guest-notice">
              <span>
                <strong>게스트로 이용 중이에요.</strong> 학습·북마크·메모는 가입
                없이 이용할 수 있고 이 브라우저에 저장됩니다. 실제 채점 제출과
                계정 동기화는 로그인 후 이용하세요.
              </span>
              <Link to="/languages" className="text-link">
                바로 학습하기 →
              </Link>
            </div>
          )}
          {loading && (
            <p role="status" className="global-notice">
              학습 공간을 준비하고 있습니다…
            </p>
          )}
          {error && (
            <p role="alert" className="global-notice error-text">
              {error}
            </p>
          )}
          {storageError && (
            <div role="alert" className="global-notice">
              브라우저 저장에 실패했습니다. 중요한 코드는 별도로 복사해 주세요.
              <button className="text-button" onClick={dismissStorageError}>
                닫기
              </button>
            </div>
          )}
          <Suspense
            fallback={
              <div className="empty" role="status">
                학습 공간을 준비하고 있습니다…
              </div>
            }
          >
            <Routes>
              <Route path="/auth" element={<Auth />} />
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/problems" element={<Problems />} />
              <Route path="/assignments" element={<Assignments />} />
              <Route path="/practice" element={<Practice />} />
              <Route path="/problems/:id" element={<Workspace dark={dark} />} />
              {[
                "languages",
                "subjects",
                "backend",
                "frontend",
                "exams",
                "history",
                "notes",
                "ranking",
                "community",
                "profile",
                "instructor",
                "admin",
              ].map((path) => (
                <Route
                  key={path}
                  path={`/${path}`}
                  element={<Explore page={path} role={role} />}
                />
              ))}
              <Route
                path="*"
                element={
                  <div className="empty">
                    <h1>페이지를 찾을 수 없습니다</h1>
                    <Link to="/">홈으로 돌아가기</Link>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </main>
        <SupportWidget key={user?.id ?? "guest"} />
        <footer>
          <span>
            <Code2 size={15} /> CodeAxis
          </span>
          <span>배움이 실력이 되는 곳. 함께 성장하는 개발자의 캠퍼스.</span>
          <span>© 2026 CodeAxis</span>
        </footer>
      </div>
    </>
  );
}
