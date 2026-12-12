# 한국어 게임 텍스트의 출처와 생성 방법

한국어 팩은 게임에 포함된 한국어 문구와 계산기에서 작성한 설명을 구분한다. 캐릭터·장비·성유물·스킬·적·음식 등 게임 항목은 같은 TextMap 해시의 영어·한국어 쌍을 사용한다. 계산기 메뉴, 조건 선택, 평균값, 입력 안내 등 게임에 없는 표현은 별도로 번역한다.

여기서 **공식 문구**는 게임 데이터에 실린 한국어 문구라는 뜻이다. 데이터를 가져온 저장소는 커뮤니티가 추출·관리하는 공개 저장소이며 HoYoverse의 공식 API 또는 공식 배포 서비스라는 뜻이 아니다.

## 고정한 원천

- 저장소: <https://github.com/DimbreathBot/AnimeGameData>
- 커밋: `a311cd77d7dafbd2bedc7d3cac4e986c6125b586`
- 원천 파일: 영어·한국어의 기본/Medium TextMap과 캐릭터, 특성, 장비 효과, 몬스터, 아이템, 하이퍼링크의 ExcelBinOutput 테이블.
- 정확한 파일 목록, 다운로드 URL, 바이트 수와 Git blob SHA-1: `data/locales/ko/official-provenance.json`의 `source`.
- 읽은 TextMap 항목 수: 영어 854,601개, 한국어 854,661개. 이 전체를 사이트에 넣지는 않는다. 기존 계산기의 문자열 키에 대응되는 결과만 출력한다.

생성기는 원천 파일의 바이트 수와 Git blob 해시를 확인한다. manifest에 기록되지 않은 Excel/TextMap 파일이 섞였거나 기록된 내용과 달라지면 실패한다. 게임 데이터를 다른 버전으로 바꿀 때는 원천 manifest를 함께 갱신하고 아래의 검수를 다시 수행해야 한다.

## 파일별 역할

| 파일 | 내용 |
| --- | --- |
| `bin/generate_korean_official.py` | 기존 CSV의 최종 영어 키와 게임 원문을 연결하는 재생성 도구 |
| `data/locales/ko/official.json` | 게임 원문에 연결한 한국어 문자열과 계산기 형식에 맞춘 결과 |
| `data/locales/ko/official-provenance.json` | 각 키의 원천 해시, 처리 방식, 원본 CSV 위치 및 원천 manifest |
| `data/locales/ko/official-name-overrides.json` | 사람이 문맥을 확인한 이전 영어 별칭, 도감/아이템 ID, 스킬 본문 용어의 대응표 |
| `data/locales/ko/official-unmatched.json` | 공식 원문만으로 안전하게 대응하지 못한 키와 검토용 후보 문장 |
| `data/locales/ko/names.json` | 공식 용어를 사용해 작성한 계산기 고유 조건·상태 라벨 |
| `data/locales/ko/names-provenance.json` | 위 조건 라벨의 원래 영어 표현 및 자체 작성 구분 |
| `data/locales/ko/ui.json`, `mechanics.json`, `supplement.json` 등 | 계산기 UI와 나머지 계산 설명을 위한 별도 번역 레이어 |

`official-unmatched.json`은 **공식 자동 매핑 단계의 미대응 목록**이다. 다른 한국어 레이어로 이미 번역한 키도 여기에 남을 수 있다. 최종 사이트의 번역 누락 수로 해석해서는 안 된다.

## 공식 원문 매핑 결과

이 문서를 작성한 생성 결과는 **4,933개 키**다. 이 수에는 원문에서 발췌한 제목, 계산기 수치 자리표시자를 보존한 문장, 공식 성유물 이름에 세트 수를 붙인 계산기 라벨이 포함된다. 모두가 게임의 한 문장과 글자 단위로 같은 것은 아니다.

