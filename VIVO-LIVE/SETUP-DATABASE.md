# إعداد قاعدة البيانات - VIVO LIVE

## الخطوة 1: الدخول إلى Supabase

1. افتح [Supabase Dashboard](https://app.supabase.com)
2. اختر مشروعك
3. من القائمة الجانبية، اضغط على **SQL Editor**

## الخطوة 2: تنفيذ Schema

1. في SQL Editor، اضغط على **+ New query**
2. انسخ محتوى ملف `supabase-schema.sql` بالكامل
3. الصقه في المحرر
4. اضغط على زر **Run** أو اضغط `Ctrl+Enter`

⚠️ **مهم**: يجب تنفيذ كامل الملف مرة واحدة لإنشاء جميع الجداول والسياسات

## الخطوة 3: التحقق من الجداول

بعد تنفيذ الـ SQL، تحقق من أن هذه الجداول تم إنشاؤها بنجاح:

- ✅ users
- ✅ streams  
- ✅ chat_messages
- ✅ gifts
- ✅ followers
- ✅ transactions
- ✅ notifications
- ✅ stream_views

يمكنك التحقق من القائمة الجانبية → **Table Editor**

## الخطوة 4: إضافة بيانات الهدايا

سيتم إضافة الهدايا تلقائياً عند أول استخدام للتطبيق.

## ملاحظات

- **Row Level Security (RLS)**: تم تفعيل سياسات الأمان تلقائياً
- **Auth Integration**: Supabase Auth مدمج مع جداول المستخدمين
- **Real-time**: يمكن تفعيل Real-time subscriptions من **Database → Replication**

## المساعدة

إذا واجهت أي مشاكل:
1. تأكد من أن المتغيرات البيئية `SUPABASE_URL` و `SUPABASE_ANON_KEY` موجودة
2. تحقق من أن Supabase Auth مُفعّل في Project Settings → Authentication
3. راجع logs في SQL Editor إذا كان هناك أخطاء
