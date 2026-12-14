/**
 * 역할: Spring Boot API 서버 시작점이다.
 * 수정 위치: 패키지 스캔 기준은 이 클래스, 포트·DB·채점 모드는 application.yml과 환경설정에서 수정한다.
 * 연결 흐름: main → Spring 컨테이너 → Security/Controller/Service/JDBC
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
package kr.campuscode;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CampusCodeApplication {
    public static void main(String[] args) { SpringApplication.run(CampusCodeApplication.class, args); }
}
