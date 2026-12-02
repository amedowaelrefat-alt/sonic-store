# تشغيل قاعدة SONIC المجانية

1. افتح https://supabase.com وأنشئ حسابًا مجانيًا.
2. اضغط New Project واختر اسمًا وكلمة مرور للداتا.
3. افتح SQL Editor والصق محتوى `supabase_setup.sql` ثم اضغط Run.
4. افتح Authentication > Providers وتأكد أن Email مفعل.
5. افتح Authentication > Users > Add User وأنشئ حساب الإدارة بالبريد وكلمة المرور.
6. افتح Project Settings > API وانسخ Project URL و anon key.
7. ضع القيم في `supabase-config.js`.
8. افتح `admin.html` وسجل الدخول بحساب الإدارة.

المشروع المجاني يدعم قاعدة بيانات وتخزين صور وطلبات، بدون بطاقة بنكية للبدء.
