# 🛒 데일리 꿀템 모음

유튜브 「데일리 꿀템」(`@daily_ggultem_note`)에서 소개한 상품을 **호수별로 모아 보는 페이지**입니다.
GitHub Pages로 배포됩니다: <https://peter005374-jpg.github.io/daily-ggultem/>

## 구성

```
index.html          페이지 마크업 (헤더·검색창·칩·전자책 섹션·결과·푸터)
data.js             상품 데이터 (새 호수는 여기에 추가)
assets/style.css   스타일 (화이트 베이스 + 다크/오렌지 악센트 카드 UI)
assets/app.js       렌더링·검색·호수 필터 (의존성 없음)
assets/ggultem-N.jpg  호수별 대표 이미지 (640×640 JPEG, 메타데이터 제거)
.nojekyll           GitHub Pages Jekyll 처리 비활성화
```

## 새 호수 추가 방법

1. `assets/` 에 대표 이미지를 `ggultem-{번호}.jpg` (640×640, 메타데이터 없음)로 넣습니다.
   - 이미지 준비 스크립트: `scripts/prep_ggultem_web.py` (워크스페이스 루트 기준)
2. `data.js` 의 `products` 배열 **맨 위**에 항목을 추가합니다.

   ```js
   {
     no: 6,
     name: "상품명",
     price: "9,900원",
     priceNote: "정가 12,000원",          // 없으면 ""
     link: "https://link.coupang.com/a/...",  // 유튜브용(dailyzipshorts) 쿠파스 링크
     shortsUrl: "https://youtube.com/shorts/...",
     image: "assets/ggultem-6.jpg",
     imageAlt: "상품 설명 이미지",
     date: "2026-12-19",
     keywords: ["검색", "키워드"],
   }
   ```

   페이지는 번호 내림차순으로 자동 정렬하므로 최신 호가 항상 맨 위에 오고, 가장 큰 번호에 `NEW` 뱃지가 붙습니다.
3. 커밋·푸시하면 1~2분 안에 GitHub Pages에 반영됩니다.

## 직접 만든 전자책·서식 (크몽)

검색창·호수 칩 아래 `.ebooks` 섹션에 크몽에서 판매 중인 전자책·서식 4종 바로가기 카드(2×2, 넓은 화면에서는 4열)가 고정으로 들어 있습니다.
쿠팡 파트너스 상품 목록(`data.js`·`assets/app.js`)과는 별도라 상품 검색·필터에 영향을 주지 않습니다.

- `2027 달력 플래너 PDF` (국문+영문 세트) — 9,000원 — <https://kmong.com/gig/917995>
- `1인 가구 식비 20만 원 방어 + 3줄 가계부 서식` — 10,000원 — <https://kmong.com/gig/917012>
- `1인 가구 자동 가계부` (엑셀) — 9,000원 — <https://kmong.com/gig/922564>
- `N잡 수익 트래커` (엑셀) — 9,000원 — <https://kmong.com/gig/922602>

제목·가격을 바꾸려면 `index.html`의 `.ebooks-grid` 안 해당 `<a class="ebook-card">`를 직접 고칩니다. 링크는 모두 새 탭(`target="_blank" rel="noopener noreferrer"`)으로 열립니다.

## 검색 동작

- `5`, `5호` → 해당 호수만 표시
- `벽`, `워터탭`, `스노우볼` 등 → 상품명·키워드 부분 일치 (여러 단어는 모두 포함)
- 상단 호수 칩(전체 / 5호 / 4호 …)으로도 바로 필터
- `https://peter005374-jpg.github.io/daily-ggultem/#5호` 처럼 해시로 바로 열기 가능

## 고지

이 페이지의 구매 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.
