# شقلب — بناء النسخة

## الواجهة (React + TS + Vite)
    cd app
    npm install          # لازم يتعمل تاني — node_modules الحالي ناقص من بناء اتقطع
    npx tsx tests/tools.test.ts    # 84 اختبار لأدوات الأوفلاين
    npx vite build       # الناتج في app/dist

## exe ويندوز (قوقعة Neutralino)
    cd desktop
    rm -rf resources && mkdir -p resources/js
    cp -r ../app/dist/* resources/
    curl -sSL -o resources/js/neutralino.js https://cdn.jsdelivr.net/npm/@neutralinojs/lib@6/dist/neutralino.js
    npx @neutralinojs/neu update
    npx @neutralinojs/neu build
    # الناتج: desktop/dist/Shaqlab/Shaqlab-win_x64.exe + resources.neu

الملفين لازم يفضلوا في نفس الفولدر. الزيب اللي بيتبعت:
    cd desktop/dist/Shaqlab && zip -r /downloads/Shaqlab-0.1.0-win-x64.zip Shaqlab-win_x64.exe resources.neu README.txt

## ريندر الشاشات
    cd app/dist && python3 -m http.server 5199 --bind 127.0.0.1 &
    google-chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 \
      --window-size=1440,1000 --virtual-time-budget=5000 \
      --screenshot=/downloads/shaqlab-renders/NAME.png "http://127.0.0.1:5199/#/ROUTE"
المسارات: home | palette | float | library | vault | shot | models | settings | onboarding | tool/<toolId>?run=1

## ملاحظات
- الجهاز نواة واحدة وحد الأمر دقيقتين، فبناء Vite بياخد 40–110 ثانية حسب حالة القرص. الـnode_modules على قرص شبكة وبيقع أحيانًا بـI/O error — الحل نسخه على /tmp أو إعادة npm install.
- بناء Tauri ويندوز مستحيل هنا (محتاج Rust + mingw و20–40 دقيقة). لو مطلوب: GitHub Actions على windows-latest مع السورس ده.
- الأنيميشن المائي شادر WebGL في `app/src/components/WaterWave.tsx` وله بديل CSS.
