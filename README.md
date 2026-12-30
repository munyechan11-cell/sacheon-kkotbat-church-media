# 사천꽃밭교회 홈페이지 — 교회 풍경

이 저장소의 영상은 홈페이지(sacheon-kkotbat-church.vercel.app)의 「교회 풍경」 칸에 그대로 나옵니다.
**공개 저장소라 누구나 볼 수 있고 내려받을 수 있습니다.** 얼굴이 또렷한 분이 나오면 먼저 여쭙고 올려 주십시오.

## 새 영상·사진 올리는 법
1. `scenes` 폴더에 영상(mp4, 25MB 이하)과 대표 사진(jpg)을, 또는 사진(jpg·png·webp)만 올립니다. 파일 이름은 영어·숫자·`-`만 씁니다. 예: `2027-01-fasting.mp4`
2. `scenes.json`의 `items` **맨 앞**에 한 줄을 더합니다. 홈페이지에는 목록 순서 그대로, 맨 앞에 적은 것이 가장 먼저 보입니다.
   ```json
   { "file": "scenes/2027-01-fasting.mp4", "poster": "scenes/2027-01-fasting.jpg", "title": "신년 금식 기도회", "date": "2027-01-01" },
   ```
3. 몇 분 안에 홈페이지에 나타납니다. 목록 앞쪽부터 최대 12개까지 보입니다.

사진만 올릴 때는 `poster` 없이 `"file": "scenes/사진이름.jpg"`로 적습니다. 사진에서 보일 부분을 옮기려면 `"pos": "50% 15%"`(가로 세로 위치)를 더합니다.

## 주보
`bulletin` 폴더에 주일마다 주보 그림(1면·2면)을 `2026-12-13-1.png`, `2026-12-13-2.png`처럼 날짜 이름으로 올립니다. 홈페이지 「주일 설교·결단 찬송」 칸의 그 주일에 「주보 1면 · 2면」 링크가 붙습니다. 주보 그림은 가리지 않고 그대로 올립니다(헌금자 명단 포함, 교회 결정).

주보처럼 잘리면 안 되는 그림은 `"fit": "contain"`을 더하면 전체가 다 보입니다.

## 성경 관주 앱 (아이폰용)
`gwanju` 폴더는 홈페이지와 별개인 「성경 관주 찾기」 웹앱입니다. 주소: https://munyechan11-cell.github.io/sacheon-kkotbat-church-media/gwanju/
공개 저장소이므로 본문은 저작재산권 보호기간이 끝난 개역한글만 들어 있습니다. **개역개정 본문 파일은 여기에 올리지 마십시오.** 관주 자료: OpenBible.info(CC BY).

## 말씀 샤우팅 앱 (아이폰·안드로이드 공용 웹앱)
`shouting` 폴더는 365 말씀을 외우고 녹음해 카톡방으로 보내는 웹앱입니다. 주소: https://munyechan11-cell.github.io/sacheon-kkotbat-church-media/shouting/
한 번 연 뒤에는 인터넷 없이 열리고, 녹음은 쓰는 사람의 기기 안에만 저장됩니다. 본문은 개역한글만 들어 있습니다. **개역개정 본문 파일은 여기에 올리지 마십시오.** 구절을 바꾸려면 `verses.js`에서 그 줄을 고치고, `sw.js` 둘째 줄의 판 이름(`shout-…`)도 다른 글자로 바꿔야 이미 설치한 기기에 반영됩니다.

## 90일 성경통독 앱 (아이폰·안드로이드 공용 웹앱)
`tongdok` 폴더는 바이블 GPS 90일 통독표에 맞춰 날마다 유튜브 영상과 새번역 본문을 여는 웹앱입니다. 주소: https://munyechan11-cell.github.io/sacheon-kkotbat-church-media/tongdok/
새번역 본문은 들어 있지 않고 유버전(bible.com)으로 연결합니다. 인터넷이 없을 때 읽는 본문은 개역한글입니다. **새번역·개역개정 본문 파일은 여기에 올리지 마십시오.** 읽은 기록은 쓰는 사람의 기기 안에만 저장됩니다.
같은 날 함께 시작하려면 주소 끝에 `#start-20270125`처럼 날짜를 붙여 보냅니다. `index.html`을 고치면 `sw.js` 첫 줄의 판 이름(`tongdok-…`)도 다른 글자로 바꿔야 이미 설치한 기기에 반영됩니다.

