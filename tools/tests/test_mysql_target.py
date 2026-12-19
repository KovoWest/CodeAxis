"""역할: 3306/원격 DB 사용 시 프로젝트 전용 MySQL을 잘못 기동하지 않는지 검증한다."""
import unittest
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from mysql_target import database_target

class MysqlTargetTest(unittest.TestCase):
    def test_user_mysql_is_not_managed(self):
        target=database_target({'DB_URL':'jdbc:mysql://127.0.0.1:3306/campuscode'})
        self.assertEqual(target['port'],3306);self.assertFalse(target['managedLocal'])
    def test_project_mysql_is_managed(self):
        self.assertTrue(database_target({'DB_URL':'jdbc:mysql://127.0.0.1:3308/campuscode'})['managedLocal'])
    def test_remote_and_optout_are_not_managed(self):
        self.assertFalse(database_target({'DB_URL':'jdbc:mysql://db.internal:3308/campuscode'})['managedLocal'])
        self.assertFalse(database_target({'DB_URL':'jdbc:mysql://127.0.0.1:3308/campuscode','MYSQL_MANAGED_LOCAL':'false'})['managedLocal'])

if __name__=='__main__':unittest.main()
