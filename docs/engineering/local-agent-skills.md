# Local Agent Skills

## Scope and Git Policy

외부 Agent Skill 설치본은 개발자가 로컬에서 사용하는 도구다. 블로그 실행·빌드에 필요한 의존성이 아니므로 vendor source를 Git에 포함하지 않는다.

현재 `.gitignore`에서 다음 root 경로를 제외한다.

- `.agents/skills/`: 외부 스킬과 실행 리소스
- `skills-lock.json`: 로컬 Skills CLI 설치 기록
- `.taste-skill/`: 디자인 스킬의 생성된 미리보기·검사 결과
- `_workspace/`: 윤문 도구의 원문·진단·중간 결과

`.agents/` 전체나 `.codex/`를 무시하지 않는다. 프로젝트가 직접 관리하는 Agent 설정과 장기 문서는 계속 버전 관리한다. 블로그의 실제 UI·콘텐츠 소스 변경은 도구 설치 파일과 구분해 리뷰한다.

ESLint도 `.agents/skills/**`, `.taste-skill/**`, `_workspace/**`를 global ignore로 제외한다. Git 제외만으로 lint 제외가 적용된다고 가정하지 않는다. 프로젝트의 Agent 정의나 앱 소스는 이 제외 규칙에 포함하지 않는다.

이 경로들은 정책 추가 시점에 Git 추적 대상이 아니었다. 기존 추적 파일을 제거하거나 작업 파일을 삭제하는 작업은 수행하지 않았다.

## Installed Tools

| Tool | Source | Local entry point |
| --- | --- | --- |
| Design Taste | `Leonxlnx/taste-skill` | `.agents/skills/design-taste-frontend/SKILL.md` |
| Humanize Korean | `epoko77-ai/im-not-ai` | `.agents/skills/humanize-korean/SKILL.md` |

윤문 도구는 commit `2b38e63cbb48ac23d2909bce6d8206e214f90b20`의 공식 Codex standalone copy 구성으로 설치했다. 스킬 본문과 references 외에 Codex용 entry point·UI metadata 및 upstream installer의 runtime scripts를 포함한다. 저장소 외부의 Codex·Claude 설정은 변경하지 않는다. 설치 원본과 commit은 로컬 `.installation.json`에도 기록한다.

설치를 복원할 때는 [upstream repository](https://github.com/epoko77-ai/im-not-ai)의 해당 commit을 기준으로 Codex copy 구성을 사용한다. 기본 `install.sh`는 전역 설치이므로 프로젝트 전용 설치와 혼동하지 않는다. 로컬 설치 파일은 clone·checkout에 포함되지 않으며 필요한 환경에서 별도로 준비한다.

## Project Rules and Role Boundaries

외부 스킬의 기본값보다 사용자의 명시적 요청, `AGENTS.md`와 승인된 Product·Design·Engineering 범위를 우선한다. 디자인 스킬의 기본 섹션 수나 글쓰기 규칙을 이유로 새 기능을 추가하거나 승인된 구성·한국어 문구를 임의로 바꾸지 않는다.

Main Orchestrator가 스킬의 적용 범위와 파일 소유권을 정한다. 윤문 스킬의 diagnostician·monolith·finalizer는 문구 교정을 위한 내부 보조 역할이다. 프로젝트의 Product Owner·UX Designer·Engineering·QA 역할을 대체하거나 Product 승인·소스 수정 권한을 얻지 않는다. 보조 역할에는 해당 task의 입력·출력만 전달하고, 스킬이 요구하는 병렬 실행도 `.codex/config.toml`과 현재 실행 환경의 동시성 제한을 따른다. 단순 교정의 내부 자체검증을 제품 QA 통과로 보고하지 않는다.

분석·review 요청에서는 소스를 수정하지 않는다. 스킬에 미리보기·원문 저장 지침이 있더라도 이를 저장소 변경 권한으로 해석하지 않는다.

## Runtime and Temporary Outputs

디자인 스킬의 Node 22 이상 요구를 충족하도록 root `.nvmrc`의 Node 22.14.0을 사용한다. `nvm use` 후 `node --version`을 확인하고 실행한다. 기본 Node가 다른 자동 실행 셸에서는 해당 Node 22 실행 파일을 명시적으로 사용하거나 같은 버전의 환경을 선택한다. 전역 기본 버전이나 앱 dependency를 도구 설치 때문에 변경하지 않는다.

원문·계획·진단·미리보기는 이미 지정된 task workspace가 있을 때만 그곳에 저장한다. 없으면 OS 임시 디렉터리에 이번 실행 전용 폴더를 만들고 저장소 밖에서 처리한다. `_workspace/`와 `.taste-skill/`의 Git ignore는 우발적으로 생긴 파일의 커밋을 방지하는 방어책이며, 저장소 안에 새 task workspace를 만들어도 된다는 뜻이 아니다.

윤문 도구는 임시 폴더를 cwd로 삼아 그 아래 `_workspace/`에 실행 결과를 저장한다. 실제 `SKILL_ROOT`와 입력·출력 경로는 절대경로로 지정한다. 디자인 도구도 프로젝트 런타임·localhost 화면을 검사하되, 생성물이 생기는 cwd는 task workspace나 임시 폴더로 지정한다. 도구 실행에 Node·브라우저 등 외부 dependency가 필요하면 사용 전에 해당 실행 환경을 확인한다.

스킬의 원문·중간 결과 보존 규칙은 해당 임시 실행 폴더 안에서 지킨다. 제품에 반영할 파일만 Main Orchestrator가 저장소 소스에 통합하고, 임시 결과를 장기 지식 문서로 취급하지 않는다.

## Use

설치 후 새 turn에서 `$humanize-korean`으로 요청할 수 있다. 스킬이 자동 목록에 아직 보이지 않으면 위 entry point를 직접 읽어 같은 workflow를 수행할 수 있다.

공개 문구만 교정 대상으로 추출하고, 연락처·자격번호·이력서 원문·비공개 자료를 윤문 입력에 넣지 않는다. 사실·날짜·수치·기술 용어와 완료/진행/의도의 구분을 유지한다. 출력은 보존 검사와 검토를 마친 문구만 소스에 반영하며, 진단·요약 주석은 제품 화면에 복사하지 않는다.

검사 결과는 작성자가 AI인지 판정하거나 글의 품질을 보증하는 지표로 사용하지 않는다.