## 말씀 샤우팅 안드로이드 설치 파일
`shouting-android` 폴더는 안드로이드 앱(apk)을 받는 페이지입니다. 주소: https://munyechan11-cell.github.io/sacheon-kkotbat-church-media/shouting-android/
QR로 나눈 주소이니 `shouting`, `shouting-android` 폴더를 옮기거나 이름을 바꾸지 마십시오. 새 판은 같은 파일 이름(`malsseum-shouting.apk`)으로 바꿔 올립니다. **서명 열쇠(jks)와 개발자보관용 묶음은 여기에 올리지 마십시오.**

## 성경 묵상 공부 앱 (아이폰·안드로이드 공용 웹앱)
`mukso` 폴더는 하루 한 편씩 성경을 공부하는 웹앱입니다. 주소: https://munyechan11-cell.github.io/sacheon-kkotbat-church-media/mukso/
설교 원고는 누구나 볼 수 있습니다. 주소만으로 열면 개역한글(`open.zip`)이 나오고, 열쇠가 든 QR로 열면 개역개정(`data.bin`, 잠긴 파일)이 나옵니다. **QR의 열쇠, QR 그림, 잠그지 않은 개역개정 자료 파일은 여기에 올리지 마십시오.** 기록은 쓰는 사람의 기기 안에만 저장됩니다. 폴더를 옮기거나 이름을 바꾸지 마십시오. 파일을 고치면 `sw.js` 첫 줄의 판 이름(`mukso-…`)도 바꿔야 설치한 기기에 반영됩니다.

## 생명의 삶 앱 세 가지 (아이폰, 안드로이드, 윈도우, 맥 공용 웹앱)
`life` 폴더에는 `adult`(생명의 삶 점검), `teen`(청소년), `kids`(어린이) 웹앱이 있습니다. 주소: https://munyechan11-cell.github.io/sacheon-kkotbat-church-media/life/adult/ (끝의 `adult`를 `teen`, `kids`로). 세 앱을 한곳에서 여는 주소: https://munyechan11-cell.github.io/sacheon-kkotbat-church-media/life/
글(`data.bin`)과 음성(`aud`)은 모두 잠긴 파일이라 열쇠가 든 QR로만 열립니다. **QR의 열쇠, QR 그림, 잠그지 않은 파일은 여기에 올리지 마십시오.** 기록은 쓰는 사람의 기기 안에만 저장됩니다. 폴더를 옮기거나 이름을 바꾸지 마십시오.

## 성경 각 권 공부 앱 (아이폰·안드로이드 공용 웹앱)
`bible66` 폴더는 성경 66권을 한 주에 한 권씩 공부하는 웹앱입니다. 주소: https://munyechan11-cell.github.io/sacheon-kkotbat-church-media/bible66/
영상은 바이블프로젝트 한국어 유튜브로 연결만 하고, 공부 내용(`books.json`)은 교회에서 쓰려고 새로 쓴 글입니다. 본문(`t` 폴더)은 개역한글입니다. **개역개정 본문 파일은 여기에 올리지 마십시오.** 기록은 쓰는 사람의 기기 안에만 저장됩니다.
한 책을 바로 열려면 주소 끝에 `#b1`(창세기)부터 `#b66`(요한계시록)까지 붙입니다. PPT와 공부지의 QR이 이 주소이니 폴더를 옮기거나 이름을 바꾸지 마십시오. 파일을 고치면 `sw.js`의 판 이름(`bible66-…`)도 바꿔야 설치한 기기에 반영됩니다.

- `bible/`: 「성경 각 권 공부」를 카카오톡으로 보낼 때 쓰는 짧은 주소. 카카오톡 안에서 누르면 크롬이나 사파리로 넘겨 `bible66/`을 연다. `bible/#b1`처럼 책 번호를 붙일 수 있다.
