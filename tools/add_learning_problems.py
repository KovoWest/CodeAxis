"""역할: 기존 카탈로그를 재생성하지 않고 Python/C/C++ 기초 문제 3개를 추가한다.
비공개 테스트는 backend 리소스에만 기록한다. 같은 번호가 있으면 덮어쓰지 않는다.
"""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]

def main():
    path=ROOT/'shared/problems.json'
    private=ROOT/'backend/src/main/resources/private-cases.json'
    catalog=json.loads(path.read_text(encoding='utf-8'));cases=json.loads(private.read_text(encoding='utf-8'))
    starters={'Python':'import sys\n# 입력을 읽고 결과를 출력하세요.\n','C':'#include <stdio.h>\nint main(void) {\n    return 0;\n}\n','C++':'#include <iostream>\nusing namespace std;\nint main() {\n    return 0;\n}\n'}
    specs=[
      (90001,'배열 원소의 합','정수 N과 N개의 정수를 받아 합을 출력하세요.','첫 줄에 N, 다음 줄에 N개의 정수','정수의 합 한 개','3\n1 2 3\n','6\n',[('1\n-7\n','-7\n'),('5\n-2 0 8 1 -7\n','0\n'),('4\n1000000 1000000 1000000 1000000\n','4000000\n')]),
      (90002,'센서 측정값의 범위','N개의 측정값 중 최솟값과 최댓값을 공백으로 구분해 출력하세요.','첫 줄에 N, 다음 줄에 N개의 정수','최솟값 최댓값','4\n7 -2 9 3\n','-2 9\n',[('1\n5\n','5 5\n'),('5\n0 -9 -1 100 3\n','-9 100\n'),('3\n-4 -4 -4\n','-4 -4\n')]),
      (90003,'짝수 측정값 세기','N개의 정수 중 짝수의 개수를 출력하세요. 0과 음수도 입력될 수 있습니다.','첫 줄에 N, 다음 줄에 N개의 정수','짝수의 개수','5\n1 2 3 4 0\n','3\n',[('1\n1\n','0\n'),('4\n-2 -3 0 8\n','3\n'),('3\n2 4 6\n','3\n')]),
    ]
    for id,title,statement,input_format,output_format,example_input,example_output,hidden in specs:
        if any(p['id']==id for p in catalog):continue
        catalog.append(dict(id=id,title=title,difficulty='Lv.0',type='알고리즘',tag='배열·반복문',rate=0,languages=list(starters),solved=False,statement=statement,inputFormat=input_format,outputFormat=output_format,constraints=['1 ≤ N ≤ 1000','각 정수의 절댓값 ≤ 1,000,000','시간 2초, 메모리 256MiB'],examples=[dict(input=example_input,output=example_output)],contract='STDIO',starters=starters,execution='STDIO',subject='알고리즘'))
        cases[str(id)]=[dict(input=i,output=o) for i,o in hidden]
    path.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    private.write_text(json.dumps(cases,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('Catalog updated. Existing problems preserved. Private cases remain backend-only.')
if __name__=='__main__':main()
