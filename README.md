# Mohamed Sabry — Portfolio

The bilingual site runs directly on GitHub Pages from the root of main. No build step or external runtime dependency is required.

## تعديل الموقع

افتح admin.html من رابط الموقع. استخدم وضع المعاينة المحلية لتجربة النصوص والتصميم. للنشر عبر اللوحة استخدم مفتاح GitHub قصير الأجل مخصصًا لهذا المستودع بصلاحية Contents: Read and write. يبقى المفتاح في ذاكرة الصفحة حتى تسجيل الخروج أو إغلاقها. تحفظ اللوحة التعديلات في content.json.

يمكن أيضًا فتح content.json على GitHub واستخدام Edit ثم Commit changes من حساب يملك صلاحية الكتابة. عدّل name وbio وservices وprojects وsections للغتين، وdesign للألوان والحركة. ارفع الصور إلى assets ثم استخدم مسارًا مثل ./assets/my-photo.webp في photo أو image. يحتفظ المشروع بالصورة الأصلية في assets/portrait.png. تحتوي index.html على تعريف مختصر وأعمال وروابط تواصل كبديل عند تعطل JavaScript. عند تغيير هويتك أو بيانات التواصل، حدّث أيضًا هذه النسخة الثابتة وبيانات المشاركة في رأس الصفحة.

صور المشروعين رسوم توضيحية. يظهر زر زيارة المشروع عند إدخال رابط حقيقي. نموذج الاستفسار يجهز رسالة في البريد أو واتساب، ويدعم نسخها.

## استعادة الإصدار السابق

فرع backup-before-editorial-20261211 يحتفظ بالنسخة السابقة. من نسخة محلية محدثة من main استخدم git revert مع معرّف تعديل إعادة التصميم ثم git push origin main. راجع أي تعارضات مع تغييرات لاحقة قبل النشر.
