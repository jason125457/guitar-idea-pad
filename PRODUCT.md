# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
有指板直覺、但不熟樂理的吉他創作者。抱著吉他坐在電腦前寫歌，眼睛離螢幕大約 60～100 公分；偶爾把手機放在譜架上看。

## Product Purpose
「指板靈感本」（guitar.chordy.site）：把腦中的旋律和指法變成一首有結構的歌。使用者可以在指板上按出和弦、排段落、哼唱旋律後自動配和弦、貼上別人給的和弦進行，然後播放聽聽看。成功的標準是：不用懂樂理，也能把一段靈感排成能播的歌。

## Positioning
從指板和哼唱出發，不從樂理出發。和弦預設用白話標註（家、想回家、展開、穩），想看樂理名稱再打開開關。

## Operating Context
- 最常用的三件事：排歌曲結構、哼唱後配和弦、貼上和弦進行。
- 以電腦為主，手機為輔。
- 深淺色都要支援，跟著系統設定走。
- 一邊播放一邊彈，所以畫面上的回饋不能干擾節奏。

## Capabilities and Constraints
- 靈感只存在使用者自己的瀏覽器（IndexedDB），不上傳；有 service worker 離線快取。
- CSP 只允許自家資源：字型和資源一律自架，不能用外部 CDN。
- 連結一律用 `import.meta.env.BASE_URL`。
- 這次重構的範圍只有畫面：理論引擎（src/core）、音訊（src/audio）、儲存（src/store）的演算法不動。
- 版面可以重排，但功能不刪。

## Brand Commitments
- 名稱：指板靈感本。
- 介面文字用口語的繁體中文，避免樂理術語當預設。

## Product Principles
1. 不懂樂理也能上手：每一步都告訴使用者接下來可以做什麼。
2. 聲音是主角：介面安靜，播放中的回饋精準、不搶戲。
3. 一次一個主動作：主要動作和危險動作在視覺上分開。
4. 先能動，再優化：實用、好維護，比炫技重要。

## Accessibility & Inclusion
WCAG AA 對比；可以按的目標至少 44px（電腦上有滑鼠時可到 40px）；鍵盤焦點要看得到；尊重 prefers-reduced-motion。

<!-- 來源：第 1 步需求釐清的回答（2026-12-10），由 Claude 整理。 -->
