"""역할: 전환 실패 시 기존 설정을 보존하고 관리자 비밀번호를 앱에 복사하지 않는지 검증한다."""
import contextlib
import io
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import connect_mysql_3306 as switch

class MysqlSwitchTest(unittest.TestCase):
    def prepare(self,folder):
        root=Path(folder);(root/'backend').mkdir()
        active=root/'backend/.env.mysql.local'
        active.write_text('DB_URL=jdbc:mysql://127.0.0.1:3308/campuscode\nMYSQL_USER=old_app\nMYSQL_PASSWORD=old-fixture\nJUDGE_MODE=judge0\nJUDGE0_TOKEN=judge-fixture\n')
        candidate=root/'backend/.env.mysql.3306.local'
        candidate.write_text('DB_URL=jdbc:mysql://127.0.0.1:3306/campuscode\nMYSQL_USER=root\nMYSQL_PASSWORD=admin-fixture\n')
        return root,active

    def test_authentication_failure_preserves_active_configuration(self):
        with tempfile.TemporaryDirectory() as folder:
            root,active=self.prepare(folder);original=active.read_bytes()
            with patch.object(switch,'ROOT',root),patch.object(switch,'check',side_effect=RuntimeError('ACCESS_DENIED')):
                with self.assertRaises(RuntimeError):switch.main()
            self.assertEqual(active.read_bytes(),original)

    def test_admin_password_is_not_copied_and_judge_is_preserved(self):
        with tempfile.TemporaryDirectory() as folder:
            root,active=self.prepare(folder)
            report={'database':'campuscode','tables':[]}
            with patch.object(switch,'ROOT',root),patch.object(switch,'check',return_value=report),patch.object(switch,'mysql_query') as query,contextlib.redirect_stdout(io.StringIO()):
                switch.main()
            self.assertEqual(query.call_count,1)
            content=active.read_text()
            self.assertNotIn('admin-fixture',content)
            self.assertIn('MYSQL_USER=codeaxis_app_',content)
            self.assertIn('JUDGE0_TOKEN=judge-fixture',content)
            self.assertIn('MYSQL_MANAGED_LOCAL=false',content)
            self.assertEqual(len(list((root/'.tools/mysql-switch-backups').glob('*/previous.env'))),1)

    def test_unrelated_schema_is_not_reused(self):
        with tempfile.TemporaryDirectory() as folder:
            root,active=self.prepare(folder);original=active.read_bytes()
            with patch.object(switch,'ROOT',root),patch.object(switch,'check',return_value={'database':'campuscode','tables':['unrelated']}),patch.object(switch,'mysql_query') as query:
                with self.assertRaises(ValueError):switch.main()
            query.assert_not_called();self.assertEqual(active.read_bytes(),original)

if __name__=='__main__':unittest.main()
