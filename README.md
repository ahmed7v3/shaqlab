# شقلب — Shaqlab

صندوق أدوات عربي لويندوز: تحدد نص، تختار أداة، والنتيجة ترجع مكانها.

- `app/` — الواجهة (React + TypeScript + Vite، RTL، IBM Plex Sans Arabic مضمّن).
  `app/src/lib/tools/` فيه 42 أداة أوفلاين شغالة فعلًا، و`app/tests/tools.test.ts` 84 اختبار.
- `tauri/src-tauri/` — الطبقة الأصلية (Rust): الحافظة، قراءة التحديد (UI Automation مع
  fallback للحافظة وإرجاعها)، الشريط العائم، Ctrl+كليك يمين، Alt+Space، اللصق مكانه.
- `.github/workflows/build-windows.yml` — بناء ويندوز على `windows-latest` + **اختبار تشغيل
  فعلي**: يفتح الـexe، يتأكد إن العملية عايشة 15 ثانية، وياخد سكرين شوت من الشاشة.
  لو الاختبار فشل، البناء فاشل.

## بناء محلي
    cd app && npm ci && npx vite build
    cd ../tauri/src-tauri && cargo build --release

## الحالة
المرحلة الأولى: التطبيق + الطبقة الأصلية + بناء ويندوز موقّع لاحقًا.
السيرفر (Next.js + Postgres + Redis + R2) ولوحة الأدمن والتراخيص والتحديثات: المرحلة التالية.
