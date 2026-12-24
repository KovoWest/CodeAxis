# 역할: 공식 초기화 직후 실행용 shell을 exec로 교체한다. 재시작해도 설정이 되돌아가지 않는다.
load File.join(__dir__, "seeds.original.rb")
Language.where(id: 71, run_cmd: "/usr/local/python-3.8.1/bin/python3 script.py")
        .update_all(run_cmd: "exec /usr/local/python-3.8.1/bin/python3 script.py")
Language.where(id: 50, run_cmd: "./a.out", compile_cmd: "/usr/local/gcc-9.2.0/bin/gcc %s main.c")
        .update_all(run_cmd: "exec ./a.out", compile_cmd: "exec /usr/local/gcc-9.2.0/bin/gcc %s main.c")
Language.where(id: 54, run_cmd: "LD_LIBRARY_PATH=/usr/local/gcc-9.2.0/lib64 ./a.out", compile_cmd: "/usr/local/gcc-9.2.0/bin/g++ %s main.cpp")
        .update_all(run_cmd: "LD_LIBRARY_PATH=/usr/local/gcc-9.2.0/lib64 exec ./a.out", compile_cmd: "exec /usr/local/gcc-9.2.0/bin/g++ %s main.cpp")
