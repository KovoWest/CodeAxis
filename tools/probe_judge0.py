"""격리 호스트에서 Judge0의 실제 제한을 검증한다. 제출 코드는 HTTP로만 전송한다.
설정 파일의 비밀은 읽되 출력하지 않는다. WSL 전용 폴더에서 사용할 개발 검증 도구다.
"""
import argparse
import base64
import json
from pathlib import Path
import time
import urllib.request

parser=argparse.ArgumentParser()
parser.add_argument('--config',default='/opt/codeaxis-judge0/judge0.conf')
parser.add_argument('--url',default='http://127.0.0.1:2358')
parser.add_argument('--report',default='/opt/codeaxis-judge0/probe.json')
args=parser.parse_args()
settings={}
for line in Path(args.config).read_text().splitlines():
    if '=' in line and not line.startswith('#'):
        key,value=line.split('=',1);settings[key]=value

def call(path,body=None):
    data=json.dumps(body).encode() if body is not None else None
    request=urllib.request.Request(args.url+path,data=data,headers={'X-Auth-Token':settings['AUTHN_TOKEN'],'Content-Type':'application/json'})
    with urllib.request.urlopen(request,timeout=10) as response:return json.load(response)

deadline=time.monotonic()+120
while True:
    try:config=call('/config_info');break
    except Exception:
        if time.monotonic()>deadline:raise
        time.sleep(2)
assert config['enable_network'] is False and config['allow_enable_network'] is False
assert any(language['id']==71 and 'Python' in language['name'] for language in call('/languages'))

def run(source,language_id=71,stdin=''):
    payload=dict(source_code=base64.b64encode(source.encode()).decode(),stdin=base64.b64encode(stdin.encode()).decode(),language_id=language_id,cpu_time_limit=2,wall_time_limit=5,memory_limit=262144,max_processes_and_or_threads=1,max_file_size=64,enable_network=False)
    token=call('/submissions?base64_encoded=true&wait=false',payload)['token']
    deadline=time.monotonic()+45
    while True:
        result=call('/submissions/'+token+'?base64_encoded=true')
        if result['status']['id']>2:
            for field in ['stdout','stderr','compile_output']:
                if result.get(field):result[field]=base64.b64decode(result[field]).decode('utf-8',errors='replace')
            return result
        if time.monotonic()>deadline:raise TimeoutError('Judge0 probe timed out')
        time.sleep(.3)

scenarios=[
 ('python',"print('CodeAxis')",3,'CodeAxis'),
 ('time_limit','while True:\n    pass',5,None),
 ('memory_limit','buffer = bytearray(512 * 1024 * 1024)',11,None),
 ('network',"import socket\ntry:\n    socket.create_connection(('1.1.1.1',80),timeout=.5)\n    print('NETWORK_OPEN')\nexcept OSError:\n    print('NETWORK_BLOCKED')",3,'NETWORK_BLOCKED'),
 ('process_limit',"import os\ntry:\n    child=os.fork()\n    if child==0: os._exit(0)\n    print('FORK_ALLOWED')\nexcept OSError:\n    print('FORK_BLOCKED')",3,'FORK_BLOCKED'),
 ('filesystem',"import os\nprint(os.path.exists('/judge0.conf'), os.path.exists('/mnt/c'))",3,'False False'),
]
reports=[]
for name,source,status,output in scenarios:
    result=run(source)
    assert result['status']['id']==status,(name,result['status'],result.get('message'),result.get('stderr'))
    if output is not None:assert result.get('stdout','').strip()==output,(name,result.get('stdout'))
    reports.append(dict(name=name,status=result['status']['id'],time=result.get('time'),memory=result.get('memory')))
    print(name+': PASS',flush=True)
for name,source,status,output in [
 ('c_stdio','#include <stdio.h>\nint main(){int n;scanf("%d",&n);printf("value=%d\\n",n);return 0;}',3,'value=42'),
 ('c_compile_error','int main( {',6,None),
 ('c_time_limit','int main(){for(;;){}return 0;}',5,None),
 ('c_runtime_error','int main(){volatile int *p=0;*p=1;return 0;}',7,None),
 ('c_memory_limit','#include <stdlib.h>\n#include <stdio.h>\nint main(){void*p=malloc(512UL*1024*1024);puts(p?"UNBOUNDED":"MEMORY_BLOCKED");return 0;}',3,'MEMORY_BLOCKED'),
 ('c_process_limit','#include <unistd.h>\n#include <stdio.h>\nint main(){pid_t p=fork();if(p==0)_exit(0);puts(p<0?"FORK_BLOCKED":"FORK_ALLOWED");return 0;}',3,'FORK_BLOCKED'),
 ('c_network','#include <sys/socket.h>\n#include <netinet/in.h>\n#include <arpa/inet.h>\n#include <stdio.h>\nint main(){int s=socket(AF_INET,SOCK_STREAM,0);struct sockaddr_in a={0};a.sin_family=AF_INET;a.sin_port=htons(80);inet_pton(AF_INET,"1.1.1.1",&a.sin_addr);puts(connect(s,(void*)&a,sizeof(a))<0?"NETWORK_BLOCKED":"NETWORK_OPEN");return 0;}',3,'NETWORK_BLOCKED'),
]:
    result=run(source,50,'42\n')
    assert result['status']['id']==status,(name,result['status'],result.get('compile_output'),result.get('stderr'))
    if output is not None:assert result.get('stdout','').strip()==output,(name,result.get('stdout'))
    reports.append(dict(name=name,status=result['status']['id'],time=result.get('time'),memory=result.get('memory')))
    print(name+': PASS',flush=True)
Path(args.report).write_text(json.dumps(reports,indent=2))
print('Isolated Judge0 runtime probes passed. Secrets were not printed.')
