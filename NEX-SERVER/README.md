# NEX Server

سرویس اولیهٔ Cloudflare Worker برای اعتبارسنجی دادهٔ Telegram Login Widget و بررسی مجوز اختصاصی NEX Premium.

## API
- `GET /health` — وضعیت سرویس.
- `POST /v1/auth/telegram` — اعتبارسنجی امضای دادهٔ Telegram Login Widget با Bot Token سمت سرور و پاسخ شامل `telegram_user_id` و `nex_premium`.

## پیکربندی
در Cloudflare Worker این مقادیر را در بخش Variables/Secrets تنظیم کنید؛ آن‌ها را در Git یا برنامهٔ اندروید قرار ندهید:
- Secret: `TELEGRAM_BOT_TOKEN` — توکن ربات ثبت‌شده برای Telegram Login Widget.
- Variable: `NEX_PREMIUM_USER_IDS` — شناسه‌های عددی مجاز، جداشده با کاما.

برای فعال‌سازی یک حساب، شناسهٔ عددی تأییدشدهٔ همان حساب را وارد کنید. شماره تلفن و username شناسهٔ مجوز نیستند.

## محدودیت
اپ اندروید هنوز باید جریان ورود/بازگشت امن و درخواست HTTPS را پیاده‌سازی کند. بنابراین این commit به‌تنهایی Premium را در اپ فعال نمی‌کند. مجوز NEX نیز Premium سمت سرور تلگرام را تغییر نمی‌دهد.

## اجرا
```sh
npx wrangler dev
npx wrangler deploy
```
