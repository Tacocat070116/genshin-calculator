# 데이터 지원 범위와 검증 근거

확인일: **2026-12-12**. 이 문서는 계산기 코드에 등록된 데이터, 외부 데이터 목록과의 대조 결과, 아직 별도로 검증해야 하는 계산 정확도를 구분한다.

## 기반 소스와 버전

| 구분 | 확인한 값 | 근거 |
| --- | --- | --- |
| 현재 기반 프로젝트 | `EugW/calculator` | [공개 저장소](https://github.com/EugW/calculator) |
| 기준 커밋 | `6080b3ea1764cbd0e8e6d20fbaa23ded89d35ce4` | [고정된 소스](https://github.com/EugW/calculator/tree/6080b3ea1764cbd0e8e6d20fbaa23ded89d35ce4) |
| 기준 커밋 날짜 | 2026-12-05 | 커밋 메타데이터 |
| 계산기 애플리케이션 버전 | `3.7.7` | `package.json`의 `version` |
| 최신 변경 이력에 표시된 버전 | `3.7.3`, 2026-11-09 | `src/help/eng/changelog.html`: Mitya와 Valeriy 추가 |
| 구현에서 확인한 게임 데이터 범위 | 7.2 항목 포함 | `data/strings/7.2/`, 두 캐릭터의 계산 정의, `test/update72Weapons.test.js` |
| 원작 비교 기준 | `aspirineilia/genshin_calc_pub`, `f3b064b480b1cf813646ab9767cbb934b4c33dd8` | [원작의 고정된 소스](https://github.com/aspirineilia/genshin_calc_pub/tree/f3b064b480b1cf813646ab9767cbb934b4c33dd8) |

계산기의 **3.7.7**과 게임 데이터의 **7.2**는 서로 다른 버전이다. 변경 이력의 최신 제목은 패키지 버전보다 이전이므로, 변경 이력에 없는 3.7.4~3.7.7의 작업 내용을 임의로 추정하지 않는다.

원작 5.8 데이터만 복제하면 이후 콘텐츠를 사용하려는 목적을 충족하지 못한다. 현재 기반은 원작을 이어서 관리한 공개 후속 프로젝트이며, 5.8 이후 캐릭터, 성유물, 무기와 반응 계산 코드가 추가되어 있다.

## 실제 등록 수

파일 수만 세는 데 그치지 않고, `src/js/db/Char.js`, `src/js/db/Artifacts/Sets.js`, 무기 종류별 등록 파일의 객체 키를 함께 확인했다.

| 데이터 | 원작 기준 | 현재 기반 | 차이 |
| --- | ---: | ---: | ---: |
| 캐릭터 계산 정의 | 107 | **129** | +22 |
| 성유물 세트 | 55 | **63** | +8 |
| 무기 | 202 | **248** | +46 |

캐릭터 수에는 여행자의 원소별 계산 정의가 각각 포함된다. 따라서 129를 서로 다른 인물 129명으로 해석하면 안 된다. 현재 무기는 한손검 58개, 활 49개, 양손검 44개, 법구 55개, 장병기 42개로 등록되어 있다. 이들 등록 수는 해당 정의 파일 수와 일치한다.

현재 확인 범위의 캐릭터·무기·성유물 세트 정의에는 명시적인 `beta` 필드가 없다. 공통 `DbObject`의 기본값은 `false`이므로 기본 목록에서 베타 필터로 제외되는 항목은 확인되지 않았다. 이는 **코드에서의 표시 상태**이며, 모든 항목의 공식 출시 상태나 계산 정확도를 별도로 검증했다는 뜻은 아니다.

## 원작 5.8 이후 추가된 범위

원작과 현재 등록 목록을 비교하면 다음 22개 캐릭터 정의가 추가되어 있다.

| 구분 | 추가된 계산 정의 |
| --- | --- |
| 캐릭터 21개 | Aino, Alyosha, Columbina, Durin, Flins, Illuga, Jahoda, Lauma, Linnea, Lohen, Mitya, Nefer, Nicole, Odette, Prune, Sandrone, Valeriy, Varka, Vesna, Vodyanitsa, Zibai |
| 여행자 원소 1개 | TravelerCryo |

추가된 성유물 세트 8개는 다음과 같다. 명칭은 코드의 식별자를 그대로 사용한다.

- `NightOfTheSkysUnveiling`
- `SilkenMoonsSerenade`
- `AubadeOfMorningstarAndMoon`
- `ADayCarvedFromRisingWinds`
- `CelestialGift`
- `DisenchantmentInDeepShadow`
- `ScarletProof`
- `HeartOfTheFurnace`

무기 등록 수는 46개 늘었다. 이 차이에는 후속 버전 무기 외에 기존 1성 무기 지원도 포함되므로, 46개 전부를 5.8 이후 출시된 신규 무기라고 표현하지 않는다.

후속 프로젝트의 변경 이력은 달 반응 지원, Stellar-Conduct, Stellar Swirl, Stellar Glimmer, 관련 파티 조건과 성유물·무기 효과, 여행자 변경 사항을 기록한다. 한국어 이름·설명은 이후 같은 게임 TextMap ID로 연결한 별도 언어 팩을 추가했다. 이 문서의 목록 비교는 해당 구현의 존재를 확인한 것이며, 게임 내 수식 전부를 독립 검증한 기록은 아니다. 한국어 출처와 검증 범위는 [언어 팩 안내](KOREAN_TRANSLATION.md)를 참고한다.

## 외부 데이터 목록과의 대조

대조 자료는 [`theBowja/genshin-db`](https://github.com/theBowja/genshin-db)의 커밋 [`8e5badd60b5d894284ccc927a56c9683529d2592`](https://github.com/theBowja/genshin-db/tree/8e5badd60b5d894284ccc927a56c9683529d2592)이다. 이 저장소의 README는 게임 7.2 반영을 명시하고, 같은 커밋의 릴리스는 라이브러리 `v5.2.16`, 제목은 `Genshin 7.2 update (actual)`이다.

이는 커뮤니티 데이터 프로젝트와의 비교다. 공식 게임 서버의 완전한 정답 데이터라는 의미는 없다. 또한 캐릭터명·기본 수치·특성 문구가 있는 JSON 데이터만으로 조건부 효과와 피해 계산 구현을 자동으로 대체할 수는 없다.

### 캐릭터

외부 데이터의 영어 캐릭터 JSON은 126개였다. 기존 내부 이름 차이(예: `Bennet`/`Bennett`, `Kazuha`/`KaedeharaKazuha`)를 정규화하면, 여행자와 아래 별도 항목을 제외한 일반 캐릭터 목록이 현재 계산기의 목록과 대응한다.

- 외부 데이터의 `aether`, `lumine`은 현재 계산기의 7개 원소별 여행자 정의와 표현 방식이 다르다.
- 외부 데이터의 `manekin`, `manekina`는 현재 캐릭터 등록 목록에 없다.

이 대조는 목록의 누락 확인이다. 캐릭터가 등록되어 있다는 사실만으로 모든 특성·별자리·파티 조합의 수식이 정확하다고 결론 내리지 않는다.

### 성유물

외부 데이터의 성유물 63세트와 현재 계산기의 63세트는 이름 차이를 정규화한 뒤 모두 대응했다. 예를 들어 `ScrollOfTheEmberedCitysHero`와 `ScrollOfTheHeroOfCinderCity`는 내부 명칭 차이를 처리해서 비교했다.

세트 목록의 일치와 2세트·4세트 효과 계산의 검증은 별개다. 조건 발동 여부, 파티 적용 대상, 중첩 제한, 반응별 적용 범위는 해당 구현과 테스트를 함께 확인해야 한다.

### 무기

외부 데이터에는 256개의 무기 JSON이 있고 현재 계산기에는 248개가 등록되어 있다. 내부 명칭 차이를 정규화한 뒤 남은 8개는 다음과 같다.

| 현재 목록에 없는 항목 | 외부 데이터 ID | 희귀도 |
| --- | --- | ---: |
| Silver Sword | 11201 | 2 |
| Old Merc's Pal | 12201 | 2 |
| Iron Point | 13201 | 2 |
| Pocket Grimoire | 14201 | 2 |
| Seasoned Hunter's Bow | 15201 | 2 |
| Prized Isshin Blade 변형 | 11419 | 4 |
| Prized Isshin Blade 변형 | 11420 | 4 |
| Prized Isshin Blade 변형 | 11421 | 4 |

따라서 이 문서는 모든 무기 데이터가 빠짐없이 포함됐다고 주장하지 않는다. 위 8개를 제외한 목록 대응 역시 수치·정련 효과 전부의 일치 검증과는 다르다.

## 계산 구현과 검증 수준

확인한 후속 캐릭터는 이름과 아이콘만 등록된 항목이 아니다. 다음과 같은 계산 정의가 존재한다.

| 확인한 소스 | 구현에서 확인한 내용 |
| --- | --- |
| `src/js/db/Char/Lauma.js` | 스킬 피해, 달개화 계열 피해, Moonsign 조건, 패시브·별자리·파티 조건 |
| `src/js/db/Char/Columbina.js` | 일반 피해와 달개화·달감전·달결정 계열, 캐릭터 전용 조건, 별자리·파티 효과 |
| `src/js/db/Char/Mitya.js` | 7.2 캐릭터 정의와 전용 상태·피해·파티 효과 |
| `src/js/db/Char/Valeriy.js` | 일반 공격·스킬·궁극기·보호막, 패시브·별자리·파티 조건 |

후속 저장소에는 다음 회귀 테스트도 포함되어 있다.

- `test/mitya.test.js`, `test/valeriy.test.js`: 신규 캐릭터 등록, 주요 피해·조건·파티 효과.
- `test/update72Weapons.test.js`: 7.2 무기 등록, 기본 수치, 정련·조건 효과.
- `test/lunarContributionDamage.test.js`, `test/stellarConductDamage.test.js`, `test/stellarSwirlDamage.test.js`: 해당 반응의 계산 규칙.
- `test/celestialGiftStacking.test.js`, `test/celestialGiftSuggestParity.test.js`: 세트 효과와 성유물 추천에서의 적용.
- `test/goodImportLocks.test.js`, `test/artifactStorageMigration.test.js`: 성유물 가져오기·잠금·기존 저장 데이터 변환.

**이 문서의 데이터 조사는 테스트 파일의 존재와 검증 대상을 확인했다. 이를 테스트 실행 성공 기록으로 간주하면 안 된다.** 실제 실행 결과와 브라우저 검증은 해당 배포의 검사 결과를 확인해야 한다. 테스트가 통과하더라도 테스트가 다루지 않는 모든 조합과 게임 내 실측까지 검증된 것은 아니다.

## 성유물 파일 호환 범위

계산기의 GOOD 가져오기 경로는 성유물 배열을 처리한다. 같은 JSON에 캐릭터·무기 목록이 들어 있다는 이유만으로 그 전체 계정 데이터까지 모두 가져온다고 해석하지 않는다.

후속 `Artifact` 모델에는 다음 정보의 변환·보존 코드가 있다.

- 성유물 세트·부위·희귀도·레벨·주옵션·부옵션.
- 비활성 부옵션 `unactivatedSubstats`.
- 부옵션 시작값 `initialValue`, 총 강화 횟수 `totalRolls`.
- 제작 여부 `elixirCrafted`와 제작 부옵션 정보.
- 게임 잠금 상태와 계산기에서 추천을 제외하는 잠금 상태를 구분하는 가져오기 처리.

현재 외부 GOOD 스키마는 버전 1·2·3과 여러 선택적 필드를 정의한다. 미래 확장 필드까지 모두 보존된다고 가정해서는 안 된다. 특히 다른 도구로 왕복 내보내기를 검증할 때는 성유물 수와 수치뿐 아니라 메타데이터·잠금·비활성 부옵션의 보존도 확인해야 한다.

## 업데이트 시 유지할 기준

1. 계산기 기반 커밋, 애플리케이션 버전, 게임 데이터 범위를 각각 기록한다.
2. 새 캐릭터·무기·성유물의 목록 추가와 계산 효과 구현을 구분한다.
3. 기존 성유물 및 빌드 저장 형식의 호환성을 유지한다.
4. 변경된 수식과 조건에는 그 동작을 검증하는 근거를 함께 남긴다.
5. 데이터 출처가 업데이트됐다는 이유만으로 계산기가 자동으로 최신 게임 전체를 지원한다고 표시하지 않는다.

현재 확인 결과를 가장 정확하게 표현하면 **“원작의 공개 후속 코드에 포함된 7.2 항목과 계산 정의를 사용하는 계산기”**이다. **“7.2의 모든 콘텐츠와 모든 계산 결과를 독립 검증한 계산기”**라고 표현할 근거는 아직 없다.
