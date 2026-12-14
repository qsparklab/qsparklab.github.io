# Q-SPARK Lab · University of Ulsan

울산대학교 Q-SPARK Lab 홈페이지입니다. 홈페이지, 구성원, 연구, 논문·특허·학회, 사진, 연락처를 관리합니다. 화면은 영어로, 편집 항목은 한국어로 구성했습니다.

## 처음 공개하기

1. 연구실이 소유할 [GitHub 조직](https://github.com/organizations/plan)을 선택합니다. Free 플랜을 사용할 수 있습니다. 조직 이름이 `qsparklab`이라면 사이트 주소는 `https://qsparklab.github.io/`입니다. 예시 이름의 사용 가능 여부는 GitHub에서 확인하세요. 개인 계정이라면 해당 계정 이름을 사용합니다.
2. [저장소 만들기](https://github.com/new)에서 Owner를 확인하고 저장소 이름을 **조직이름.github.io**로 지정합니다. Public을 선택하고 README를 추가한 뒤 기본 브랜치가 `main`인지 확인합니다. 기존 연구실 저장소에 덮어쓰기 전에 담당자와 협의하세요.
3. 웹에서 저장소의 **Settings → Pages → Build and deployment → Source → GitHub Actions**를 선택합니다. 조직이 Pages와 Actions 사용을 허용해야 합니다.
4. [GitHub Desktop](https://desktop.github.com/)에서 로그인한 뒤 **File → Clone repository**로 위 저장소를 복제하고 **Show in Explorer**로 폴더를 엽니다. 압축을 해제한 프로젝트의 **내용물**을 복제한 폴더 바로 안에 복사합니다. `.github/workflows/pages.yml`, `.pages.yml`, `content`, `public`, `build.mjs`가 최상위에 있어야 합니다. 기존 .git 폴더는 유지합니다.
5. **공개 전 점검**을 마친 뒤 GitHub Desktop에서 첫 변경 사항을 선택하고 Summary에 `Publish Q-SPARK Lab`을 적습니다. **Commit to main → Push origin**을 누릅니다. 배포 후 GitHub 저장소의 **Actions → Publish Q-SPARK Lab**에서 초록색 완료 표시와 실제 배포 주소를 확인합니다. 첫 배포에 실패하면 Source 설정과 브랜치를 확인한 뒤 **Re-run all jobs**를 누르세요.
6. 공개 주소에서 6개 메뉴와 지도, 모집 공지, 이메일을 확인한 뒤 학교 교수 소개 페이지의 홈페이지 링크를 새 주소로 변경 요청합니다. 기존 Wix 사이트는 새 사이트 확인이 끝날 때까지 그대로 유지할 수 있습니다.

## 공개 전 점검

- 공개 저장소에는 사진과 이메일, 수정 이력도 공개됩니다. 모든 구성원의 공개 동의와 자료의 외부 게시 권한을 확인하세요. 비공개 자료, 비밀번호, 토큰은 넣지 마세요. 연락처는 연구실 대표 번호와 공개 이메일만 담았습니다.
- 이미지에 포함된 명찰 등 개인 정보도 확인합니다. 미사용 사진은 저장소에서 빼고, 사진 교체 후 기존 이력이 남는 점도 유의하세요.
- 논문과 이력은 연구실이 게시한 자료를 옮겼습니다. 원문 대조 전에는 연도, 권호, 발명자, 학위 예정 연도, 연구 상태와 영어 표현을 확인하세요. 지도는 기존 Wix의 중심 좌표입니다. 현장에서 7호관 입구 위치와 일치하는지 확인하세요.
- 배경 중 추상 그래픽 3종은 새로 그렸습니다. Contact 사진은 실제 캠퍼스와 관계없는 장식용 야경입니다. 필요하면 연구실 보유 사진으로 교체하세요. Wix 채팅 위치의 버튼은 이메일과 전화, 찾아오는 길을 제공합니다.

## 공동 편집 시작하기

1. 저장소 쓰기 권한이 있는 관리자가 [Pages CMS](https://app.pagescms.org/)에 GitHub로 로그인합니다. GitHub App의 저장소 접근 범위는 연구실 홈페이지 저장소로 한정합니다. 조직 소유자의 앱 설치 승인이 필요할 수 있습니다.
2. 저장소를 열고 `main`을 선택합니다. 이미 한국어 양식이 `.pages.yml`에 있습니다. 설정을 새로 자동 생성할 필요가 없습니다.
3. **Collaborators → Invite collaborator**에서 편집할 사람의 이메일을 초대합니다. 본인은 초대된 이메일로 로그인하면 됩니다. 무료 기본 협업에서는 초대한 편집자가 여러 메뉴를 함께 편집할 수 있어요. 졸업 후에는 초대를 해제합니다.
4. 관리자는 학교 계정과 별도로 GitHub 개인 계정을 공유하지 않고, 연구실 책임자를 포함한 두 명 이상이 조직을 관리하도록 하는 것을 권장합니다.

## 글과 사진 수정하기

글과 사진을 게시할 때는 [Pages CMS](https://app.pagescms.org/)를 열고, 게시 전에 연습할 때는 [개인 초안 편집기](https://qsparklab.github.io/admin/)를 엽니다.

- **바로 게시하려면** Pages CMS에서 편집하세요. 항목을 수정하고 Save를 누르면 GitHub가 저장 후 다시 배포합니다. 배포 실패 시 기존 공개본이 유지됩니다. 자동으로 최신 화면이 보이지 않으면 GitHub Actions 기록과 브라우저 새로고침을 확인하세요.
- **먼저 연습하려면** 개인 초안을 이용하세요. 공개된 내용만 화면에 불러옵니다. 수정한 뒤 메뉴별로 초안 저장을 누르세요. PC·모바일 미리보기, 추가, 순서 변경, 검색, 사진 교체를 지원합니다. 개인 초안은 이 브라우저에만 남고 CMS와 자동 동기화되지 않습니다. 원문이 변경될 때 이전 초안이 보이지 않을 수 있으므로 장기 보관용으로는 수정 파일을 내려받으세요.
- **수정 파일 받기**는 저장소 관리자용입니다. 해당 메뉴 전체의 JSON 파일은 `content/`에 넣습니다. 새 사진이 있으면 ZIP으로 내려옵니다. 압축을 풀고 폴더 구조를 유지해 저장소 최상위에 병합합니다. 먼저 Fetch origin과 Pull을 하고, 다른 사람의 편집을 덮어쓰지 않는지 변경 내역을 비교한 뒤 반영하세요.

| 메뉴 | 입력 방법 |
| --- | --- |
| 홈페이지 | 제목, 부제, 소개문, 메인 이미지와 Group News 제목을 바꿉니다. 문단 사이에는 빈 줄을 넣으세요. |
| 연구실 소식 | 제목, 날짜, 내용, 사진, 링크를 등록합니다. 시작할 때는 게시물이 없습니다. |
| 모집 공지 | 표시 여부를 켜고 안내문과 모집 분야를 입력합니다. 홈 첫 방문 때 모집 공지가 팝업으로 열립니다. |
| 교수님·연구원 | 과정별 탭과 실제 학위 표기를 따로 관리합니다. 학력과 관심 분야는 한 줄에 하나씩 입력합니다. 상세 실적은 View All에 표시됩니다. |
| 연구 주제 | 제목과 설명, 대표 그림 한 장과 보조 그림 최대 세 장을 올립니다. |
| 학술지 논문 | 제목, 저자, 저널 정보를 입력합니다. 최신 실적을 맨 위로 두면 번호가 자동으로 붙습니다. 원문 링크에는 DOI 또는 전체 주소를 입력합니다. |
| 특허·학회 발표 | 제목과 출원 정보 또는 학회명, 발표자와 날짜를 입력합니다. |
| 갤러리 | 날짜나 제목, 설명, 사진을 등록합니다. 공개 가능한 JPG, PNG, WebP 사진을 권장합니다. |
| 연락처와 공통 이미지 | 대표 메일, 전화, 지도, 학교 링크와 상단 배경을 바꿉니다. |

## 구글 검색

1. [Google Search Console](https://search.google.com/search-console/)에서 실제 주소의 **URL 접두어** 속성을 추가합니다.
2. **HTML 파일** 확인 방식을 선택합니다. Google에서 받은 확인 파일 이름과 내용을 그대로 두고 저장소의 **public** 폴더 안에 업로드합니다. 변경을 main에 반영하고 배포가 끝난 뒤 실제 주소에서 확인 파일이 열리는지 검사합니다. Google에서 확인을 누릅니다. 인증 파일은 지우지 마세요.
3. **Sitemaps**에 `sitemap.xml`을 제출합니다. **URL 검사**에서 홈 주소를 입력하고 색인 생성을 요청합니다. 사이트맵은 실제 Pages 주소로 자동 생성됩니다. 검색 등록 시기와 순위는 Google이 결정합니다.

## 유지보수

Node.js 22 이상에서 별도 패키지 설치 없이 `node build.mjs`와 `node test.mjs`를 순서대로 실행할 수 있습니다. 미리보기 빌드에는 검색 차단이 들어가고 GitHub Actions가 SITE_URL을 전달하는 공개 빌드에만 사이트맵과 검색 허용이 들어갑니다. `dist`는 출력 전용 폴더로 빌드마다 다시 만들어집니다. 원본은 `public`, `content`와 최상위 모듈에 둡니다. `schema.mjs`와 `.pages.yml`은 같은 필드 구조로 유지합니다.

- [GitHub Pages 배포 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Pages CMS 협업 안내](https://pagescms.org/docs/guides/collaborators/)
- [Google 소유권 확인](https://support.google.com/webmasters/answer/9008080?hl=ko)
- [Tokyo at Night](https://science.nasa.gov/earth/earth-observatory/tokyo-at-night-8683/) · NASA Earth Observatory, Dan Tani, ISS016-E-27586. 화면 비율과 색조를 조정했습니다.
- 연구실 원본 자료는 [Q-SPARK Lab](https://qqqspark.wixsite.com/qspark)에서 가져왔습니다. 본문에는 Avenir가 설치되지 않은 기기를 위해 Nunito Sans를 함께 지정했습니다. 글꼴 라이선스는 `public/fonts`에서 확인할 수 있습니다.
