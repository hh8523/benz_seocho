# 메르세데스-벤츠 서초전시장 · 이종찬 부장

한성자동차 서초전시장 영업4팀 이종찬 부장이 고객에게 링크로 보내는 안내용 정적 웹페이지입니다.
빌드 과정이 없고, `index.html`을 열면 바로 동작합니다.

## 구성

```
index.html            홈 + 8개 화면(해시 라우팅: #home #lineup #quote #tradein #testdrive #note #service #news #showroom)
assets/style.css      스타일
assets/app.js         동작 (화면 전환 라우터·상담노트·시승 신청서·문자 링크·서비스센터 필터 등)
assets/data.js        라인업·트림 가격·서비스센터 데이터
assets/*.webp         메르세데스-벤츠 코리아 공식 모델 페이지 차량 이미지
assets/business-card.jpg  명함 이미지
assets/hero-140years-poster.jpg 홈 히어로 포스터 (「140 YEARS, 140 PLACES in Seoul」 영상 장면 · 1980×774)
```

## 자주 바꾸는 곳

`assets/app.js` 맨 위 `CONFIG`만 고치면 됩니다.

| 항목 | 설명 |
| --- | --- |
| `kakaoOpenChatUrl` | 카카오톡 오픈채팅 주소. 비워두면 카톡 버튼이 "문자로 보내기"로 안내합니다. |
| `phone`, `phoneDash`, `phoneE164` | 담당자 연락처 (문자·전화 링크) |
| `naverBooking` | 네이버 예약 주소 |
| `staffPin` | 하단 직원 전용 화면(업무 허브·상담노트 관리) 비밀번호 |

모델·가격은 `assets/data.js`의 `models`, `appendix`에 들어 있습니다.
가격은 메르세데스-벤츠 코리아 공식 가격표(2026.11.04) 기준이며, 새 가격표가 나오면 이 파일만 갱신하면 됩니다.

## 동작 방식 (접수)

서버가 없는 정적 페이지라 접수는 고객의 문자·카톡 앱에서 완료됩니다.

- **문자로 상담 신청** → `sms:01039935585` 로 요약이 입력된 문자 앱이 열립니다.
- **내용 복사** → 요약을 클립보드에 복사해 카톡·문자에 붙여넣습니다.
- **카톡으로 보내기** → 요약 복사 후 `kakaoOpenChatUrl`을 엽니다. (링크가 없으면 안내 문구 표시)
- 작성한 내용은 브라우저 `localStorage`에 임시 저장되어 창을 닫아도 이어집니다.
- 하단 **직원 전용** 화면은 이 브라우저에서 만든 상담노트만 보여줍니다(외부 전송 기록은 문자·카톡 앱에 남습니다).

## 배포

GitHub Pages에 그대로 올리면 됩니다.

```bash
git add . && git commit -m "..." && git push
# Settings → Pages → Branch: main / (root)
```

## 출처

- 모델·트림·가격: 메르세데스-벤츠 코리아 공식 가격표 PDF (2026.11.04) · https://www.mercedes-benz.co.kr/passengercars/models/price-list.html
- 모델 링크·이미지: 메르세데스-벤츠 코리아 공식 모델 페이지
- 서비스센터: 한성자동차 공식 서비스센터 네트워크 · https://www.hansung.co.kr/passengercars/about-us/servicecenternetwork.html
- 전시장 정보: 한성자동차 서초전시장 · https://www.hansung.co.kr/passengercars/about-us/seoul-showroom/Seocho.html

## 이달의 HOT CAR (홈 슬라이더)

홈(`#home`) 히어로 바로 아래에 `이달의 HOT CAR` 섹션이 있습니다. 3개 차량 카드가 **7초마다 자동으로** 옆으로 넘어갑니다.

- 표시 내용: E200 EX(18% · 최종 63,550,000원) · E300 4Matic EX(14% · 최종 81,528,000원) · S-Class(재구매 6% + Trade-in 3% + 법인 2% = 최대 11%, S450 EX 기준 할인 최대 19,294,000원)
- 바꾸는 곳
  - 카드의 문구·금액·사진: `index.html`의 `<section class="hotcar">` 안 `article.hc-slide`
  - 상담노트로 넘길 차종·메모: `assets/app.js`의 `HOTCAR` 객체
  - 자동 전환 시간: `assets/app.js`의 `HC_MS` (기본 7000ms)와 `assets/style.css`의 `@keyframes hcbar`