| 구분 | 공식 원문 기반 결과 | 계산기 조건 라벨 | 합계/의미 |
| --- | ---: | ---: | --- |
| 캐릭터 이름 `char_name` | 129 | 별도 UI 레이어 | 현재 캐릭터 정의의 이름 |
| 무기 이름 `weapon_name` | 258 | 0 | 현재/이전 문자열 키 포함; 고유 무기 수와 다름 |
| 성유물 이름 `artifact_set` | 68 | 별도 UI 레이어 | 현재/이전 문자열 키 포함; 고유 세트 수와 다름 |
| 적 이름 `enemy_name` | 316 | 0 | 기존 계산기 적 이름 316개 모두 대응 |
| 음식 이름 `food_name` | 81 | 0 | 기존 계산기 음식 이름 81개 모두 대응 |
| 특성·조건 이름 `talent_name` | 1,873 | 122 | 기존 키 1,995개 모두 대응 |
| 특성 설명 `talent_descr` | 1,305 | 별도 설명 레이어 | 원문 대응이 불명확한 나머지는 별도 번역 |
| 세트 효과 설명 `set_descr` | 116 | 별도 설명 레이어 | 같은 기준 적용 |

현재 프로젝트의 129개 캐릭터 정의, 248개 무기 정의, 63개 성유물 세트 정의와 문자열 키 수는 구분해야 한다. 여행자 원소별 정의와 이전 이름의 문자열 키가 있어 개수가 같지 않다. 이 표는 한국어 매핑 결과이며 게임 전체 데이터 또는 모든 계산식의 정확성 인증이 아니다.

### 처리 방식

| provenance의 `method` | 키 수 | 허용하는 대응 |
| --- | ---: | --- |
| `same-textmap-hash` | 3,483 | 표시용 서식을 제외한 영어가 일치하고 한국어 결과가 하나로 정해지는 동일 해시 |
| `same-hash-attribute-label` | 585 | 스킬 계수 설명에서 `|` 앞의 동일한 항목명 |
| `official-name-calculator-set-label` | 122 | 공식 세트 이름에 `(2세트)` 등의 계산기 라벨을 붙임 |
| `same-hash-unambiguous-numeric-substitution` | 502 | 영어·한국어에서 의미가 분명하게 대응하는 수치만 계산기 자리표시자로 치환 |
| `same-hash-aligned-sentence-fragment` | 100 | 문장 수와 각 문장의 수치 구성이 일치하는 같은 원문에서 계산기에 필요한 연속 문장만 발췌 |
| `reviewed-game-name-alias` | 94 | 도감/아이템 ID 또는 실제 효과를 확인한 이전 영어 이름과 현재 게임 이름의 대응 |
| `reviewed-same-hash-official-term-fragment` | 47 | 실제 스킬·무기 설명의 영어/한국어 용어를 사람이 대조한 발췌 |

영어 단어가 같아도 문맥이 다를 수 있다. 예를 들어 계산기의 클로린드 조건 이름 `Night Watch`를 일반 NPC 이름으로 번역하거나, 고로의 `Impregnable`을 다른 문맥의 단어로 번역하면 틀린 라벨이 된다. 검토 대응표에서는 각각 실제 스킬 문구인 **밤 순찰**, **불락**을 사용한다. 음유시인의 악장의 `Aria` 역시 무기 효과의 **영탄곡**을 사용한다. 아야토의 경우 옛 체험 안내의 상태명과 현재 스킬 본문의 상태명이 달라 현재 스킬 본문을 우선한다.

모든 문자열을 사람이 하나씩 게임 화면과 대조한 것은 아니다. 자동 대응, ID 확인, 수동 문맥 검토의 범위는 각 키의 provenance로 구분한다. 새 캐릭터 추가나 원문 변경 후에는 동일한 영어로 다른 대상을 잘못 연결하지 않았는지 검토해야 한다.

## 계산용 값과 이동 링크 보존

문장을 번역해도 `%{dmg_all}`, `%{text_percent}` 등의 내부 키, 배율, 소수점 옵션은 그대로 유지한다. 영어와 한국어에서 숫자가 등장하는 순서가 다를 수 있으므로 단순히 첫 번째 숫자를 첫 번째 변수로 바꾸지 않는다. 같은 수치가 여러 다른 의미로 반복되어 대응이 확정되지 않으면 자동 변환을 거절하고 미대응 목록에 남긴다.

