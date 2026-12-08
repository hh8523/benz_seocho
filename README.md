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
assets/hero-gle-2026.mp4 홈 히어로 배경 영상 (The new Mercedes-Benz GLE 공식 필름 · 11.4초 · 무음 · 1920×1080)
assets/hero-gle-2026-720.mp4 같은 영상의 모바일용 720p (1280×720 · 1.3MB)
assets/hero-gle-2026-poster.jpg 홈 히어로 영상 포스터 (영상 첫 장면)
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

홈 첫 화면 배경 영상은 메르세데스-벤츠가 **신형 GLE(GLE 500e, V167 PAD PHEV)**를 소개할 때 쓰는 공식 필름을
11초 무음 루프로 잘라 쓴 것입니다. 2026-12-08 현재 mercedes-benz.co.kr 홈페이지 첫 화면(`The new Mercedes-Benz GLE`)에
걸려 있는 모델과 같은 차(신형 GLE PHEV, Ireland Mid Green)입니다.

- 원본: Mercedes-Benz Media(메르세데스-벤츠 AG 보도자료 영상) `Press Test Drive GLE/GLS Colorado 2026 – GLE 500e Ireland Mid Green Metallic`
  · `media.mercedes-benz.com/en/article/60f5fd05-6dd1-49e2-b6db-c5d2240cae18` · 원본 3840×2160 (2.46GB)
- 가공: 4K 원본에서 16초 구간을 1920×1080으로 내려받아, 앞뒤 0.6초를 크로스페이드해 끊김 없이 반복되도록 11.4초로 잘랐습니다.
  H.264 High/yuv420p·faststart·무음, CRF 26(최대 2.6Mbps) → `assets/hero-gle-2026.mp4` 3.4MB.
  모바일(폭 700px 이하)은 `assets/hero-gle-2026-720.mp4`(1280×720, 1.3MB)를 먼저 받습니다.
- `index.html`의 `<video id="heroVideo">`가 `muted loop playsinline autoplay preload="auto"`로 재생하고, 재생이 시작되면
  S-Class 이미지 대신 영상이 62% 투명도로 크로스페이드됩니다. 포스터는 `assets/hero-gle-2026-poster.jpg`(영상 첫 장면).
- 자동재생이 막히면(iOS 저전력 모드·카톡 인앱 브라우저·데이터 절약) 히어로 오른쪽 위에 `영상 재생` 버튼이 뜹니다.
  누르면 바로 재생되고, 첫 터치·스크롤에서도 자동으로 한 번 더 재생을 시도합니다.
  아이폰 '동작 줄이기'(prefers-reduced-motion)가 켜져 있으면 자동재생하지 않고 포스터와 `영상 재생` 버튼만 보여 줍니다.
- 다른 영상으로 바꾸려면 `assets/`에 mp4를 넣고 `<source src="...">`와 `poster`만 교체하면 됩니다.
