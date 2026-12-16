# 역할: 직접 관리하는 소스 파일의 설명 주석 누락을 찾아 보고한다.
# 수정 위치: 점검 범위는 SOURCES, 제외 확장자와 헤더 판정은 inspect에서 수정한다.
# 연결 흐름: python tools/audit_comments.py → 파일별 누락 목록. 생성물·외부 코드는 검사하지 않는다.
"""첫 설명 주석을 검사한다. 문서화 품질 자체는 코드 리뷰로 확인해야 한다."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ['frontend/src', 'frontend/tests', 'backend/src', 'tools', 'frontend/tools', '.github/workflows']
EXTENSIONS = {'.ts', '.tsx', '.js', '.mjs', '.java', '.py', '.ps1', '.css', '.sql', '.yml'}

def inspect():
    files = []
    for source in SOURCES:
        files.extend(path for path in (ROOT / source).rglob('*') if path.is_file() and path.suffix in EXTENSIONS and '__pycache__' not in path.parts)
    files.extend((ROOT / 'frontend').glob('*.ts'))
    missing = []
    for path in sorted(set(files)):
        # 이미 적용된 Flyway 파일은 체크섬 보존을 위해 설명을 같은 폴더 README에 둔다.
        if path.suffix == '.sql' and 'migration' in path.parts:
            if not (path.parent / 'README.md').is_file():
                missing.append(path.relative_to(ROOT).as_posix() + ' (missing migration guide)')
            continue
        # TypeScript의 reference 지시문도 유지하면서 그 아래 설명 주석을 확인한다.
        header = path.read_text(encoding='utf-8-sig')[:1000]
        if '역할:' not in header:
            missing.append(path.relative_to(ROOT).as_posix())
    return len(set(files)), missing

if __name__ == '__main__':
    count, missing = inspect()
    print(f'Checked {count} source files; missing role comments: {len(missing)}')
    for path in missing:
        print(path)
    raise SystemExit(bool(missing))
