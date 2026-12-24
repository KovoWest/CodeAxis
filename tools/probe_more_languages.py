"""역할: 기존 Python/C 검사 후 C++ 제한을 검사한다. Java는 성공을 추정하지 않고 결과를 기록한다.
WSL에서 실행하며 로컬 웹 서버에서는 제출 코드를 실행하지 않는다.
"""
import json
from pathlib import Path
import probe_judge0 as probe

checks=[
 ('cpp_stdio','#include <iostream>\nint main(){int n;std::cin>>n;std::cout<<n*2<<"\\n";}',3,'84'),
 ('cpp_compile_error','int main( {',6,None),
 ('cpp_time_limit','int main(){for(;;){}}',5,None),
 ('cpp_memory','#include <cstdlib>\n#include <cstdio>\nint main(){void*p=malloc(512UL*1024*1024);puts(p?"UNBOUNDED":"MEMORY_BLOCKED");}',3,'MEMORY_BLOCKED'),
 ('cpp_process','#include <unistd.h>\n#include <cstdio>\nint main(){pid_t p=fork();if(p==0)_exit(0);puts(p<0?"FORK_BLOCKED":"FORK_ALLOWED");}',3,'FORK_BLOCKED'),
 ('cpp_network','#include <sys/socket.h>\n#include <netinet/in.h>\n#include <arpa/inet.h>\n#include <cstdio>\nint main(){int s=socket(AF_INET,SOCK_STREAM,0);sockaddr_in a={};a.sin_family=AF_INET;a.sin_port=htons(80);inet_pton(AF_INET,"1.1.1.1",&a.sin_addr);puts(connect(s,(sockaddr*)&a,sizeof(a))<0?"NETWORK_BLOCKED":"NETWORK_OPEN");}',3,'NETWORK_BLOCKED'),
]
results=[]
for name,source,status,output in checks:
    result=probe.run(source,54,'42\n')
    assert result['status']['id']==status,(name,result['status'],result.get('compile_output'),result.get('stderr'))
    if output is not None:assert result.get('stdout','').strip()==output,(name,result.get('stdout'))
    results.append({'name':name,'status':result['status']['id']});print(name+': PASS',flush=True)
java=probe.run('public class Main { public static void main(String[]args){System.out.println(42);} }',62,'')
report={'cppReady':True,'checks':results,'javaReady':False,'javaObservedStatus':java['status']['id'],'javaReason':'현재 단일 실행 프로세스/256MiB 환경에서 JVM 전체 검증 미완료. 활성화하지 않음.'}
Path('/opt/codeaxis-judge0/more-languages.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('C++ validated. Java remains disabled; observed status='+str(java['status']['id']))