- 동작: 좌/우 화살표, 하단 도트, 모바일 좌우 스와이프, 키보드 방향키로 이동. 마우스를 올리거나 조작하는 동안은 멈추고, `#home`을 벗어나면 멈췄다가 돌아오면 다시 시작합니다. `prefers-reduced-motion`에서는 자동 전환하지 않습니다.
- `이 조건으로 상담하기`를 누르면 해당 차종·12월 조건이 **고객 상담노트(`#note`)** 에 담기고 상담노트 화면으로 이동합니다. (다른 차량으로 다시 누르면 메모의 HOT CAR 조건만 교체)
- 사진은 `assets/e.webp`(E-Class 전면) · `assets/s.webp`(S-Class 전면) 메르세데스-벤츠 코리아 공식 모델 페이지 이미지를 사용했습니다. 공식 페이지에는 E-Class 외관이 전면 한 각도뿐이라, E300 카드는 같은 사진을 앞부분 클로즈업(`.hc-img-close`)으로 보여 줍니다.
- `assets/data.js`의 공식 가격표 데이터는 건드리지 않았습니다(프로모션 숫자는 이 섹션에서만 표기).

## 홈 히어로 영상

홈 첫 화면 배경 영상은 메르세데스-벤츠 코리아 공식 유튜브 채널의 **「140 YEARS, 140 PLACES in Seoul」**(1분 · 1080p)입니다.
특허 출원 140주년 캠페인 차량(더 뉴 S클래스, S-GD 140)이 광화문·서울 곳곳을 달리는 브랜드 필름입니다.

- 영상: `https://youtu.be/lItXU2tpGmU` (Mercedes-Benz Korea 공식 · 2026-05-18 공개)
- 재생 방식: **YouTube IFrame Player API** (`https://www.youtube-nocookie.com/embed/lItXU2tpGmU`)를 히어로 배경에 깔고
  `autoplay=1 · mute=1 · loop=1 · controls=0 · rel=0 · modestbranding=1 · playsinline=1 · vq=hd1080`로 재생합니다.
  16:9 프레임을 히어로보다 크게 키워 위아래를 잘라 내므로, 플레이어의 제목·구독 버튼·하단 UI는 화면에 보이지 않습니다.
- 포스터: `assets/hero-140years-poster.jpg` — 영상 공식 썸네일에서 상단 자막을 잘라 낸 장면(광화문 야경과 캠페인 차량).
  재생이 시작되면(`onStateChange === 1`) 포스터가 사라지고 영상이 크로스페이드로 나타납니다.
- 자동재생이 막히면(iOS 저전력 모드·카톡 인앱 브라우저·데이터 절약) 포스터 정지 화면이 그대로 남고 히어로 오른쪽 위에
  `영상 재생` 버튼이 뜹니다. 누르면 유튜브 플레이어를 재생하고, 첫 터치·스크롤에서도 한 번 더 재생을 시도합니다.
  아이폰 '동작 줄이기'(prefers-reduced-motion)·데이터 절약 모드에서는 유튜브 플레이어를 아예 불러오지 않고 포스터만 보여 줍니다.
- 유튜브 임베드가 차단되거나 네트워크가 막히면(`onError`) 포스터 정지 화면 + 재생 버튼 상태로 남습니다.
- 영상을 바꾸려면 `assets/app.js`의 `HERO_YT_ID` 값만 바꾸면 됩니다. mp4 파일을 직접 걸고 싶다면
  `<div class="hero-yt">` 대신 `<video muted loop playsinline autoplay>`를 넣고 `syncHeroVideo()`를 그에 맞게 고치면 됩니다.

> 2026-12-08: 유튜브가 서버(클라우드 IP)에서의 원본 내려받기를 막아(yt-dlp·각종 다운로드 서비스 모두 차단) 1080p mp4 파일을
> 확보하지 못해, 계획의 최후 수단인 유튜브 백그라운드 임베드 방식으로 바꿨습니다. mp4 원본을 확보하면 위 방법으로 교체하면 됩니다.
