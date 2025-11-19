# فيفو - منصة البث المباشر 🎥

## نظرة عامة
تطبيق بث مباشر احترافي يشبه TikTok Live / Vivo مع نظام مصادقة كامل، ملفات شخصية احترافية، ودعم WebSocket للدردشة المباشرة.

## التقنيات المستخدمة
- **Frontend**: React + TypeScript + Vite
- **Backend**: Express.js + TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Real-time**: WebSocket
- **UI**: Tailwind CSS + shadcn/ui + Radix UI
- **State Management**: React Query + Context API

## البنية الأساسية

### المجلدات الرئيسية
```
├── client/              # تطبيق React
│   ├── src/
│   │   ├── components/  # مكونات UI قابلة لإعادة الاستخدام
│   │   ├── contexts/    # React Context (Auth)
│   │   ├── hooks/       # Custom React hooks
│   │   ├── lib/         # المكتبات والأدوات
│   │   └── pages/       # صفحات التطبيق
├── server/              # خادم Express
│   ├── index.ts        # نقطة الدخول الرئيسية
│   ├── routes.ts       # API routes + WebSocket
│   ├── storage.ts      # In-memory storage (للتطوير)
│   ├── supabase.ts     # Supabase client
│   └── supabase-storage.ts # Supabase storage layer
├── shared/              # الأكواد المشتركة
│   └── schema.ts       # Drizzle schema + TypeScript types
└── supabase-schema.sql # SQL schema للقاعدة

```

## الميزات الرئيسية

### 1. نظام المصادقة 🔐
- تسجيل دخول وإنشاء حساب جديد عبر Supabase Auth
- صفحة اختيار الصورة الرمزية (6 للذكور و6 للإناث)
- اختيار الاسم والدولة عند إنشاء الحساب
- معرف مستخدم فريد (User ID) يظهر في البروفايل
- Session management مع auto-refresh

### 2. البث المباشر 📹
- عرض البثوث المباشرة في grid view
- نظام المشاهدات والمتابعين
- دعم البثوث العادية و Battle streams
- معلومات البث (العنوان، المشاهدين، Tags)

### 3. الدردشة المباشرة 💬
- WebSocket للرسائل في الوقت الفعلي
- إرسال الهدايا (Gifts)
- دعم emoji ورموز
- تحديث عدد المشاهدين تلقائياً

### 4. الملف الشخصي الاحترافي 👤
- صورة رمزية وصورة غلاف
- معرف المستخدم (User ID) فريد
- إحصائيات (متابعين، متابَعين، كوينز)
- نظام الإنجازات (Achievements)
- رصيد الكوينز والماسات
- مستوى المستخدم (Level)
- شارات التحقق (Verified Badge)
- معلومات الوكالة (Agency)

### 5. نظام الهدايا 🎁
- 8 هدايا مختلفة (عادية، نادرة، أسطورية)
- أسعار متنوعة من 10 إلى 10,000 كوين
- تأثيرات بصرية عند الإرسال
- تحديث رصيد المستخدم تلقائياً

### 6. نظام المعارك (VS Battle) ⚔️
- مواجهات مباشرة بين مستخدمين
- نظام نقاط في الوقت الفعلي
- إحصائيات لكل جانب
- دعم الهدايا في المعارك

## قاعدة البيانات

### الجداول الرئيسية
- **users**: بيانات المستخدمين
- **streams**: البثوث المباشرة
- **chat_messages**: رسائل الدردشة
- **gifts**: الهدايا المتاحة
- **followers**: علاقات المتابعة
- **transactions**: معاملات الكوينز/الماسات
- **notifications**: الإشعارات
- **stream_views**: مشاهدات البث

### Row Level Security (RLS)
تم تطبيق سياسات أمان على مستوى الصفوف لحماية البيانات:
- المستخدمون يمكنهم رؤية جميع الملفات الشخصية
- المستخدمون يمكنهم تعديل ملفاتهم فقط
- البثوث والدردشة متاحة للجميع
- المعاملات والإشعارات خاصة بكل مستخدم

## إعداد المشروع

### 1. إعداد Supabase (مهم جداً!)
⚠️ **يجب تنفيذ هذه الخطوات لكي يعمل التطبيق:**

