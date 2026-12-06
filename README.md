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
assets/santa-2026.mp4 홈 히어로 배경 영상 (2026 크리스마스 캠페인 · 30초 · 무음 · 1920×784)
assets/santa-poster.jpg 홈 히어로 영상 포스터 (영상 22초 장면)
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

홈 첫 화면 배경 영상은 네이버에서 '벤츠'를 검색했을 때 나오는 메르세데스-벤츠 **브랜드검색 광고 영상**
(2026 크리스마스 캠페인 '140 YEARS OF INNOVATION', 30초)입니다.

- 원본: 네이버 브랜드검색 광고 영상 `videoId 5387B6461BC9D0D55CE019E3EE1BB08EFD89` (1080p 1920×1080, 30초)
  - 모바일 검색(m.search.naver.com) 쪽 광고는 `videoId C24CD58FF88E3F5F202D15494B027E98D7DB`로 같은 30초 영상입니다(프레임 SSIM 0.99).
  - 네이버 플레이어 주소는 서명(__gda__)이 만료되므로 핫링크하지 않고 파일을 내려받아 저장했습니다.
- 가공: 위아래 레터박스(검은 띠)를 잘라 1920×784로 크롭하고, 무음이라 오디오 트랙을 제거한 뒤 H.264(CRF 23)로 다시 인코딩했습니다.
  결과 파일은 `assets/santa-2026.mp4` (약 9.1MB, faststart). 원본 MP4는 10.0MB였습니다.
- `index.html`의 `<video id="heroVideo">`가 이 로컬 파일을 `muted loop playsinline autoplay`로 재생합니다.
  포스터는 `assets/santa-poster.jpg`(영상 22초 장면: 산타 1호 AMG GT)이고, 재생이 시작되면 S-Class 이미지 대신
  영상이 62% 투명도로 크로스페이드됩니다.
- 영상이 로드되지 않거나 자동재생이 막히면(저전력 모드·모션 최소화 설정 등) 기존 S-Class 이미지가 그대로 보입니다.
- 다른 영상으로 바꾸려면 `assets/`에 mp4를 넣고 그 `<source src="...">` 한 줄(과 `poster`)만 교체하면 됩니다.
- 영상 안에 자막이 들어 있어 화면 아래쪽에 겹쳐 보일 수 있습니다. 히어로 텍스트 가독성은 `.hero-video`의 투명도와
  `.hero-scrim` 그라데이션으로 조절합니다.