자리표시자 바로 앞의 `+`·`-`도 표시 계약에 포함한다. 예를 들어 원래 계산기의 `+%{crit_dmg_charged}`는 한국어 문장에서 위치가 바뀌어도 `+`를 유지한다. 반대로 게임 한국어 원문의 `공격력+수치`와 달리 계산기 원문에 `+`가 없으면 `공격력 %{...} 증가`로 표현해 증가 의미와 계산기 표시 토큰을 함께 보존한다. 이러한 조정은 해당 키의 `renderingAdjustments: ["calculator-placeholder-signs"]`로 기록한다. 동일한 자리표시자에 서로 다른 부호가 섞여 대응이 모호하면 순서만 보고 임의로 배정하지 않는다.

`skill{burst:...}`, `skill{skill:...}`, `skill{n11190001:...}` 등은 화면에 보이는 이름만 번역하고 이동 대상 ID와 등장 횟수를 보존한다. `Moonsign: Ascendant Gleam`처럼 이름 자체에 들어 있는 콜론은 이동 대상 ID와 구분한다.

게임의 색상 태그를 계산기의 표시 태그로 바꾸되, `name{%{value}}`처럼 자리표시자 밖에 표시용 중괄호가 중첩되면 기존 화면 파서가 이를 잘못 해석하므로 해당 표시용 감싸기만 제거한다. 값 자리표시자는 보존한다.

## 재생성

재생성 도구는 외부 소스를 자동으로 찾아 최신 버전으로 바꾸지 않는다. 사용하려는 원천을 명시해야 한다. 현재 결과와 같은 원천을 준비하려면 프로젝트 루트에서 다음 예시를 실행할 수 있다. `SOURCE_DIRECTORY`는 원하는 별도 원천 데이터 디렉터리로 바꾼다.

```bash
python3 - SOURCE_DIRECTORY <<'PY'
import json
from pathlib import Path
import sys
import urllib.request

target = Path(sys.argv[1])
document = json.loads(Path('data/locales/ko/official-provenance.json').read_text())
manifest = document['source']
for item in manifest['files']:
    output = target / item['path']
    output.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(item['url'], timeout=60) as response:
        output.write_bytes(response.read())
(target / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
PY

python3 bin/generate_korean_official.py --data-root SOURCE_DIRECTORY
python3 -m unittest discover -s bin/tests -p test_korean_official.py -v
```

원천 TextMap 전체는 사이트에 포함하지 않는다. 재생성에 필요한 파일의 위치·해시만 provenance에 기록하고, 결과 overlay를 일반 문자열 빌드 과정에서 병합한다.

## 확인한 범위와 한계

생성 단계에서는 영어 원본과 비교한 모든 공식 결과의 부호를 포함한 `%{...}` 자리표시자 집합 및 중복 횟수, 계산기 스킬 이동 ID의 집합 및 중복 횟수가 일치함을 확인했다. 동적 자리표시자를 감싼 중첩 표시 태그도 제거했다. 별도 단위 회귀 검사는 숫자 순서 변경, 같은 값의 모호한 반복, 부호 표시와 증가 의미 보존, 문장 발췌의 불일치, 이동 링크 보존, 원천 파일 해시 변경 거부를 다룬다.

이 검사는 문자열 변환 계약을 확인한다. 게임 내 실제 피해량, 모든 스킬의 특수 상호작용, 최신 게임 패치의 완전성 또는 한국어 문장 전체의 의미적 완벽함을 검증하는 것은 아니다. 계산기 본체 검증과 화면에서의 한국어 렌더링 검증은 별도로 수행해야 한다.

프로그램의 MIT 라이선스와 게임 텍스트의 권리는 별개다. 게임 문구는 원문의 출처와 해시를 유지하며, 계산기에서 작성한 한국어 표현을 공식 게임 원문으로 표시하지 않는다.
