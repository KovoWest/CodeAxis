/**
 * 역할: 서비스 첫 화면의 소개·지원 언어·추천 문제·과정·소식을 배치한다.
 * 수정 위치: 화면 문구와 순서는 여기, 추천 데이터는 services/data.ts, 전체 메뉴·로고는 App.tsx, 스타일은 CSS에서 수정한다.
 * 연결 흐름: 공통 App 레이아웃 → 홈 JSX → 문제/학습/커뮤니티 링크
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Code2,
  GraduationCap,
  Layers,
  MoveUpRight,
  Sparkles,
  Terminal,
  Trophy,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { CourseCards, SectionTitle } from "../components/ui";
import { useAppState } from "../services/AppState";
import { languages, problems, subjects } from "../services/data";
import HomePractice from "../components/HomePractice";
export default function Home() {
  const { user } = useAppState();
  return (
    <div className="page home">
      <div className="greeting">
        <div>
          <span className="eyebrow">YOUR NEXT CHAPTER</span>
          <h1>
            반가워요, {user?.displayName ?? "게스트"}님{" "}
            <span className="wave">✦</span>
          </h1>
          <p>오늘의 한 줄이 내일의 실력이 됩니다.</p>
        </div>
        <Link className="text-link" to="/dashboard">
          내 학습 현황 <ArrowRight size={16} />
        </Link>
      </div>
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-pill">
            <span /> 배우고, 풀고, 함께 성장하는 공간
          </div>
          <h2>
            코드 한 줄에서 시작하는
            <br />
            <em>무한한 가능성.</em>
          </h2>
          <p>
            전공 기초부터 코딩테스트까지.
            <br />
            나만의 속도로 배우고, 확실한 실력으로 이어가세요.
          </p>
          <div className="hero-buttons">
            <Link className="button white" to="/languages">
              코딩 첫걸음 시작하기 <ArrowRight size={17} />
            </Link>
            <Link className="hero-secondary" to="/problems">
              문제 둘러보기 <ChevronRight size={17} />
            </Link>
          </div>
          <div className="hero-proof">
            <span className="mini-avatars">
              <i>김</i>
              <i>이</i>
              <i>박</i>
              <i>최</i>
            </span>
            <span>
              <strong>1,248명</strong>의 학생이 함께 성장하고 있어요{" "}
              <small>샘플</small>
            </span>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="floating-tag">
            <span className="green-dot" /> 오늘도 한 단계 성장!
          </div>
          <div className="code-window">
            <div className="window-top">
              <span className="window-dots">● ● ●</span>
              <span>my_future.py</span>
              <Code2 size={15} />
            </div>
            <div className="code-content">
              <div>
                <b>1</b>
                <span className="comment"># 작은 시작, 더 큰 내일</span>
              </div>
              <div>
                <b>2</b>
                <span>
                  <i>def</i> <strong>build_my_future</strong>():
                </span>
              </div>
              <div>
                <b>3</b>
                <span>
                  　 skills = [<q>배움</q>, <q>도전</q>]
                </span>
              </div>
              <div>
                <b>4</b>
                <span>
                  　 <i>for</i> day <i>in</i> everyday:
                </span>
              </div>
              <div>
                <b>5</b>
                <span>
                  　　 skills.<strong>append</strong>(<q>성장</q>)
                </span>
              </div>
              <div>
                <b>6</b>
                <span>
                  　 <i>return</i> <q>더 나은 나</q>
                </span>
              </div>
              <div>
                <b>7</b>
              </div>
              <div>
                <b>8</b>
                <span>
                  <strong>build_my_future</strong>()
                  <span className="cursor">▏</span>
                </span>
              </div>
            </div>
            <div className="code-status">
              <Check size={13} /> All possibilities passed <span>Python 3</span>
            </div>
          </div>
          <div className="floating-achievement">
            <span>
              <Trophy size={22} />
            </span>
            <div>
              <strong>오늘의 도전 완료</strong>
              <small>가능성이 실력이 되는 순간</small>
            </div>
            <Sparkles size={18} />
          </div>
        </div>
      </section>
      <HomePractice />
      <section className="quick-stats">
        <div>
          <span className="stat-icon blue">
            <Code2 />
          </span>
          <div>
            <strong>풀수록 단단해지는 실력</strong>
            <p>단계별 코딩 문제</p>
          </div>
          <span className="stat-number">
            {problems.length}
            <span>개</span>
          </span>
        </div>
        <div>
          <span className="stat-icon purple">
            <BookOpen />
          </span>
          <div>
            <strong>기초부터 탄탄하게</strong>
            <p>전공 맞춤 학습 과정</p>
          </div>
          <span className="stat-number">
            {subjects.length}
            <span>개</span>
          </span>
        </div>
        <div>
          <span className="stat-icon green">
            <Users />
          </span>
          <div>
            <strong>혼자보다 함께</strong>
            <p>함께 성장하는 학습 커뮤니티</p>
          </div>
          <Link to="/community" aria-label="커뮤니티 보기">
            <MoveUpRight size={21} />
          </Link>
        </div>
      </section>
      <section className="language-strip">
        <span>어떤 언어로 시작할까요?</span>
        <div>
          {languages.slice(0, 8).map((l, i) => (
            <Link key={l} to={`/languages?language=${encodeURIComponent(l)}`}>
              <span className={`language-mark mark-${i}`}>
                {["C", "C⁺⁺", "J", "Py", "JS", "TS", "K", "SQL"][i]}
              </span>
              {l}
            </Link>
          ))}
          <Link to="/languages" aria-label="전체 언어 보기">
            <span className="language-mark more">+3</span>
          </Link>
        </div>
      </section>
      <section className="section">
        <SectionTitle title="지금, 이 문제에 도전해 보세요" to="/problems" />
        <p className="section-description">
          작은 성공을 쌓으며 문제 해결력을 키워보세요.
        </p>
        <div className="challenge-grid">
          {problems.slice(0, 3).map((p, i) => (
            <Link
              className="challenge-card"
              to={`/problems/${p.id}`}
              key={p.id}
            >
              <div className="challenge-top">
                <span className={`badge difficulty-${p.difficulty}`}>
                  {p.difficulty}
                </span>
                <span className="muted small">#{p.id}</span>
                <span className="push">
                  <MoveUpRight size={17} />
                </span>
              </div>
              <h3>{p.title}</h3>
              <p>
                {
                  [
                    "배열 속 두 숫자, 하나의 정답을 찾아보세요.",
                    "열고 닫는 괄호 속 규칙을 발견해 보세요.",
                    "순서 속에 숨겨진 최적의 해답을 찾아보세요.",
                  ][i]
                }
              </p>
              <div className="challenge-bottom">
                <span className="tag">{p.tag}</span>
                <span>
                  정답률 <strong>{p.rate}%</strong>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="section">
        <SectionTitle title="차근차근, 나에게 맞는 학습 과정" to="/languages" />
        <p className="section-description">
          기초 개념부터 실전 활용까지, 이어지는 배움의 여정.
        </p>
        <CourseCards />
      </section>
      <section className="bottom-grid">
        <div>
          <SectionTitle title="캠퍼스 소식" to="/community" label="더 보기" />
          <div className="notice-list">
            {[
              "CodeAxis에 오신 것을 환영합니다!",
              "12월 모의 코딩테스트 안내",
              "함께 만드는 학습 공간, 의견을 들려주세요",
            ].map((n, i) => (
              <Link key={n} to="/community">
                <span className={`badge ${i === 0 ? "blue" : "neutral"}`}>
                  {i === 0 ? "공지" : "소식"}
                </span>
                <span>{n}</span>
                <time>12.{String(12 - i * 3).padStart(2, "0")}</time>
                <ChevronRight size={14} />
              </Link>
            ))}
          </div>
        </div>
        <div className="community-banner">
          <span className="banner-icon">
            <GraduationCap size={29} />
          </span>
          <div>
            <span className="eyebrow">BETTER TOGETHER</span>
            <h3>막히는 순간, 함께 풀어요.</h3>
            <p>질문하고 나누며 더 멀리 성장하세요.</p>
            <Link to="/community">
              커뮤니티 둘러보기 <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      <div className="feature-note">
        <Layers size={16} /> 전공 학습부터 실전 코딩테스트까지, 하나의 연결된
        경험 <Terminal size={16} />
      </div>
    </div>
  );
}
