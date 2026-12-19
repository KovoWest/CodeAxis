# 공식 이미지를 기반으로 언어 초기화 후 단일 프로세스 실행 래퍼만 적용한다.
FROM judge0/judge0:1.13.1
USER root
RUN mv /api/db/seeds.rb /api/db/seeds.original.rb
COPY seeds.rb /api/db/seeds.rb
# 설치 작업 후에는 공식 이미지와 동일한 비특권 서비스 사용자로 돌아간다.
USER judge0
