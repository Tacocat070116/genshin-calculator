# 원신 성유물 계산기 · Tacocat

ASPirine 원작과 **EugW/calculator의 유지보수 후속판**을 기반으로 한 독립 GitHub Pages 포크입니다. 계산 엔진과 성유물 최적화 기능을 이어받고, **MANOR의 민트·다크 테마와 메뉴 구성**, **한국어 언어 팩**을 결합했습니다. 원작 5.8 이후에 추가된 계산 정의도 포함합니다.

계산기: [원신 성유물 계산기 · Tacocat](https://tacocat070116.github.io/genshin-calculator/)

한국어 안내: [처음 사용하는 방법과 데이터 가져오기](https://tacocat070116.github.io/genshin-calculator/help/kor/getting-started.html)

저장소: [Tacocat070116/genshin-calculator](https://github.com/Tacocat070116/genshin-calculator)

이 저장소는 HoYoverse 공식 서비스가 아닙니다. 원본 및 후속 개발자의 저작권·MIT 라이선스는 그대로 보존합니다.

## 포함된 기능

- 캐릭터·무기·성유물·적·파티 버프 설정과 피해량 계산
- 보유 성유물 조합 최적화, 성유물 세트·무기 비교
- 로테이션 작성과 계산 결과 비교
- GOOD 성유물 파일 가져오기·내보내기, 중복 확인 및 미지원 항목 안내
- 브라우저 로컬 저장, 전체 백업 JSON과 복원, 해시 기반 빌드 링크
- 보유한 Enka JSON 파일 가져오기
- 한국어·영어·러시아어 UI, 브라우저 언어 감지와 선택 기억
- MANOR 스타일의 민트·다크 테마, 설정·분석·보관함 메뉴, GOOD 가져오기·성유물 추천 바로가기
- 한국어 게임 이름·설명과 계산기 안내, 변경 이력·데이터 보관 안내

현재 기준은 **EugW 앱 3.7.7 / 게임 7.2 관련 데이터**입니다. 캐릭터 계산 정의 129개(여행자 원소별 정의 포함), 성유물 63세트, 무기 248개가 등록되어 있습니다. 이는 모든 게임 콘텐츠나 모든 계산 결과를 독립적으로 실측 검증했다는 뜻이 아닙니다. 목록 대조와 제외 항목은 [데이터 지원 범위](docs/DATA_SUPPORT.md)에 기록합니다.

## 원작의 데이터를 가져오기

새 도메인은 원작 사이트의 브라우저 저장소에 접근할 수 없습니다.

1. 원작의 Settings에서 전체 백업 또는 GOOD 성유물 파일을 내보냅니다.
2. 이 계산기의 **보관함 → 백업·환경 설정**에서 전체 백업을 복원하거나, 상단 **GOOD 가져오기**를 누릅니다.
3. 가져오기 미리보기의 정상·중복·제외 개수를 확인합니다.
4. 장비·버프·특성 레벨을 확인한 뒤 최적화할 공격이나 로테이션을 선택합니다.

가져오기에 실패한 항목이 있으면 기존 성유물을 일괄 삭제하는 옵션은 차단됩니다. GOOD는 지원되는 성유물 정보를 옮기는 형식이며, 전체 캐릭터·로테이션 백업을 대체하지 않습니다.

전체 백업 복원은 파일에 포함된 목록에만 적용됩니다. 예를 들어 성유물만 포함된 백업은 캐릭터·로테이션을 변경하지 않습니다. 명시적으로 빈 목록을 포함한 경우에는 해당 목록을 비우며, 잘못된 백업 내용은 저장을 변경하기 전에 거부합니다.

동작을 시험할 때는 [합성 예제 성유물 10개](examples/demo-artifacts.GOOD.json)를 사용할 수 있습니다. 예제는 실제 플레이어의 데이터가 아닙니다.

## 한국어와 MANOR 인터페이스

상단 언어 메뉴에서 **한국어 / English / Русский**를 선택합니다. 첫 방문에는 브라우저 언어를 따르며, 선택한 언어와 테마를 이 브라우저에 기억합니다. 한국어를 직접 지정한 주소는 `?lang=kor`입니다.

게임에 실제로 있는 이름과 설명은 같은 TextMap ID의 영어·한국어를 연결했습니다. 출처는 `DimbreathBot/AnimeGameData`의 고정된 7.2 데이터 스냅샷 `a311cd77d7dafbd2bedc7d3cac4e986c6125b586`이며, 항목별 ID와 변환 방식은 `data/locales/ko/official-provenance.json`에 기록합니다. 이는 게임의 한국어 리소스를 사용하는 커뮤니티 계산기입니다.

계산기 전용 조건·요약·메뉴 문장은 한국어로 별도 작성합니다. 동적으로 바뀌는 수치, 정련 배율, 효과 범위와 스킬 연결은 원래 계산기와 맞춥니다. 공식 문장에 더 많은 효과가 적혀 있다는 이유로 계산 엔진에 없는 효과를 지원한다고 표시하지 않습니다. [한국어 데이터·재생성 안내](docs/KOREAN_TRANSLATION.md)에서 구분과 검토 이력을 확인할 수 있습니다.

MANOR 디자인 참조는 `Tacocat070116/manor-identity-v`의 `e51ee8fe8819b99a013a4b36970b475a66a510be`입니다. 민트·다크 색상, 한국어 시스템 글꼴, 둥근 카드·버튼과 메뉴 스타일을 계산기의 기존 기능에 맞췄습니다. 계산기 저장소와 배포는 독립적으로 유지합니다.

## GitHub Pages 배포

1. 이 프로젝트를 자신의 **독립 저장소**에 올립니다. 기존 사이트의 배포 설정을 덮어쓸 필요가 없습니다.
2. 저장소의 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.
3. `main`에 푸시하거나 Actions의 **Validate and deploy calculator**를 수동 실행합니다.
4. 언어 데이터 생성 → CPU 회귀 테스트 → 프로덕션 빌드 → 정적 자산 검증 → Pages 배포 순서로 실행됩니다.
5. 성공한 `deploy` 작업이 제공하는 실제 Pages URL을 사용합니다.

개인 계정 무료 플랜에서는 공개 저장소의 Pages를 이용할 수 있습니다. 기본 프로젝트 URL은 `https://<owner>.github.io/<repository>/` 형태이며, 자산·도움말·최적화 워커가 이 하위 경로에서 동작하도록 구성했습니다. 커스텀 도메인은 필수가 아닙니다.

워크플로는 `GITHUB_TOKEN`의 기본 저장소 읽기 권한과 배포 작업의 `pages: write`, `id-token: write`만 사용합니다. 별도의 PAT를 소스나 저장소 Secret에 넣을 필요가 없습니다.

## 로컬 개발

Node.js 24, Python 3가 필요합니다. 정확한 JavaScript 의존성은 `package-lock.json`에 고정됩니다.

```sh
npm ci
npm run build:lang
npm run test:cpu
npm run build
npm run verify:pages
```

일반 로컬 개발 환경에서는 다음 명령으로 Webpack 개발 서버를 엽니다.

```sh
npm run build:lang
npm run serve
```

빌드 결과는 `dist/`입니다. 계산기에 개인 계정 비밀번호를 입력할 필요가 없고, 성유물 계산과 저장은 브라우저에서 실행됩니다.

## 정적 배포의 범위

GitHub Pages는 서버 코드를 실행하지 않습니다. 공개 소스에 포함되지 않은 원본 백엔드를 작동하는 것처럼 연결하지 않습니다.

- Google Drive 계정 동기화 대신 로컬 JSON 백업·복원을 제공합니다. 원작 OAuth 설정과 추적 스크립트는 사용하지 않습니다.
- 원작 서버의 로그인·공개 프리셋 게시·추천 기능은 이 배포에서 제공하지 않습니다. 개인 빌드 저장과 공유 링크는 유지합니다.
- Enka UID의 실시간 서버 조회 대신 사용자가 보유한 JSON 응답 파일을 가져옵니다.
- GPU 최적화는 지원 브라우저·기기에 따라 달라집니다. CPU 기반 성유물 조합 최적화와 실제 GPU가 필요한 기능을 구분해야 합니다.
- 파일 백업은 사용자가 보관해야 합니다. 브라우저 데이터 삭제나 다른 기기에서의 접속으로 로컬 데이터가 자동 복원되지는 않습니다.

## 검증 범위

`npm run test:cpu`는 계산식, 캐릭터 데이터, 성유물 가져오기·보존, 최적화 판단·결과 정렬 등을 검증하는 기존 회귀 테스트와 이식 테스트를 실행합니다. 실제 Dawn/WebGPU 장치가 필요한 다음 6개 테스트 파일은 CPU CI에서 제외하고 제외 사실을 출력합니다.

`gpuFusedNode`, `gpuRotationOptimizer`, `artifactActionRV`, `artifactActionPredictor`, `artifactActionProjection`, `prepPoolDawn`

GPU가 있는 적절한 개발 환경에서는 `npm test`로 전체 테스트를 실행할 수 있습니다. `npm run test:gpu`는 그중 `gpuFusedNode` 파일을 실행하는 개별 명령입니다. GPU를 사용하지 않은 테스트 결과를 GPU 실기기 검증으로 표현하지 않습니다. `npm run verify:pages`는 빌드 필수 파일, CSS 자산, 워커 의존성과 프로젝트 하위 경로 호환성을 검사하고, 한국어 누락·수치 자리표시자·조건식·스킬 연결 손실이 있으면 실패합니다. 실제 실행 범위는 [검증 기록](docs/VERIFICATION.md)에 남겼습니다.

## 이후 업데이트

상위 프로젝트의 새로운 커밋을 검토한 뒤 데이터와 계산 코드, 번역, 이미지, 테스트를 함께 반영합니다. 버전 숫자나 캐릭터 이름만 추가하는 방식으로 지원을 선언하지 않습니다.

```sh
git remote add upstream https://github.com/EugW/calculator.git
git fetch upstream
git log --oneline HEAD..upstream/main
```

원격 이름이 이미 존재하면 다시 추가할 필요가 없습니다. 변경 내용을 확인하고 충돌을 해결한 뒤 회귀 테스트와 실제 브라우저 최적화 동작을 검증해 배포합니다. 이 저장소에는 검토 없이 코드를 덮어쓰는 자동 갱신 작업이 없습니다.

## 출처

- [MANOR 디자인 참조](https://github.com/Tacocat070116/manor-identity-v/tree/e51ee8fe8819b99a013a4b36970b475a66a510be)
- [한국어 게임 텍스트 스냅샷](https://github.com/DimbreathBot/AnimeGameData/tree/a311cd77d7dafbd2bedc7d3cac4e986c6125b586)
- [원작 ASPirine](https://github.com/aspirineilia/genshin_calc_pub)
- [유지보수 후속판 EugW/calculator](https://github.com/EugW/calculator)
- 기준 커밋: `6080b3ea1764cbd0e8e6d20fbaa23ded89d35ce4`
- [MIT 라이선스](LICENSE), [리소스와 의존성 고지](THIRD_PARTY_NOTICES.md)
- [GitHub Pages 공식 배포 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
