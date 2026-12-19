# 3306 MySQL 연결 전환

이 문서는 사용자 관리 MySQL(3306)에 연결하기 위한 절차다. 기존 프로젝트 전용 3308 데이터는 자동 이전하거나 삭제하지 않는다.

## 접속 정보 준비

Git 제외 파일 `backend/.env.mysql.3306.local`의 `MYSQL_USER`, `MYSQL_PASSWORD`에 Workbench에서 실제 접속되는 값을 입력한다. 비밀번호를 채팅·예제 파일에 입력하지 않는다. 이 파일은 연결 검증용이며 앱이 자동으로 읽지는 않는다.

```properties
DB_URL=jdbc:mysql://127.0.0.1:3306/campuscode?connectionTimeZone=UTC&characterEncoding=UTF-8
MYSQL_USER=
MYSQL_PASSWORD=
```

```powershell
python tools/check_mysql_connection.py --config backend/.env.mysql.3306.local
python tools/connect_mysql_3306.py
```

전환 도구는 인증 후 필요하면 DB를 생성한다. root로 접속했다면 기존 root 비밀번호를 바꾸지 않고 해당 DB에만 권한을 가진 임의 이름의 앱 계정을 새로 만든다. root 비밀번호를 앱 실행 설정에 복사하지 않는다. 이미 다른 용도로 쓰는 테이블이 있고 Flyway 기록이 없는 DB에는 연결 설정을 적용하지 않는다.

검증에 성공한 설정만 `backend/.env.mysql.local`에 반영한다. 이전 설정은 `.tools/mysql-switch-backups/<시각>/previous.env`에 보존하고 Judge0 설정은 유지한다. 앱용 MySQL 계정과 비밀번호는 로컬 설정에서 확인하며 공유하지 않는다. 새 계정 생성 후 문제가 발생하면 DB에 제한된 계정만 남을 수 있으나 운영 계정을 자동 삭제하거나 초기화하지 않는다.

## 백엔드 재시작과 확인

`tools/Stop-CodeAxis.ps1` 실행 후 기존 감시 프로세스가 완전히 종료된 뒤 `tools/Start-CodeAxis.ps1`을 실행한다. Flyway가 3306 DB에 필요한 테이블을 생성한다.

```powershell
python tools/mysql_target.py
python tools/check_mysql_connection.py
# 검증 계정 1개를 생성하고 실제 앱→현재 DB 저장을 확인한다.
python tools/verify_mysql_registration.py
```

`mysql_target.py` 결과가 port 3306 / managedLocal false인지, `.tools/service/status.json`의 database와 API 준비 상태가 맞는지 확인한다. Workbench에서도 127.0.0.1:3306으로 연결해 `campuscode`의 테이블을 확인한다.

3306 서버의 자동 시작은 해당 MySQL Windows 서비스 설정에서 관리한다. 감시 도구는 주소/포트를 점검할 뿐 사용자 서버를 시작·종료하지 않는다. 3308로 몰래 대체 연결하지 않는다. 현재 연결을 3308로 되돌리려면 보존한 이전 설정을 복구하고 앱을 재시작한다. 데이터 이전은 별도 백업/복원과 검증이 필요하다.

## 수정 위치

- `tools/mysql_target.py`: DB 주소와 자동 관리 범위 판정
- `tools/service_supervisor.py`, `Start-Backend.ps1`: 실제 연결 대상을 따르는 자동 실행
- `tools/connect_mysql_3306.py`: 인증·전용 계정·기존 설정 백업·원자적 설정 전환
- `tools/check_mysql_connection.py`: 비밀을 노출하지 않는 MySQL 조회
- `tools/tests/test_mysql_target.py`: 3306/3308/원격 서버 관리 범위 검증

접속 정보가 입력되지 않았거나 인증이 실패하면 전환을 완료했다고 처리하지 않는다.
