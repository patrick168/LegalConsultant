青天法律顧問 — 範例網站（自製範例，非正式官方網站）

開啟方式：直接用瀏覽器打開 index.html 即可瀏覽，也可以整個資料夾上傳到 GitHub Pages 等靜態網站空間。

檔案說明
  index.html         首頁
  guide.html         法律知識（期限、資遣費試算、求助專線）
  services.html      法律服務與參考價格
  camps.html         法律營隊
  workshops.html     工作坊
  team.html          法律團隊與各部門主要成員
  organization.html  組織架構（部門樹狀圖）
  about.html         關於我們
  faq.html           常見問題
  contact.html       聯絡我們
  js/dc-lite.js      頁面互動（分類按鈕、搜尋、試算、報名視窗、回到最上方）
  images/fb.png      Facebook 圖示

放上成員照片
  1. 把照片放進 images 資料夾，例如 images/shen.jpg（建議正方形）。
  2. 打開 team.html，找到該成員卡片裡的 <div data-picture-slot ...>照片</div>。
  3. 把「照片」兩個字換成：<img src="images/shen.jpg" alt="沈 OO" style="width: 100%; height: 100%; object-fit: cover">

注意
  - 字型使用 Google Fonts（Noto Sans TC、Baloo 2），需要連網才會載入。
  - 社群連結與頁尾政策連結皆為空連結（#），請換成實際網址。
  - 聯絡表單與報名表只會顯示提醒視窗，不會真的寄出資料；正式上線需串接後端或表單服務。
  - 公司名稱、地址、人數、部門、成員、價格、營隊與工作坊日期皆為虛構範例。
  - 法律內容只供一般參考，正式使用前請由律師確認。
