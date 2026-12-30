LifeMoment 기존 Supabase 방문 통계 확장 v261
====================================================

이 업데이트는 앞서 제공한 Google Analytics 메뉴 분석 v260을 대체합니다.
CSV 파일이나 별도 Google Analytics 대시보드는 필요하지 않습니다.
기존 homepage_visits 데이터와 갤러리 관리 기능은 건드리지 않습니다.

1. 먼저 Supabase 설정 (한 번만)
   https://supabase.com/dashboard 에 로그인하여 기존 LifeMoment 프로젝트를 선택합니다.
   SQL Editor → New query → supabase-menu-visits.sql 파일의 전체 내용을 복사 → Run.
   SQL에 기존 gallery-admin.html의 관리자 이메일을 사용하여 해당 Auth 사용자 UUID와 일치하는
   관리자만 읽을 수 있도록 설정했습니다. 현재 로그인 계정과 일치하는지 확인하세요.
   이메일이 바뀌었다면 SQL에서 해당 이메일을 수정한 후 실행하세요.
   SQL은 새 lifemoment_menu_visits 테이블과 전용 집계 함수를 만듭니다.
   홈페이지 방문 기록, 갤러리, 게시물 테이블/정책은 변경하지 않습니다.
   Supabase SQL Editor에 실행할 파일이며, 공개 저장소에 업로드할 필요가 없습니다.

2. 홈페이지 및 관리자 파일 교체
   ZIP의 website-files 안의 파일들만 기존 life-word-site 저장소의 동일한 경로에 복사합니다.
   기존 v259 및 v260 어느 버전에서도 교체할 수 있습니다.
   index.html, ko/index.html, topics.html, gallery.html, ai-playground.html, missions.html,
   living-word.html, devotion.html, prayer.html, comfort.html, gallery-admin.html,
   service-worker.js, assets/js/menu-analytics.js, assets/js/travel-admin.js.
   다른 파일은 삭제하거나 바꾸지 않습니다.
   Commit Summary: Add Supabase menu visit stats to Gallery Administration
   Commit to main → Push origin → 배포 후 Ctrl+F5.

3. 확인
   public 홈페이지에서 영어와 한글 메뉴를 몇 개 클릭합니다.
   기존 PC의 gallery-admin.html 파일을 다시 열고 기존 관리자 계정으로 로그인합니다.
   Homepage Visits 아래 Menu Visits → Refresh를 클릭합니다.
   기간: 오늘/최근 7일/최근 30일/이번 달/올해/전체 기록.
   EN, KR, 합계, 브라우저 세션 수 및 막대그래프가 표시됩니다.
   기존 Homepage Visits 통계는 그대로 남습니다.

4. 집계 기준
   활성화 후부터 새 기록이 쌓이므로 과거 방문 수는 소급 계산하지 않습니다.
   메뉴 이용 횟수는 동일한 브라우저의 반복 이용도 집계됩니다.
   브라우저 세션 수는 탭 세션 UUID를 기준으로 세며, 실제 사람 수와 같지 않습니다.
   여러 메뉴의 세션 수를 더해 전체 방문자 수로 간주하지 않습니다.
   영혼의 안식처 자체와 개인 일기에는 분석 코드를 추가하지 않고, 진입 링크 클릭만 집계합니다.
   매일 묵상은 사용자가 버튼/공지 제목을 눌러 연 경우만 집계 (자동 팝업 제외).
   서버 시간, 허용된 메뉴 이름, 언어, 무작위 탭 세션 식별자만 새 테이블에 저장합니다.
   개인 기도문, 일기, 검색어, 연락처는 보내지 않습니다. 익명 삽입은 허용되지만 읽기/수정/삭제는 제한합니다.
   공개 익명 집계 특성상 봇·허위 방문을 완벽히 막지는 못합니다.

5. 검증
   공개 사이트의 v259 원본에서 메뉴 스크립트만 삽입했고, 기존 관리자 통계와 로그인 및 갤러리 코드는 유지했습니다.
   모의 환경에서 메뉴별 기록, 중복 상태 방지, 언어 전환, 일기 제외, 관리자 집계/그래프와 로그아웃 처리를 확인했습니다.
   실제 Supabase DB에 접속할 권한이 없어 SQL을 실행하지 않았습니다.
   SQL 실행과 배포 후 실제 로그인·집계를 검증해야 합니다.
