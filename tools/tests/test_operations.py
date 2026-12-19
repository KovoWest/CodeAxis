"""역할: 운영 준비 도구가 기존 비밀/운영 DB를 덮어쓰거나 손상 백업을 승인하지 않는지 검증한다."""
import gzip
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from prepare_production import prepare, validate_domain
from database_backup import checksum, restore_name, verify_backup

class OperationsTest(unittest.TestCase):
    def test_environment_preserves_existing_file(self):
        with tempfile.TemporaryDirectory() as folder:
            path=Path(folder)/'.env.production'
            prepare(path,'code.example.com','admin@example.com')
            original=path.read_text(encoding='utf-8')
            self.assertIn('COOKIE_SECURE=true',original)
            with self.assertRaises(FileExistsError): prepare(path,'other.example.com','admin@example.com')
            self.assertEqual(path.read_text(encoding='utf-8'),original)

    def test_rejects_domain_injection_and_nonpublic_names(self):
        for value in ['https://code.example.com','code.example.com\nEVIL=1','localhost','foo.local','a.com:443']:
            with self.subTest(value=value),self.assertRaises(ValueError): validate_domain(value)

    def test_restore_cannot_target_live_database(self):
        self.assertEqual(restore_name('campuscode_20261219_restore'),'campuscode_20261219_restore')
        for name in ['campuscode','mysql','x; DROP DATABASE campuscode','a_restore`']:
            with self.subTest(name=name),self.assertRaises(ValueError): restore_name(name)

    def test_backup_integrity_and_corruption(self):
        with tempfile.TemporaryDirectory() as folder:
            path=Path(folder)/'backup.sql.gz'
            with gzip.open(path,'wb') as handle: handle.write(b'CREATE TABLE example(id int);')
            manifest=path.with_name(path.name+'.json')
            manifest.write_text(json.dumps({'file':path.name,'sha256':checksum(path)}))
            verify_backup(path)
            with path.open('ab') as handle: handle.write(b'corrupted')
            with self.assertRaises(ValueError): verify_backup(path)

if __name__=='__main__': unittest.main()
