/**
 * 역할: 홈페이지에서도 선택한 언어의 편집기와 실행 결과를 바로 제공한다.
 * 수정 위치: 초기 언어는 여기, 실제 코딩 기능은 FreeCoding을 공유한다.
 * 연결 흐름: 홈 펼치기 → 언어 선택 → 연습실과 같은 초안·실행기.
 */
import { useState } from "react";
import FreeCoding from "./FreeCoding";
import { readLocal, writeLocal } from "../utils/storage";
export default function HomePractice() {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState(() =>
    readLocal("home-practice-language", "Python"),
  );
  return (
    <details
      className="panel guided-details home-practice"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>홈에서 바로 코드 작성·실행하기</summary>
      <p>
        언어를 선택하면 해당 코드와 실행 결과를 이 화면에서 확인할 수 있어요.
        연습실과 초안을 공유해요.
      </p>
      {open && (
        <FreeCoding
          requestedLanguage={language}
          onLanguage={(value) => {
            setLanguage(value);
            writeLocal("home-practice-language", value);
          }}
        />
      )}
    </details>
  );
}
