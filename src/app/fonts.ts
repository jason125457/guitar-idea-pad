// 自架字型（OFL-1.1，授權見 public/licenses/fonts.txt）：只載入拉丁字母子集與用到的字重。
// 好處：不向外部發請求（CSP 只允許自家字型）、不擋第一次繪製（font-display: swap）、離線時也有字型（會被預快取）。
// - Bricolage Grotesque：和弦名、歌名、數字（見 fonts.css）
// - Atkinson Hyperlegible Next：介面文字，遠距離也好認
// 中文字沿用系統字型（Noto Sans TC／PingFang TC／微軟正黑體），見 styles.css 的 --font-ui。
import './fonts.css';
import '@fontsource/atkinson-hyperlegible-next/latin-400.css';
import '@fontsource/atkinson-hyperlegible-next/latin-500.css';
import '@fontsource/atkinson-hyperlegible-next/latin-700.css';