1. أنشئ مشروع جديد على [Supabase](https://supabase.com)
2. **نفذ ملف `supabase-schema.sql` في SQL Editor** (راجع `SETUP-DATABASE.md` للتفاصيل)
   - افتح Supabase Dashboard → SQL Editor
   - انسخ محتوى `supabase-schema.sql` بالكامل
   - الصقه واضغط Run
3. احصل على المفاتيح من Project Settings → API:
   - `SUPABASE_URL` (Project URL)
   - `SUPABASE_ANON_KEY` (anon/public key)
4. المفاتيح موجودة بالفعل في Replit Secrets ✅

### 2. تشغيل المشروع
التطبيق يعمل الآن! 🎉
- الخادم يعمل على المنفذ 5000
- البيانات تُحفظ في Supabase (ليست بيانات وهمية)

### 3. بناء للإنتاج
```bash
npm run build
npm start
```

### 4. إنشاء حساب جديد
1. اذهب إلى `/auth` في التطبيق
2. اختر "حساب جديد"
3. أدخل البيانات وأنشئ حسابك
4. اختر صورتك الرمزية
5. ابدأ الاستخدام!

## المتغيرات البيئية المطلوبة
- `SUPABASE_URL`: رابط مشروع Supabase
- `SUPABASE_ANON_KEY`: المفتاح العام لـ Supabase

## API Endpoints

### Authentication
- يتم عبر Supabase Auth client-side

### Streams
- `GET /api/streams` - جلب جميع البثوث
- `GET /api/streams/:id` - جلب بث محدد
- `GET /api/streams/:id/messages` - جلب رسائل بث

### User
- `GET /api/user/me` - جلب بيانات المستخدم الحالي

### Gifts
- `GET /api/gifts` - جلب جميع الهدايا المتاحة

### WebSocket
- `/ws` - WebSocket endpoint للدردشة المباشرة
  - Events: `join`, `chat`, `gift`

## الصفحات

### `/auth` - تسجيل الدخول / إنشاء حساب
- Tabs للتبديل بين Login و Signup
- نموذج احترافي مع Validation

### `/avatar-selection` - اختيار الصورة الرمزية
- خطوة 1: اختيار الصورة (ذكر/أنثى)
- خطوة 2: إدخال الاسم واختيار الدولة
- 6 صور لكل جنس
- دعم 18 دولة عربية

### `/` - الصفحة الرئيسية
- عرض البثوث المباشرة
- Tabs (مقترح / قريب منك)
- Search & Notifications
- Bottom Navigation

### `/stream/:id` - مشاهدة البث
- عرض البث بالكامل
- دردشة حية
- إرسال الهدايا
- معلومات الباث
- دعم Battle mode

### `/profile` - الملف الشخصي
- صورة رمزية وغلاف
- User ID فريد
- إحصائيات متحركة
- نظام الإنجازات
- المحفظة (Coins/Diamonds)
- إعدادات الحساب

### `/messages` - الرسائل
### `/posts` - المنشورات
### `/banners` - البانرات

## التصميم والـ UI

### Theme System
- Dark mode افتراضي
- Gradient backgrounds
- Glass morphism effects
- Animations مع Framer Motion

### CSS Classes المخصصة
- `.glass` - تأثير زجاجي
- `.glass-dark` - زجاجي داكن
- `.gradient-purple` - تدرج بنفسجي
- `.gradient-pink` - تدرج وردي
- `.gradient-gold` - تدرج ذهبي
- `.glow-purple` - توهج بنفسجي
- `.hover-elevate` - رفع عند hover
- `.animate-count` - عداد متحرك

## الحالة الراهنة

### ✅ تم الانتهاء من
- [x] نظام المصادقة الكامل مع Supabase
- [x] صفحة اختيار الصورة الرمزية والبيانات
- [x] User ID فريد لكل مستخدم
- [x] ملف شخصي احترافي مع إنجازات
- [x] SQL Schema مع RLS policies
- [x] WebSocket للدردشة المباشرة
- [x] نظام الهدايا الكامل
- [x] واجهات احترافية بالعربية

### 🚧 قيد التطوير
- [ ] ربط جميع الصفحات بـ Supabase
- [ ] تفعيل الدردشة الحية
- [ ] نظام الإشعارات
- [ ] رفع الفيديوهات
- [ ] نظام الدفع للكوينز

## ملاحظات مهمة

### للتطوير
- ✅ التطبيق الآن يستخدم Supabase بشكل كامل (لا بيانات وهمية!)
- ⚠️ يجب تنفيذ `supabase-schema.sql` في Supabase قبل الاستخدام
- البيانات الحقيقية فقط تُحفظ في قاعدة البيانات

### للإنتاج
- تأكد من تفعيل RLS policies في Supabase (مُفعلة بالفعل في Schema)
- استخدم environment variables بشكل آمن ✅
- قم بتحسين الصور والـ assets
- اختبر على أجهزة مختلفة

## التحديثات الأخيرة
- **19 نوفمبر 2025**: 🎉 إزالة جميع البيانات الوهمية - التطبيق يعمل بقاعدة بيانات حقيقية
- **19 نوفمبر 2025**: تفعيل Supabase Storage بالكامل في server/routes.ts
- **19 نوفمبر 2025**: إضافة دليل SETUP-DATABASE.md
- **19 نوفمبر 2025**: إصلاح مشاكل الـ path resolution في vite.config.ts
- **19 نوفمبر 2024**: إضافة User ID فريد في البروفايل
- **19 نوفمبر 2024**: إنشاء صفحة اختيار الصورة الرمزية مع الاسم والدولة
- **19 نوفمبر 2024**: إعداد Supabase Auth كامل
- **19 نوفمبر 2024**: إنشاء SQL schema مع RLS
