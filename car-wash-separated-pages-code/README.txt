طريقة التركيب:

1) داخل مشروع Next.js افتح مجلد app.
2) انسخ الملفات التالية:
   app/page.tsx
   app/admin/page.tsx
   app/layout.tsx
   app/globals.css

3) ضع شعارك داخل public باسم:
   logo.png

4) شغل المشروع:
   npm run dev

الروابط:
صفحة العميل:
http://localhost:3000

صفحة الإدارة:
http://localhost:3000/admin

ملاحظة مهمة:
هذه النسخة تحفظ الحجوزات في localStorage على نفس الجهاز فقط.
لجعلها تعمل من جميع الأجهزة تحتاج Firebase أو قاعدة بيانات.