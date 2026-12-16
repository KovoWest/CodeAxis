/**
 * 역할: 언어별 시작 준비와 학습 이어하기 안내를 표시한다.
 * 수정 위치: 안내 데이터는 beginnerGuide, 화면 구성은 이 파일에서 수정한다.
 * 연결 흐름: 선택 언어·진도 → 시작 안내 → 단원 이동
 */
import { beginnerGuides } from "../services/beginnerGuide";

export default function BeginnerGuide({
  language,
  onStart,
  hasProgress,
}: {
  language: string;
  onStart: () => void;
  hasProgress: boolean;
}) {
  const guide = beginnerGuides[language];
  return (
    <section
      className="beginner-welcome"
      aria-label="처음 시작하는 분을 위한 안내"
    >
      <div>
        <span className="eyebrow">처음이어도 괜찮아요</span>
        <h2>오늘은 예제 하나만 이해해 볼까요?</h2>
        <p>
          모두 외울 필요 없어요. 짧은 코드를 읽고, 결과를 확인하고, 숫자 하나를
          바꾸는 것부터 시작하세요.
        </p>
        <button className="button primary" onClick={onStart}>
          {hasProgress ? "이어서 학습하기" : `${language} 첫 예제 시작하기`} →
        </button>
      </div>
      <ol className="beginner-steps">
        <li>
          <span>1</span>
          <div>
            <strong>읽어보기</strong>
            <small>쉬운 설명과 짧은 코드</small>
          </div>
        </li>
        <li>
          <span>2</span>
          <div>
            <strong>결과 맞혀보기</strong>
            <small>힌트를 봐도 괜찮아요</small>
          </div>
        </li>
        <li>
          <span>3</span>
          <div>
            <strong>하나 바꿔보기</strong>
            <small>복사해서 내 환경에서 실습</small>
          </div>
        </li>
      </ol>
      <details className="beginner-details">
        <summary>{language} 실행 준비 · 어디에 코드를 쓰나요?</summary>
        <p>
          <strong>{guide.purpose}</strong> · 작성 위치: {guide.file}
        </p>
        <ol>
          {guide.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="muted small">
          터미널은 명령어를 입력하는 창이고, 컴파일은 코드를 실행 가능한 형태로
          바꾸는 과정이에요. 환경 준비 전에도 아래의 예제 읽기와 결과 맞히기는
          할 수 있어요.
        </p>
      </details>
    </section>
  );
}
