"""역할: 비밀 검사에서 실제 값 없이 파일 차단·예제 처리·로컬 비밀 탐지를 검증한다."""
import sys
from pathlib import Path
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from check_staged_secrets import inspect_file

class SecretGuardTest(unittest.TestCase):
    def test_private_paths_are_blocked(self):
        for path in ['backend/.env.mysql.local','.env.production','.tools/mysql/client.cnf','cert/private.key']:
            self.assertIsNotNone(inspect_file(path,b''))
    def test_examples_require_blank_secrets(self):
        self.assertIsNone(inspect_file('backend/.env.example',b'MYSQL_PASSWORD=\nMYSQL_USER=campuscode'))
        self.assertIsNotNone(inspect_file('backend/.env.example',b'MYSQL_PASSWORD=fixture-only'))
    def test_known_values_are_never_allowed_in_source(self):
        self.assertIsNotNone(inspect_file('config.txt',b'value=fixture-only',['fixture-only']))
        self.assertIsNone(inspect_file('normal.ts',b'export const active = true;',['fixture-only']))
    def test_windows_crlf_empty_values_are_not_secrets(self):
        self.assertIsNone(inspect_file('backend/.env.example',b'MYSQL_PASSWORD=\r\nMYSQL_USER=campuscode\r\n'))
        self.assertIsNotNone(inspect_file('backend/.env.example',b'MYSQL_PASSWORD=fixture-only\r\n'))

if __name__=='__main__':unittest.main()
