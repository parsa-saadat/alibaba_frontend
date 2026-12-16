# فرانت‌اند GeoCala

سورس مبتنی بر آخرین main مخزن alibaba_frontend است. جزئیات تغییرات و شناسهٔ commit مبنا در README.fa.md ریشهٔ ZIP آمده است.

Node.js >=20.19 لازم است:
```sh
npm ci
npm run dev -- --host 0.0.0.0
npm run build
```
فرانت با مسیر /api و WebSocket مسیر /ws کار می‌کند؛ Vite به پورت 3000 پراکسی می‌کند. برای پورت متفاوت API_PROXY_TARGET را تنظیم کنید. خروجی تولید نیازمند reverse proxy متناظر است.
فرانت و بک‌اند همین بسته را با هم نصب کنید و .env و کلیدهای قبلی خود را حفظ کنید. هیچ migration یا دادهٔ نمونه خودکار اجرا نمی‌شود.
