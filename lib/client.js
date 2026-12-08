window.__ModuleLoader__.load({id:"dsh-skills-studio",factory:require=>{
var module={exports:{}};var exports=module.exports;
/**
 * dsh-skills-studio — browser half.
 *
 * پنل «استودیوی مهارت‌ها»: فهرست، جست‌وجو، ویرایش، ساخت، حذف و نصب مهارت
 * (فایل .md یا آرشیو .zip با اسکریپت‌ها و فایل‌های همراه). تمام متن رابط از
 * دیکشنری locale خوانده می‌شود تا با زبان فعال DSH هماهنگ باشد. بدون JSX
 * نوشته شده تا بدون هیچ ابزار بیلد اجرا شود.
 */
const React = require('react')
const { useCallback, useEffect, useMemo, useRef, useState } = React
/**
 * dsh-skills-studio — دیکشنری رابط کاربری.
 *
 * کلید هر مدخل، خودِ رشتهٔ فارسی است؛ این کار مهاجرت را مکانیکی و بی‌خطر می‌کند.
 * - FA_DICT همانی است (key === value).
 * - EN_DICT ترجمهٔ انگلیسی.
 * - AR_DICT ترجمهٔ عربی فصیح.
 * هر سه باید دقیقاً همان مجموعه کلید را داشته باشند و جای‌نگهدارهایی مثل
 * {name} / {count} / {files} / {names} / {status} عیناً در مقادیر انگلیسی و
 * عربی بمانند.
 */

const EN_DICT = {
  'پاسخ سرور خوانده نشد؛ احتمالاً نشست شما منقضی شده است. صفحه را دوباره باز کنید.':
    'The server response could not be read; your session has probably expired. Reload the page.',
  'خطای سرور ({status})': 'Server error ({status})',
  'بایت': 'bytes',
  'کیلوبایت': 'KB',
  'مگابایت': 'MB',
  'بستن': 'Close',
  'بسته ({files} فایل)': 'Bundle ({files} files)',
  'فایل تکی': 'Single file',
  'برای مدل خاموش': 'Disabled for model',
  'برای کاربر خاموش': 'Disabled for user',
  'فرانت‌متر ناقص': 'Incomplete frontmatter',
  'ویرایش': 'Edit',
  'فایل‌ها': 'Files',
  'حذف': 'Delete',
  'بدون توضیح': 'No description',
  'مهارت ذخیره شد.': 'Skill saved.',
  'مهارت «{name}» حذف شد.': 'Skill "{name}" deleted.',
  '، ': ', ',
  'نصب شد: {names}': 'Installed: {names}',
  'استودیوی مهارت‌ها': 'Skills Studio',
  'همهٔ مهارت‌های ایجنت در یک جا: مشاهده، ویرایش، ساخت، نصب (md / zip) و حذف.':
    'Every agent skill in one place: view, edit, create, install (md / zip) and delete.',
  'در حال بازخوانی…': 'Refreshing…',
  'بازخوانی': 'Refresh',
  'افزودن مهارت': 'Add skill',
  'مهارت فعال': 'Active skills',
  'بستهٔ چندفایلی': 'Multi-file bundles',
  'فایل همراه': 'Companion files',
  'ریشهٔ مهارت': 'Skill roots',
  'جست‌وجو در نام، توضیح یا مسیر…': 'Search by name, description or path…',
  'همه': 'All',
  '{count} مورد': '{count} items',
  'ویرایش مهارت': 'Edit skill',
  'انصراف': 'Cancel',
  'در حال ذخیره…': 'Saving…',
  'ذخیره': 'Save',
  'در حال خواندن فایل…': 'Reading file…',
  'کل فایل مارک‌داون (شامل frontmatter) قابل ویرایش است؛ تغییرات بلافاصله روی دیسک ذخیره می‌شود.':
    'The whole Markdown file (including frontmatter) is editable; changes are written to disk immediately.',
  'فایل‌های بستهٔ مهارت': 'Skill bundle files',
  'در حال خواندن فهرست فایل‌ها…': 'Reading file list…',
  'حذف مهارت': 'Delete skill',
  'حذف قطعی': 'Delete permanently',
  'مهارت «{name}» به همراه تمام فایل‌های پوشه برای همیشه حذف می‌شود. این کار برگشت‌پذیر نیست.':
    'Skill "{name}" will be deleted permanently along with every file in its folder. This cannot be undone.',
  'مهارت «{name}» برای همیشه حذف می‌شود. این کار برگشت‌پذیر نیست.':
    'Skill "{name}" will be deleted permanently. This cannot be undone.',
  'در حال خواندن مهارت‌ها…': 'Reading skills…',
  'مهارتی با این فیلتر پیدا نشد. با دکمهٔ «افزودن مهارت» یکی بسازید یا فایل .md / .zip نصب کنید.':
    'No skill matched this filter. Create one with the "Add skill" button or install an .md / .zip file.',
  'فقط فایل .md یا آرشیو .zip پذیرفته می‌شود.': 'Only an .md file or a .zip archive is accepted.',
  'مهارت «{name}» ساخته شد.': 'Skill "{name}" created.',
  'بارگذاری فایل': 'Upload file',
  'ساخت مهارت': 'Create skill',
  'فایل را اینجا رها کنید یا کلیک کنید': 'Drop a file here or click',
  'فایل .md برای مهارت تک‌فایلی، یا آرشیو .zip برای مهارت‌هایی که اسکریپت، قالب و فایل‌های همراه دارند. آرشیو به‌طور خودکار باز و در پوشهٔ مهارت نصب می‌شود.':
    'An .md file for a single-file skill, or a .zip archive for skills that ship scripts, templates and companion files. The archive is unpacked automatically into the skill folder.',
  'ساختار پیشنهادی آرشیو: my-skill/SKILL.md به‌همراه هر فایل دیگری در همان پوشه. اگر آرشیو چند مهارت داشته باشد، همه نصب می‌شوند.':
    'Suggested archive layout: my-skill/SKILL.md plus any other file in the same folder. If the archive holds several skills, all of them are installed.',
  'نام مهارت (حروف کوچک انگلیسی و خط تیره)': 'Skill name (lowercase English letters and hyphens)',
  'توضیح کوتاه (برای مدل نوشته می‌شود)': 'Short description (written for the model)',
  'چه زمانی این مهارت به کار می‌آید؟': 'When does this skill apply?',
  'متن دستورالعمل (Markdown)': 'Instruction body (Markdown)',
  '# دستورالعمل\nگام‌های انجام کار…': '# Instructions\nSteps to do the work…',
  'در حال ساخت…': 'Creating…',
  'در حال نصب…': 'Installing…',
  'انتخاب فایل': 'Choose file',
  'بارگذاری فایل یا ساخت مهارت تازه': 'Upload a file or create a new skill',
  'مهارت‌ها': 'Skills',
  // پیام‌های نیمهٔ Host (src/host/index.js) — همان رشته‌ها با ترجمهٔ مرورگر.
  'مهارت‌های من': 'My skills',
  'پیکربندی ایجنت‌ها': 'Agent configuration',
  'این مسیر بیرون از پوشه‌های مجاز مهارت است.': 'This path is outside the allowed skill folders.',
  'حجم درخواست بیش از حد مجاز است.': 'The request body is too large.',
  'بدنهٔ درخواست JSON معتبر نیست.': 'The request body is not valid JSON.',
  'این فایل یک آرشیو ZIP معتبر نیست.': 'This file is not a valid ZIP archive.',
  'ساختار فهرست مرکزی آرشیو خراب است.': 'The archive central directory is corrupted.',
  'آرشیوهای ZIP64 پشتیبانی نمی‌شوند؛ آرشیو را بدون ZIP64 بسازید.':
    'ZIP64 archives are not supported; rebuild the archive without ZIP64.',
  'سرصفحهٔ محلی یکی از فایل‌های آرشیو خراب است.': 'The local header of one archive entry is corrupted.',
  'باز کردن فایل «{name}» ناموفق بود: {message}': 'Failed to extract "{name}": {message}',
  'روش فشرده‌سازی {value} در آرشیو پشتیبانی نمی‌شود.': 'Compression method {value} is not supported in the archive.',
  'اندازهٔ فایل «{name}» با فهرست آرشیو نمی‌خواند.': 'The size of "{name}" does not match the archive directory.',
  'مسیر غیرمجاز در آرشیو.': 'Illegal path inside the archive.',
  'فایل ارسالی خالی است.': 'The uploaded file is empty.',
  'نام مهارت باید با حروف کوچک انگلیسی و خط تیره باشد.': 'The skill name must use lowercase English letters and hyphens.',
  'فقط فایل‌های .md یا .zip پشتیبانی می‌شوند.': 'Only .md or .zip files are supported.',
  'آرشیو ZIP خوانده نشد: {message}': 'The ZIP archive could not be read: {message}',
  'آرشیو خالی است.': 'The archive is empty.',
  'نام مهارت «{name}» معتبر نیست.': 'The skill name "{name}" is not valid.',
  'در آرشیو هیچ SKILL.md یا فایل مهارت تکی پیدا نشد.': 'No SKILL.md or single skill file was found in the archive.',
  'دسترسی به این سرویس مجاز نیست.': 'Access to this service is not allowed.',
  'این فایل پیدا نشد.': 'This file was not found.',
  'محتوای فایل ارسال نشده است.': 'No file content was sent.',
  'نام مهارت باید فقط حروف کوچک انگلیسی، رقم و خط تیره باشد (مثل my-skill).':
    'The skill name may only contain lowercase English letters, digits and hyphens (e.g. my-skill).',
  'توضیح مهارت الزامی است.': 'A skill description is required.',
  'مهارتی با این نام از قبل وجود دارد.': 'A skill with this name already exists.',
  'این مهارت پیدا نشد.': 'This skill was not found.',
  'این مسیر وجود ندارد.': 'This route does not exist.',
  'خطای ناشناخته': 'Unknown error',
}

const FA_DICT = {
  'پاسخ سرور خوانده نشد؛ احتمالاً نشست شما منقضی شده است. صفحه را دوباره باز کنید.':
    'پاسخ سرور خوانده نشد؛ احتمالاً نشست شما منقضی شده است. صفحه را دوباره باز کنید.',
  'خطای سرور ({status})': 'خطای سرور ({status})',
  'بایت': 'بایت',
  'کیلوبایت': 'کیلوبایت',
  'مگابایت': 'مگابایت',
  'بستن': 'بستن',
  'بسته ({files} فایل)': 'بسته ({files} فایل)',
  'فایل تکی': 'فایل تکی',
  'برای مدل خاموش': 'برای مدل خاموش',
  'برای کاربر خاموش': 'برای کاربر خاموش',
  'فرانت‌متر ناقص': 'فرانت‌متر ناقص',
  'ویرایش': 'ویرایش',
  'فایل‌ها': 'فایل‌ها',
  'حذف': 'حذف',
  'بدون توضیح': 'بدون توضیح',
  'مهارت ذخیره شد.': 'مهارت ذخیره شد.',
  'مهارت «{name}» حذف شد.': 'مهارت «{name}» حذف شد.',
  '، ': '، ',
  'نصب شد: {names}': 'نصب شد: {names}',
  'استودیوی مهارت‌ها': 'استودیوی مهارت‌ها',
  'همهٔ مهارت‌های ایجنت در یک جا: مشاهده، ویرایش، ساخت، نصب (md / zip) و حذف.':
    'همهٔ مهارت‌های ایجنت در یک جا: مشاهده، ویرایش، ساخت، نصب (md / zip) و حذف.',
  'در حال بازخوانی…': 'در حال بازخوانی…',
  'بازخوانی': 'بازخوانی',
  'افزودن مهارت': 'افزودن مهارت',
  'مهارت فعال': 'مهارت فعال',
  'بستهٔ چندفایلی': 'بستهٔ چندفایلی',
  'فایل همراه': 'فایل همراه',
  'ریشهٔ مهارت': 'ریشهٔ مهارت',
  'جست‌وجو در نام، توضیح یا مسیر…': 'جست‌وجو در نام، توضیح یا مسیر…',
  'همه': 'همه',
  '{count} مورد': '{count} مورد',
  'ویرایش مهارت': 'ویرایش مهارت',
  'انصراف': 'انصراف',
  'در حال ذخیره…': 'در حال ذخیره…',
  'ذخیره': 'ذخیره',
  'در حال خواندن فایل…': 'در حال خواندن فایل…',
  'کل فایل مارک‌داون (شامل frontmatter) قابل ویرایش است؛ تغییرات بلافاصله روی دیسک ذخیره می‌شود.':
    'کل فایل مارک‌داون (شامل frontmatter) قابل ویرایش است؛ تغییرات بلافاصله روی دیسک ذخیره می‌شود.',
  'فایل‌های بستهٔ مهارت': 'فایل‌های بستهٔ مهارت',
  'در حال خواندن فهرست فایل‌ها…': 'در حال خواندن فهرست فایل‌ها…',
  'حذف مهارت': 'حذف مهارت',
  'حذف قطعی': 'حذف قطعی',
  'مهارت «{name}» به همراه تمام فایل‌های پوشه برای همیشه حذف می‌شود. این کار برگشت‌پذیر نیست.':
    'مهارت «{name}» به همراه تمام فایل‌های پوشه برای همیشه حذف می‌شود. این کار برگشت‌پذیر نیست.',
  'مهارت «{name}» برای همیشه حذف می‌شود. این کار برگشت‌پذیر نیست.':
    'مهارت «{name}» برای همیشه حذف می‌شود. این کار برگشت‌پذیر نیست.',
  'در حال خواندن مهارت‌ها…': 'در حال خواندن مهارت‌ها…',
  'مهارتی با این فیلتر پیدا نشد. با دکمهٔ «افزودن مهارت» یکی بسازید یا فایل .md / .zip نصب کنید.':
    'مهارتی با این فیلتر پیدا نشد. با دکمهٔ «افزودن مهارت» یکی بسازید یا فایل .md / .zip نصب کنید.',
  'فقط فایل .md یا آرشیو .zip پذیرفته می‌شود.': 'فقط فایل .md یا آرشیو .zip پذیرفته می‌شود.',
  'مهارت «{name}» ساخته شد.': 'مهارت «{name}» ساخته شد.',
  'بارگذاری فایل': 'بارگذاری فایل',
  'ساخت مهارت': 'ساخت مهارت',
  'فایل را اینجا رها کنید یا کلیک کنید': 'فایل را اینجا رها کنید یا کلیک کنید',
  'فایل .md برای مهارت تک‌فایلی، یا آرشیو .zip برای مهارت‌هایی که اسکریپت، قالب و فایل‌های همراه دارند. آرشیو به‌طور خودکار باز و در پوشهٔ مهارت نصب می‌شود.':
    'فایل .md برای مهارت تک‌فایلی، یا آرشیو .zip برای مهارت‌هایی که اسکریپت، قالب و فایل‌های همراه دارند. آرشیو به‌طور خودکار باز و در پوشهٔ مهارت نصب می‌شود.',
  'ساختار پیشنهادی آرشیو: my-skill/SKILL.md به‌همراه هر فایل دیگری در همان پوشه. اگر آرشیو چند مهارت داشته باشد، همه نصب می‌شوند.':
    'ساختار پیشنهادی آرشیو: my-skill/SKILL.md به‌همراه هر فایل دیگری در همان پوشه. اگر آرشیو چند مهارت داشته باشد، همه نصب می‌شوند.',
  'نام مهارت (حروف کوچک انگلیسی و خط تیره)': 'نام مهارت (حروف کوچک انگلیسی و خط تیره)',
  'توضیح کوتاه (برای مدل نوشته می‌شود)': 'توضیح کوتاه (برای مدل نوشته می‌شود)',
  'چه زمانی این مهارت به کار می‌آید؟': 'چه زمانی این مهارت به کار می‌آید؟',
  'متن دستورالعمل (Markdown)': 'متن دستورالعمل (Markdown)',
  '# دستورالعمل\nگام‌های انجام کار…': '# دستورالعمل\nگام‌های انجام کار…',
  'در حال ساخت…': 'در حال ساخت…',
  'در حال نصب…': 'در حال نصب…',
  'انتخاب فایل': 'انتخاب فایل',
  'بارگذاری فایل یا ساخت مهارت تازه': 'بارگذاری فایل یا ساخت مهارت تازه',
  'مهارت‌ها': 'مهارت‌ها',
  // پیام‌های نیمهٔ Host (src/host/index.js) — همان رشته‌ها با ترجمهٔ مرورگر.
  'مهارت‌های من': 'مهارت‌های من',
  'پیکربندی ایجنت‌ها': 'پیکربندی ایجنت‌ها',
  'این مسیر بیرون از پوشه‌های مجاز مهارت است.': 'این مسیر بیرون از پوشه‌های مجاز مهارت است.',
  'حجم درخواست بیش از حد مجاز است.': 'حجم درخواست بیش از حد مجاز است.',
  'بدنهٔ درخواست JSON معتبر نیست.': 'بدنهٔ درخواست JSON معتبر نیست.',
  'این فایل یک آرشیو ZIP معتبر نیست.': 'این فایل یک آرشیو ZIP معتبر نیست.',
  'ساختار فهرست مرکزی آرشیو خراب است.': 'ساختار فهرست مرکزی آرشیو خراب است.',
  'آرشیوهای ZIP64 پشتیبانی نمی‌شوند؛ آرشیو را بدون ZIP64 بسازید.':
    'آرشیوهای ZIP64 پشتیبانی نمی‌شوند؛ آرشیو را بدون ZIP64 بسازید.',
  'سرصفحهٔ محلی یکی از فایل‌های آرشیو خراب است.': 'سرصفحهٔ محلی یکی از فایل‌های آرشیو خراب است.',
  'باز کردن فایل «{name}» ناموفق بود: {message}': 'باز کردن فایل «{name}» ناموفق بود: {message}',
  'روش فشرده‌سازی {value} در آرشیو پشتیبانی نمی‌شود.': 'روش فشرده‌سازی {value} در آرشیو پشتیبانی نمی‌شود.',
  'اندازهٔ فایل «{name}» با فهرست آرشیو نمی‌خواند.': 'اندازهٔ فایل «{name}» با فهرست آرشیو نمی‌خواند.',
  'مسیر غیرمجاز در آرشیو.': 'مسیر غیرمجاز در آرشیو.',
  'فایل ارسالی خالی است.': 'فایل ارسالی خالی است.',
  'نام مهارت باید با حروف کوچک انگلیسی و خط تیره باشد.': 'نام مهارت باید با حروف کوچک انگلیسی و خط تیره باشد.',
  'فقط فایل‌های .md یا .zip پشتیبانی می‌شوند.': 'فقط فایل‌های .md یا .zip پشتیبانی می‌شوند.',
  'آرشیو ZIP خوانده نشد: {message}': 'آرشیو ZIP خوانده نشد: {message}',
  'آرشیو خالی است.': 'آرشیو خالی است.',
  'نام مهارت «{name}» معتبر نیست.': 'نام مهارت «{name}» معتبر نیست.',
  'در آرشیو هیچ SKILL.md یا فایل مهارت تکی پیدا نشد.': 'در آرشیو هیچ SKILL.md یا فایل مهارت تکی پیدا نشد.',
  'دسترسی به این سرویس مجاز نیست.': 'دسترسی به این سرویس مجاز نیست.',
  'این فایل پیدا نشد.': 'این فایل پیدا نشد.',
  'محتوای فایل ارسال نشده است.': 'محتوای فایل ارسال نشده است.',
  'نام مهارت باید فقط حروف کوچک انگلیسی، رقم و خط تیره باشد (مثل my-skill).':
    'نام مهارت باید فقط حروف کوچک انگلیسی، رقم و خط تیره باشد (مثل my-skill).',
  'توضیح مهارت الزامی است.': 'توضیح مهارت الزامی است.',
  'مهارتی با این نام از قبل وجود دارد.': 'مهارتی با این نام از قبل وجود دارد.',
  'این مهارت پیدا نشد.': 'این مهارت پیدا نشد.',
  'این مسیر وجود ندارد.': 'این مسیر وجود ندارد.',
  'خطای ناشناخته': 'خطای ناشناخته',
}

const AR_DICT = {
  'پاسخ سرور خوانده نشد؛ احتمالاً نشست شما منقضی شده است. صفحه را دوباره باز کنید.':
    'تعذّرت قراءة استجابة الخادم؛ من المحتمل أن جلستك قد انتهت صلاحيتها. أعد تحميل الصفحة.',
  'خطای سرور ({status})': 'خطأ في الخادم ({status})',
  'بایت': 'بايت',
  'کیلوبایت': 'كيلوبايت',
  'مگابایت': 'ميغابايت',
  'بستن': 'إغلاق',
  'بسته ({files} فایل)': 'حزمة ({files} ملفات)',
  'فایل تکی': 'ملف واحد',
  'برای مدل خاموش': 'معطّل للنموذج',
  'برای کاربر خاموش': 'معطّل للمستخدم',
  'فرانت‌متر ناقص': 'البيانات الأمامية غير مكتملة',
  'ویرایش': 'تعديل',
  'فایل‌ها': 'الملفات',
  'حذف': 'حذف',
  'بدون توضیح': 'بدون وصف',
  'مهارت ذخیره شد.': 'تم حفظ المهارة.',
  'مهارت «{name}» حذف شد.': 'تم حذف المهارة «{name}».',
  '، ': '، ',
  'نصب شد: {names}': 'تم التثبيت: {names}',
  'استودیوی مهارت‌ها': 'استوديو المهارات',
  'همهٔ مهارت‌های ایجنت در یک جا: مشاهده، ویرایش، ساخت، نصب (md / zip) و حذف.':
    'كل مهارات الوكيل في مكان واحد: العرض والتعديل والإنشاء والتثبيت (md / zip) والحذف.',
  'در حال بازخوانی…': 'جارٍ إعادة القراءة…',
  'بازخوانی': 'إعادة القراءة',
  'افزودن مهارت': 'إضافة مهارة',
  'مهارت فعال': 'مهارات نشطة',
  'بستهٔ چندفایلی': 'حزم متعددة الملفات',
  'فایل همراه': 'ملفات مصاحبة',
  'ریشهٔ مهارت': 'جذور المهارات',
  'جست‌وجو در نام، توضیح یا مسیر…': 'ابحث في الاسم أو الوصف أو المسار…',
  'همه': 'الكل',
  '{count} مورد': '{count} عنصر',
  'ویرایش مهارت': 'تعديل المهارة',
  'انصراف': 'إلغاء',
  'در حال ذخیره…': 'جارٍ الحفظ…',
  'ذخیره': 'حفظ',
  'در حال خواندن فایل…': 'جارٍ قراءة الملف…',
  'کل فایل مارک‌داون (شامل frontmatter) قابل ویرایش است؛ تغییرات بلافاصله روی دیسک ذخیره می‌شود.':
    'يمكن تعديل ملف Markdown بالكامل (بما في ذلك البيانات الأمامية)؛ وتُحفظ التغييرات على القرص فورًا.',
  'فایل‌های بستهٔ مهارت': 'ملفات حزمة المهارة',
  'در حال خواندن فهرست فایل‌ها…': 'جارٍ قراءة قائمة الملفات…',
  'حذف مهارت': 'حذف المهارة',
  'حذف قطعی': 'حذف نهائي',
  'مهارت «{name}» به همراه تمام فایل‌های پوشه برای همیشه حذف می‌شود. این کار برگشت‌پذیر نیست.':
    'ستُحذف المهارة «{name}» نهائيًا مع كل الملفات في مجلدها. لا يمكن التراجع عن هذا الإجراء.',
  'مهارت «{name}» برای همیشه حذف می‌شود. این کار برگشت‌پذیر نیست.':
    'ستُحذف المهارة «{name}» نهائيًا. لا يمكن التراجع عن هذا الإجراء.',
  'در حال خواندن مهارت‌ها…': 'جارٍ قراءة المهارات…',
  'مهارتی با این فیلتر پیدا نشد. با دکمهٔ «افزودن مهارت» یکی بسازید یا فایل .md / .zip نصب کنید.':
    'لم يُعثر على أي مهارة بهذا التصفية. أنشئ واحدة بزر «إضافة مهارة» أو ثبّت ملف .md / .zip.',
  'فقط فایل .md یا آرشیو .zip پذیرفته می‌شود.': 'يُقبل فقط ملف .md أو أرشيف .zip.',
  'مهارت «{name}» ساخته شد.': 'تم إنشاء المهارة «{name}».',
  'بارگذاری فایل': 'تحميل ملف',
  'ساخت مهارت': 'إنشاء مهارة',
  'فایل را اینجا رها کنید یا کلیک کنید': 'أفلِت ملفًا هنا أو انقر',
  'فایل .md برای مهارت تک‌فایلی، یا آرشیو .zip برای مهارت‌هایی که اسکریپت، قالب و فایل‌های همراه دارند. آرشیو به‌طور خودکار باز و در پوشهٔ مهارت نصب می‌شود.':
    'ملف .md لمهارة ذات ملف واحد، أو أرشيف .zip للمهارات التي تتضمن سكربتات وقوالب وملفات مصاحبة. يُفكّ الأرشيف تلقائيًا ويُثبّت في مجلد المهارة.',
  'ساختار پیشنهادی آرشیو: my-skill/SKILL.md به‌همراه هر فایل دیگری در همان پوشه. اگر آرشیو چند مهارت داشته باشد، همه نصب می‌شوند.':
    'البنية المقترحة للأرشيف: my-skill/SKILL.md مع أي ملف آخر في المجلد نفسه. وإذا كان الأرشيف يحتوي عدة مهارات، فسيتم تثبيتها جميعًا.',
  'نام مهارت (حروف کوچک انگلیسی و خط تیره)': 'اسم المهارة (حروف إنجليزية صغيرة وشرطات)',
  'توضیح کوتاه (برای مدل نوشته می‌شود)': 'وصف قصير (يُكتب للنموذج)',
  'چه زمانی این مهارت به کار می‌آید؟': 'متى تُستخدم هذه المهارة؟',
  'متن دستورالعمل (Markdown)': 'نص التعليمات (Markdown)',
  '# دستورالعمل\nگام‌های انجام کار…': '# التعليمات\nخطوات تنفيذ العمل…',
  'در حال ساخت…': 'جارٍ الإنشاء…',
  'در حال نصب…': 'جارٍ التثبيت…',
  'انتخاب فایل': 'اختيار ملف',
  'بارگذاری فایل یا ساخت مهارت تازه': 'تحميل ملف أو إنشاء مهارة جديدة',
  'مهارت‌ها': 'المهارات',
  // پیام‌های نیمهٔ Host (src/host/index.js) — همان رشته‌ها با ترجمهٔ مرورگر.
  'مهارت‌های من': 'مهاراتي',
  'پیکربندی ایجنت‌ها': 'إعداد الوكلاء',
  'این مسیر بیرون از پوشه‌های مجاز مهارت است.': 'هذا المسار خارج مجلدات المهارات المسموح بها.',
  'حجم درخواست بیش از حد مجاز است.': 'حجم الطلب يتجاوز الحد المسموح به.',
  'بدنهٔ درخواست JSON معتبر نیست.': 'جسم الطلب ليس JSON صالحًا.',
  'این فایل یک آرشیو ZIP معتبر نیست.': 'هذا الملف ليس أرشيف ZIP صالحًا.',
  'ساختار فهرست مرکزی آرشیو خراب است.': 'بنية الدليل المركزي للأرشيف تالفة.',
  'آرشیوهای ZIP64 پشتیبانی نمی‌شوند؛ آرشیو را بدون ZIP64 بسازید.':
    'لا تُدعم أرشيفات ZIP64؛ أعد بناء الأرشيف بدون ZIP64.',
  'سرصفحهٔ محلی یکی از فایل‌های آرشیو خراب است.': 'الترويسة المحلية لأحد ملفات الأرشيف تالفة.',
  'باز کردن فایل «{name}» ناموفق بود: {message}': 'تعذّر فك ضغط الملف «{name}»: {message}',
  'روش فشرده‌سازی {value} در آرشیو پشتیبانی نمی‌شود.': 'طريقة الضغط {value} غير مدعومة في الأرشيف.',
  'اندازهٔ فایل «{name}» با فهرست آرشیو نمی‌خواند.': 'حجم الملف «{name}» لا يطابق دليل الأرشيف.',
  'مسیر غیرمجاز در آرشیو.': 'مسار غير مسموح به داخل الأرشيف.',
  'فایل ارسالی خالی است.': 'الملف المرسل فارغ.',
  'نام مهارت باید با حروف کوچک انگلیسی و خط تیره باشد.': 'يجب أن يتكوّن اسم المهارة من حروف إنجليزية صغيرة وشرطات.',
  'فقط فایل‌های .md یا .zip پشتیبانی می‌شوند.': 'يُدعم فقط ملفات .md أو .zip.',
  'آرشیو ZIP خوانده نشد: {message}': 'تعذّرت قراءة أرشيف ZIP: {message}',
  'آرشیو خالی است.': 'الأرشيف فارغ.',
  'نام مهارت «{name}» معتبر نیست.': 'اسم المهارة «{name}» غير صالح.',
  'در آرشیو هیچ SKILL.md یا فایل مهارت تکی پیدا نشد.': 'لم يُعثر في الأرشيف على أي SKILL.md أو ملف مهارة مفرد.',
  'دسترسی به این سرویس مجاز نیست.': 'الوصول إلى هذه الخدمة غير مسموح به.',
  'این فایل پیدا نشد.': 'لم يُعثر على هذا الملف.',
  'محتوای فایل ارسال نشده است.': 'لم يُرسل محتوى الملف.',
  'نام مهارت باید فقط حروف کوچک انگلیسی، رقم و خط تیره باشد (مثل my-skill).':
    'يجب أن يحتوي اسم المهارة على حروف إنجليزية صغيرة وأرقام وشرطات فقط (مثل my-skill).',
  'توضیح مهارت الزامی است.': 'وصف المهارة مطلوب.',
  'مهارتی با این نام از قبل وجود دارد.': 'توجد مهارة بهذا الاسم مسبقًا.',
  'این مهارت پیدا نشد.': 'لم يُعثر على هذه المهارة.',
  'این مسیر وجود ندارد.': 'هذا المسار غير موجود.',
  'خطای ناشناخته': 'خطأ غير معروف',
}

const h = React.createElement

/** namespace این پلاگین در سرویس locale. */
const NS = 'skillsStudio'

/** تا وقتی apply() اجرا نشده، کلید را همان‌طور برمی‌گردانیم (fallback امن). */
let t = (key) => key

const PANEL_ID = 'skills'
const STYLE_ID = 'dsh-skills-studio-style'

const CSS = `
.ss-root{
  --ss-bg:#fafafa;--ss-surface:#ffffff;--ss-surface-2:#f1f2f5;--ss-overlay:#ffffff;--ss-elevated:#ffffff;
  --ss-code-bg:#f6f7f9;--ss-border:rgba(15,17,21,.14);--ss-border-2:rgba(15,17,21,.26);
  --ss-text:#15171c;--ss-muted:#5d6272;--ss-faint:#878c9a;
  --ss-accent:#3b6ef5;--ss-accent-fg:#ffffff;--ss-danger:#d92d20;--ss-success:#067647;--ss-warn:#b54708;color-scheme:light;
  height:100%;overflow:auto;direction:rtl;background:var(--ss-bg);color:var(--ss-text);font-family:"Vazirmatn","IRANSans","Segoe UI",system-ui,sans-serif;padding:22px 26px 60px}
body[data-ds-dark-theme] .ss-root,html[data-ds-dark-theme] .ss-root,html[data-theme="dark"] .ss-root{
  --ss-bg:#151517;--ss-surface:#1e1e22;--ss-surface-2:#26262c;--ss-overlay:#1c1c21;--ss-elevated:#202027;
  --ss-code-bg:#121214;--ss-border:rgba(255,255,255,.12);--ss-border-2:rgba(255,255,255,.22);
  --ss-text:#e9e9ec;--ss-muted:#b6b6c0;--ss-faint:#7c7c88;
  --ss-accent:#4f7cff;--ss-accent-fg:#ffffff;--ss-danger:#ff7a7a;--ss-success:#4ade80;--ss-warn:#fbbf24;color-scheme:dark}
.ss-wrap{max-width:1180px;margin:0 auto}
.ss-head{display:flex;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:18px}
.ss-title{font-size:20px;font-weight:700;margin:0 0 4px;letter-spacing:-.2px}
.ss-sub{margin:0;font-size:12.5px;color:var(--ss-muted)}
.ss-head-actions{margin-inline-start:auto;display:flex;gap:8px;align-items:center}
.ss-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--ss-border);background:var(--ss-surface);color:var(--ss-text);border-radius:10px;padding:8px 13px;font-size:12.5px;font-family:inherit;cursor:pointer;transition:background .15s,border-color .15s,transform .1s;white-space:nowrap}
.ss-btn:hover{background:var(--ss-surface-2);border-color:var(--ss-border-2)}
.ss-btn:active{transform:translateY(1px)}
.ss-btn:disabled{opacity:.5;cursor:not-allowed}
.ss-btn--primary{background:var(--ss-accent);border-color:transparent;color:var(--ss-accent-fg);font-weight:600}
.ss-btn--primary:hover{background:var(--ss-accent);filter:brightness(1.1)}
.ss-btn--danger{color:var(--ss-danger);border-color:color-mix(in srgb,var(--ss-danger) 45%,transparent)}
.ss-btn--ghost{background:transparent}
.ss-btn--sm{padding:5px 10px;font-size:11.5px;border-radius:8px}
.ss-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}
.ss-stat{background:var(--ss-surface);border:1px solid var(--ss-border);border-radius:12px;padding:11px 13px}
.ss-stat b{display:block;font-size:18px;font-weight:700;line-height:1.4}
.ss-stat span{font-size:11.5px;color:var(--ss-muted)}
.ss-toolbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.ss-search{flex:1 1 240px;min-width:180px;background:var(--ss-surface);border:1px solid var(--ss-border);border-radius:10px;padding:9px 12px;color:inherit;font-family:inherit;font-size:12.5px;outline:none}
.ss-search:focus{border-color:var(--ss-accent)}
.ss-chips{display:flex;gap:6px;flex-wrap:wrap}
.ss-chip{border:1px solid var(--ss-border);background:transparent;color:var(--ss-muted);border-radius:999px;padding:5px 11px;font-size:11.5px;font-family:inherit;cursor:pointer}
.ss-chip[data-on="1"]{background:color-mix(in srgb,var(--ss-accent) 18%,transparent);border-color:color-mix(in srgb,var(--ss-accent) 55%,transparent);color:var(--ss-text)}
.ss-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.ss-card{background:var(--ss-surface);border:1px solid var(--ss-border);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px;transition:border-color .15s,transform .15s}
.ss-card:hover{border-color:var(--ss-border-2);transform:translateY(-1px)}
.ss-card-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ss-name{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;font-weight:700;direction:ltr;unicode-bidi:isolate}
.ss-badge{font-size:10.5px;padding:2px 7px;border-radius:999px;border:1px solid var(--ss-border);color:var(--ss-muted);white-space:nowrap}
.ss-badge--bundle{color:var(--ss-accent);border-color:color-mix(in srgb,var(--ss-accent) 45%,transparent)}
.ss-badge--off{color:var(--ss-warn);border-color:color-mix(in srgb,var(--ss-warn) 40%,transparent)}
.ss-desc{font-size:12.5px;line-height:1.75;color:var(--ss-muted);margin:0;min-height:38px}
.ss-path{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;direction:ltr;text-align:left;color:var(--ss-faint);background:var(--ss-bg);border-radius:7px;padding:5px 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ss-card-actions{display:flex;gap:6px;margin-top:auto;padding-top:4px;flex-wrap:wrap}
.ss-empty{text-align:center;padding:56px 20px;color:var(--ss-muted);font-size:13px;border:1px dashed var(--ss-border);border-radius:14px}
.ss-overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:24px;z-index:60;direction:rtl}
.ss-modal{background:var(--ss-overlay);border:1px solid var(--ss-border-2);border-radius:16px;width:min(880px,100%);max-height:88vh;display:flex;flex-direction:column;box-shadow:0 24px 70px rgba(0,0,0,.5);overflow:hidden}
.ss-modal--sm{width:min(460px,100%)}
.ss-modal-head{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--ss-border)}
.ss-modal-title{font-size:14px;font-weight:700;margin:0}
.ss-modal-sub{font-family:ui-monospace,monospace;font-size:11px;direction:ltr;color:var(--ss-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ss-modal-body{padding:16px 18px;overflow:auto;display:flex;flex-direction:column;gap:12px}
.ss-modal-foot{display:flex;gap:8px;padding:12px 18px;border-top:1px solid var(--ss-border);justify-content:flex-end}
.ss-editor{width:100%;min-height:46vh;resize:vertical;background:var(--ss-code-bg);color:var(--ss-text);border:1px solid var(--ss-border);border-radius:10px;padding:12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;line-height:1.85;direction:ltr;text-align:left;outline:none}
.ss-editor:focus{border-color:var(--ss-accent)}
.ss-field{display:flex;flex-direction:column;gap:6px}
.ss-label{font-size:12px;color:var(--ss-muted)}
.ss-input{background:var(--ss-code-bg);border:1px solid var(--ss-border);border-radius:10px;padding:9px 12px;color:inherit;font-family:inherit;font-size:12.5px;outline:none}
.ss-input:focus{border-color:var(--ss-accent)}
.ss-input--ltr{direction:ltr;text-align:left;font-family:ui-monospace,monospace}
.ss-tabs{display:flex;gap:6px;border-bottom:1px solid var(--ss-border);padding-bottom:10px}
.ss-tab{border:none;background:transparent;color:var(--ss-muted);font-family:inherit;font-size:12.5px;padding:6px 12px;border-radius:8px;cursor:pointer}
.ss-tab[data-on="1"]{background:var(--ss-surface-2);color:var(--ss-text);font-weight:600}
.ss-drop{border:1.5px dashed var(--ss-border-2);border-radius:14px;padding:30px 18px;text-align:center;cursor:pointer;transition:border-color .15s,background .15s}
.ss-drop[data-over="1"]{border-color:var(--ss-accent);background:color-mix(in srgb,var(--ss-accent) 10%,transparent)}
.ss-drop b{display:block;font-size:13px;margin-bottom:6px}
.ss-drop span{font-size:11.5px;color:var(--ss-muted);line-height:1.9}
.ss-files{display:flex;flex-direction:column;gap:4px;max-height:46vh;overflow:auto}
.ss-file{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:8px;cursor:pointer;border:1px solid transparent;background:transparent;color:inherit;font-family:inherit;text-align:right;width:100%}
.ss-file:hover{background:var(--ss-surface-2);border-color:var(--ss-border)}
.ss-file code{font-family:ui-monospace,monospace;font-size:11.5px;direction:ltr;unicode-bidi:isolate}
.ss-file small{margin-inline-start:auto;color:var(--ss-faint);font-size:10.5px}
.ss-toast{position:fixed;inset-block-end:22px;inset-inline-start:50%;transform:translateX(-50%);background:var(--ss-elevated);border:1px solid var(--ss-border-2);color:var(--ss-text);padding:10px 18px;border-radius:999px;font-size:12.5px;z-index:80;box-shadow:0 10px 30px rgba(0,0,0,.45);direction:rtl}
.ss-toast[data-kind="error"]{border-color:color-mix(in srgb,var(--ss-danger) 60%,transparent);color:var(--ss-danger)}
.ss-toast[data-kind="ok"]{border-color:color-mix(in srgb,var(--ss-success) 55%,transparent)}
.ss-hint{font-size:11.5px;line-height:1.9;color:var(--ss-muted);margin:0}
.ss-error{background:color-mix(in srgb,var(--ss-danger) 12%,transparent);border:1px solid color-mix(in srgb,var(--ss-danger) 45%,transparent);color:var(--ss-danger);padding:10px 12px;border-radius:10px;font-size:12px}
.ss-loading{padding:40px;text-align:center;color:var(--ss-muted);font-size:12.5px}
.ss-group{margin-bottom:22px}
.ss-group-head{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.ss-group-title{font-size:13px;margin:0;font-weight:700}
@media (max-width:720px){.ss-root{padding:16px 14px 50px}.ss-grid{grid-template-columns:1fr}.ss-head-actions{width:100%;margin-inline-start:0}}
`

function ensureStyle() {
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ID) !== null) return
  const el = document.createElement('style')
  el.id = STYLE_ID
  el.setAttribute('data-plugin', 'dsh-skills-studio')
  el.textContent = CSS
  document.head.append(el)
}

/** آدرس پایهٔ API، نسبت به همان میزبانی که صفحه از آن باز شده است. */
function apiUrl(path) {
  return new URL(`skills-studio/api/${path}`, document.baseURI).href
}

async function api(path, options) {
  const settings = options ?? {}
  const init = { credentials: 'same-origin', method: settings.method ?? 'GET' }
  if (settings.body !== undefined) {
    init.body = settings.body
    init.headers = { 'content-type': 'application/json' }
  }
  const response = await fetch(apiUrl(path), init)
  const text = await response.text()
  let payload
  try {
    payload = text === '' ? {} : JSON.parse(text)
  } catch {
    throw new Error(
      t('پاسخ سرور خوانده نشد؛ احتمالاً نشست شما منقضی شده است. صفحه را دوباره باز کنید.'),
    )
  }
  if (!response.ok) {
    throw new Error(payload.error || t('خطای سرور ({status})', { status: response.status }))
  }
  return payload
}

/**
 * الگوهای جای‌نگهدار دیکشنری: نیمهٔ Host پیام‌ها را با مقدار درون‌یابی‌شده
 * می‌فرستد، پس برای ترجمه باید همان قالب را با پارامتر دوباره ساخت.
 */
const HOST_PATTERNS = Object.keys(EN_DICT)
  .filter(key => key.includes('{'))
  .map(key => {
    const names = []
    let source = ''
    for (const part of key.split(/(\{\w+\})/)) {
      const placeholder = /^\{(\w+)\}$/.exec(part)
      if (placeholder === null) {
        source += part.replace(/[.*+?^${}()|[\]\\]/g, character => `\\${character}`)
      } else {
        names.push(placeholder[1])
        source += '(.+?)'
      }
    }
    return { key, names, regex: new RegExp(`^${source}$`, 's') }
  })

/**
 * ترجمهٔ پیامی که از Host آمده است: اول تطبیق دقیق با t، سپس تطبیق الگوی
 * جای‌نگهدار. کلید ناشناخته دست‌نخورده برمی‌گردد (پس فراخوانی دوباره بی‌خطر است).
 * @param value - پیام خام Host.
 * @returns پیام در زبان فعال.
 */
function tHost(value) {
  const message = String(value ?? '')
  if (message === '') return message
  const exact = t(message)
  if (exact !== message) return exact
  for (const pattern of HOST_PATTERNS) {
    const match = pattern.regex.exec(message)
    if (match === null) continue
    const params = {}
    pattern.names.forEach((name, index) => {
      params[name] = match[index + 1]
    })
    return t(pattern.key, params)
  }
  return message
}

function formatBytes(size) {
  if (!Number.isFinite(size) || size <= 0) return '—'
  if (size < 1024) return `${size} ${t('بایت')}`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} ${t('کیلوبایت')}`
  return `${(size / 1024 / 1024).toFixed(1)} ${t('مگابایت')}`
}

const ICONS = {
  sparkles: [
    'M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z',
    'M18 15l.9 2.2 2.1.8-2.1.8L18 21l-.9-2.2-2.1-.8 2.1-.8z',
  ],
  plus: ['M12 5v14M5 12h14'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 5v6h-6'],
  edit: ['M4 20h4l10-10-4-4L4 16z', 'M13.5 6.5l4 4'],
  trash: ['M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13'],
  folder: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  upload: ['M12 16V4M7 9l5-5 5 5', 'M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2'],
  close: ['M6 6l12 12M18 6L6 18'],
}

function Icon({ name, size }) {
  const paths = ICONS[name] ?? []
  return h(
    'svg',
    {
      width: size ?? 16,
      height: size ?? 16,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
    },
    paths.map((d, index) => h('path', { key: index, d })),
  )
}

function Modal({ title, subtitle, onClose, children, footer, small }) {
  useEffect(() => {
    const onKey = event => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return h(
    'div',
    {
      className: 'ss-overlay',
      onMouseDown: event => {
        if (event.target === event.currentTarget) onClose()
      },
    },
    h(
      'div',
      { className: `ss-modal${small === true ? ' ss-modal--sm' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h(
        'div',
        { className: 'ss-modal-head' },
        h(
          'div',
          { style: { minWidth: 0, flex: 1 } },
          h('h3', { className: 'ss-modal-title' }, title),
          subtitle === undefined || subtitle === null || subtitle === ''
            ? null
            : h('div', { className: 'ss-modal-sub', title: subtitle }, subtitle),
        ),
        h(
          'button',
          { type: 'button', className: 'ss-btn ss-btn--ghost ss-btn--sm', onClick: onClose, 'aria-label': t('بستن') },
          h(Icon, { name: 'close', size: 14 }),
        ),
      ),
      h('div', { className: 'ss-modal-body' }, children),
      footer === undefined || footer === null ? null : h('div', { className: 'ss-modal-foot' }, footer),
    ),
  )
}

function SkillCard({ skill, onEdit, onFiles, onDelete }) {
  const badges = []
  badges.push(
    h(
      'span',
      { key: 'kind', className: `ss-badge${skill.kind === 'bundle' ? ' ss-badge--bundle' : ''}` },
      skill.kind === 'bundle' ? t('بسته ({files} فایل)', { files: skill.files }) : t('فایل تکی'),
    ),
  )
  if (!skill.modelInvocable) badges.push(h('span', { key: 'm', className: 'ss-badge ss-badge--off' }, t('برای مدل خاموش')))
  if (!skill.userInvocable) badges.push(h('span', { key: 'u', className: 'ss-badge ss-badge--off' }, t('برای کاربر خاموش')))
  if (!skill.valid) badges.push(h('span', { key: 'v', className: 'ss-badge ss-badge--off' }, t('فرانت‌متر ناقص')))

  const actions = [
    h(
      'button',
      { key: 'edit', type: 'button', className: 'ss-btn ss-btn--sm', onClick: () => onEdit(skill) },
      h(Icon, { name: 'edit', size: 13 }),
      ' ' + t('ویرایش'),
    ),
  ]
  if (skill.kind === 'bundle') {
    actions.push(
      h(
        'button',
        { key: 'files', type: 'button', className: 'ss-btn ss-btn--sm', onClick: () => onFiles(skill) },
        h(Icon, { name: 'folder', size: 13 }),
        ' ' + t('فایل‌ها'),
      ),
    )
  }
  actions.push(
    h(
      'button',
      { key: 'delete', type: 'button', className: 'ss-btn ss-btn--sm ss-btn--danger', onClick: () => onDelete(skill) },
      h(Icon, { name: 'trash', size: 13 }),
      ' ' + t('حذف'),
    ),
  )

  return h(
    'article',
    { className: 'ss-card' },
    h('div', { className: 'ss-card-top' }, h('span', { className: 'ss-name' }, skill.name), badges),
    h('p', { className: 'ss-desc' }, skill.description === '' ? t('بدون توضیح') : skill.description),
    h('div', { className: 'ss-path', title: skill.path }, skill.path),
    h('div', { className: 'ss-card-actions' }, actions),
  )
}

function SkillsStudio() {
  const [state, setState] = useState({ status: 'loading', error: null, data: null })
  const [query, setQuery] = useState('')
  const [rootFilter, setRootFilter] = useState('all')
  const [editor, setEditor] = useState(null)
  const [filesView, setFilesView] = useState(null)
  const [addOpen, setAddOpen] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  const notify = useCallback((message, kind) => {
    setToast({ message, kind: kind ?? 'ok' })
    if (toastTimer.current !== null) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 3800)
  }, [])

  useEffect(
    () => () => {
      if (toastTimer.current !== null) clearTimeout(toastTimer.current)
    },
    [],
  )

  const load = useCallback(async () => {
    setState(current => ({ ...current, status: current.data === null ? 'loading' : 'refreshing', error: null }))
    try {
      const data = await api('state')
      setState({ status: 'ready', error: null, data })
    } catch (error) {
      setState({ status: 'error', error: tHost(error.message), data: null })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const skills = (state.data === null ? [] : state.data.skills) ?? []
  const roots = (state.data === null ? [] : state.data.roots) ?? []

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return skills.filter(skill => {
      if (rootFilter !== 'all' && skill.rootId !== rootFilter) return false
      if (needle === '') return true
      return `${skill.name} ${skill.description} ${skill.path}`.toLowerCase().includes(needle)
    })
  }, [skills, query, rootFilter])

  const grouped = useMemo(() => {
    const map = new Map()
    for (const skill of filtered) {
      const key = skill.rootLabel || skill.rootId
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(skill)
    }
    return [...map.entries()]
  }, [filtered])

  const openEditor = useCallback(async skill => {
    setEditor({ path: skill.path, name: skill.name, content: '', loading: true, saving: false, error: null })
    try {
      const data = await api(`file?path=${encodeURIComponent(skill.path)}`)
      setEditor({ path: skill.path, name: skill.name, content: data.content, loading: false, saving: false, error: null })
    } catch (error) {
      setEditor(current => (current === null ? null : { ...current, loading: false, error: tHost(error.message) }))
    }
  }, [])

  const openFile = useCallback(async (path, name) => {
    setFilesView(null)
    setEditor({ path, name, content: '', loading: true, saving: false, error: null })
    try {
      const data = await api(`file?path=${encodeURIComponent(path)}`)
      setEditor({ path, name, content: data.content, loading: false, saving: false, error: null })
    } catch (error) {
      setEditor(current => (current === null ? null : { ...current, loading: false, error: tHost(error.message) }))
    }
  }, [])

  const saveEditor = useCallback(async () => {
    if (editor === null) return
    setEditor(current => ({ ...current, saving: true, error: null }))
    try {
      await api('save', { method: 'POST', body: JSON.stringify({ path: editor.path, content: editor.content }) })
      setEditor(null)
      notify(t('مهارت ذخیره شد.'))
      void load()
    } catch (error) {
      setEditor(current => (current === null ? null : { ...current, saving: false, error: tHost(error.message) }))
    }
  }, [editor, load, notify])

  const openFiles = useCallback(async skill => {
    setFilesView({ skill, files: [], loading: true, error: null })
    try {
      const data = await api(`files?path=${encodeURIComponent(skill.dir)}`)
      setFilesView({ skill, files: data.files, loading: false, error: null })
    } catch (error) {
      setFilesView({ skill, files: [], loading: false, error: tHost(error.message) })
    }
  }, [])

  const doDelete = useCallback(async () => {
    if (confirm === null) return
    const target = confirm
    try {
      await api('delete', { method: 'POST', body: JSON.stringify({ path: target.path }) })
      setConfirm(null)
      notify(t('مهارت «{name}» حذف شد.', { name: target.name }))
      void load()
    } catch (error) {
      setConfirm(null)
      notify(tHost(error.message), 'error')
    }
  }, [confirm, load, notify])

  const installFile = useCallback(
    async file => {
      const buffer = await file.arrayBuffer()
      const bytes = new Uint8Array(buffer)
      let binary = ''
      const chunk = 0x8000
      for (let index = 0; index < bytes.length; index += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(index, index + chunk))
      }
      const data = btoa(binary)
      const result = await api('install', { method: 'POST', body: JSON.stringify({ filename: file.name, data }) })
      const names = (result.installed ?? []).map(item => item.name).join(t('، '))
      notify(t('نصب شد: {names}', { names }))
      setAddOpen(false)
      void load()
    },
    [load, notify],
  )

  const stats = useMemo(() => {
    const bundles = skills.filter(skill => skill.kind === 'bundle').length
    const totalFiles = skills.reduce((sum, skill) => sum + (skill.files ?? 0), 0)
    return { total: skills.length, bundles, files: totalFiles, roots: roots.filter(root => root.exists === true).length }
  }, [skills, roots])

  const header = h(
    'header',
    { className: 'ss-head' },
    h(
      'div',
      null,
      h('h1', { className: 'ss-title' }, t('استودیوی مهارت‌ها')),
      h('p', { className: 'ss-sub' }, t('همهٔ مهارت‌های ایجنت در یک جا: مشاهده، ویرایش، ساخت، نصب (md / zip) و حذف.')),
    ),
    h(
      'div',
      { className: 'ss-head-actions' },
      h(
        'button',
        {
          type: 'button',
          className: 'ss-btn',
          onClick: () => void load(),
          disabled: state.status === 'loading' || state.status === 'refreshing',
        },
        h(Icon, { name: 'refresh', size: 14 }),
        state.status === 'refreshing' ? ' ' + t('در حال بازخوانی…') : ' ' + t('بازخوانی'),
      ),
      h(
        'button',
        { type: 'button', className: 'ss-btn ss-btn--primary', onClick: () => setAddOpen(true) },
        h(Icon, { name: 'plus', size: 14 }),
        ' ' + t('افزودن مهارت'),
      ),
    ),
  )

  const statCards = h(
    'div',
    { className: 'ss-stats' },
    h('div', { className: 'ss-stat' }, h('b', null, String(stats.total)), h('span', null, t('مهارت فعال'))),
    h('div', { className: 'ss-stat' }, h('b', null, String(stats.bundles)), h('span', null, t('بستهٔ چندفایلی'))),
    h('div', { className: 'ss-stat' }, h('b', null, String(stats.files)), h('span', null, t('فایل همراه'))),
    h('div', { className: 'ss-stat' }, h('b', null, String(stats.roots)), h('span', null, t('ریشهٔ مهارت'))),
  )

  const toolbar = h(
    'div',
    { className: 'ss-toolbar' },
    h('input', {
      className: 'ss-search',
      placeholder: t('جست‌وجو در نام، توضیح یا مسیر…'),
      value: query,
      onChange: event => setQuery(event.target.value),
    }),
    h(
      'div',
      { className: 'ss-chips' },
      h(
        'button',
        { type: 'button', className: 'ss-chip', 'data-on': rootFilter === 'all' ? '1' : '0', onClick: () => setRootFilter('all') },
        t('همه'),
      ),
      roots.filter(root => root.exists === true).map(root =>
        h(
          'button',
          {
            key: root.id,
            type: 'button',
            className: 'ss-chip',
            'data-on': rootFilter === root.id ? '1' : '0',
            onClick: () => setRootFilter(root.id),
            title: root.path,
          },
          tHost(root.label),
        ),
      ),
    ),
  )

  const groups = grouped.map(([label, items]) =>
    h(
      'section',
      { key: label, className: 'ss-group' },
      h(
        'div',
        { className: 'ss-group-head' },
        h('h2', { className: 'ss-group-title' }, tHost(label)),
        h('span', { className: 'ss-badge' }, t('{count} مورد', { count: items.length })),
      ),
      h(
        'div',
        { className: 'ss-grid' },
        items.map(skill =>
          h(SkillCard, {
            key: `${skill.rootId}:${skill.path}`,
            skill,
            onEdit: openEditor,
            onFiles: openFiles,
            onDelete: setConfirm,
          }),
        ),
      ),
    ),
  )

  const editorModal =
    editor === null
      ? null
      : h(
          Modal,
          {
            title: t('ویرایش مهارت'),
            subtitle: editor.path,
            onClose: () => setEditor(null),
            footer: [
              h('button', { key: 'cancel', type: 'button', className: 'ss-btn', onClick: () => setEditor(null) }, t('انصراف')),
              h(
                'button',
                {
                  key: 'save',
                  type: 'button',
                  className: 'ss-btn ss-btn--primary',
                  onClick: () => void saveEditor(),
                  disabled: editor.saving || editor.loading,
                },
                editor.saving ? t('در حال ذخیره…') : t('ذخیره'),
              ),
            ],
          },
          editor.error === null ? null : h('div', { className: 'ss-error' }, editor.error),
          editor.loading
            ? h('div', { className: 'ss-loading' }, t('در حال خواندن فایل…'))
            : h('textarea', {
                className: 'ss-editor',
                value: editor.content,
                spellCheck: false,
                onChange: event => setEditor(current => ({ ...current, content: event.target.value })),
              }),
          h('p', { className: 'ss-hint' }, t('کل فایل مارک‌داون (شامل frontmatter) قابل ویرایش است؛ تغییرات بلافاصله روی دیسک ذخیره می‌شود.')),
        )

  const filesModal =
    filesView === null
      ? null
      : h(
          Modal,
          { title: t('فایل‌های بستهٔ مهارت'), subtitle: filesView.skill.dir, onClose: () => setFilesView(null) },
          filesView.error === null ? null : h('div', { className: 'ss-error' }, filesView.error),
          filesView.loading
            ? h('div', { className: 'ss-loading' }, t('در حال خواندن فهرست فایل‌ها…'))
            : h(
                'div',
                { className: 'ss-files' },
                filesView.files.map(file =>
                  h(
                    'button',
                    {
                      key: file.path,
                      type: 'button',
                      className: 'ss-file',
                      onClick: () => void openFile(`${filesView.skill.dir}/${file.path}`, file.path),
                    },
                    h(Icon, { name: 'edit', size: 13 }),
                    h('code', null, file.path),
                    h('small', null, formatBytes(file.size)),
                  ),
                ),
              ),
        )

  const confirmModal =
    confirm === null
      ? null
      : h(
          Modal,
          {
            title: t('حذف مهارت'),
            subtitle: confirm.path,
            small: true,
            onClose: () => setConfirm(null),
            footer: [
              h('button', { key: 'cancel', type: 'button', className: 'ss-btn', onClick: () => setConfirm(null) }, t('انصراف')),
              h('button', { key: 'delete', type: 'button', className: 'ss-btn ss-btn--danger', onClick: () => void doDelete() }, t('حذف قطعی')),
            ],
          },
          h(
            'p',
            { className: 'ss-hint', style: { fontSize: 12.5 } },
            confirm.kind === 'bundle'
              ? t('مهارت «{name}» به همراه تمام فایل‌های پوشه برای همیشه حذف می‌شود. این کار برگشت‌پذیر نیست.', { name: confirm.name })
              : t('مهارت «{name}» برای همیشه حذف می‌شود. این کار برگشت‌پذیر نیست.', { name: confirm.name }),
          ),
        )

  return h(
    'div',
    { className: 'ss-root', dir: 'rtl' },
    h(
      'div',
      { className: 'ss-wrap' },
      header,
      statCards,
      toolbar,
      state.status === 'loading' ? h('div', { className: 'ss-loading' }, t('در حال خواندن مهارت‌ها…')) : null,
      state.error === null ? null : h('div', { className: 'ss-error' }, state.error),
      state.status !== 'loading' && state.error === null && filtered.length === 0
        ? h(
            'div',
            { className: 'ss-empty' },
            t('مهارتی با این فیلتر پیدا نشد. با دکمهٔ «افزودن مهارت» یکی بسازید یا فایل .md / .zip نصب کنید.'),
          )
        : null,
      groups,
    ),
    editorModal,
    filesModal,
    addOpen
      ? h(AddSkillModal, { onClose: () => setAddOpen(false), onInstall: installFile, notify, onCreated: () => {
          setAddOpen(false)
          void load()
        } })
      : null,
    confirmModal,
    toast === null ? null : h('div', { className: 'ss-toast', 'data-kind': toast.kind }, toast.message),
  )
}

function AddSkillModal({ onClose, onInstall, notify, onCreated }) {
  const [tab, setTab] = useState('upload')
  const [dragOver, setDragOver] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [body, setBody] = useState('')
  const inputRef = useRef(null)

  const pick = useCallback(() => {
    if (inputRef.current !== null) inputRef.current.click()
  }, [])

  const handleFiles = useCallback(
    async files => {
      const file = files === null || files === undefined ? undefined : files[0]
      if (file === undefined) return
      if (!/\.(md|zip)$/i.test(file.name)) {
        setError(t('فقط فایل .md یا آرشیو .zip پذیرفته می‌شود.'))
        return
      }
      setBusy(true)
      setError(null)
      try {
        await onInstall(file)
      } catch (caught) {
        setError(tHost(caught.message))
        setBusy(false)
      }
    },
    [onInstall],
  )

  const create = useCallback(async () => {
    setBusy(true)
    setError(null)
    try {
      await api('create', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), description: description.trim(), body, kind: 'bundle' }),
      })
      notify(t('مهارت «{name}» ساخته شد.', { name: name.trim() }))
      onCreated()
    } catch (caught) {
      setError(tHost(caught.message))
      setBusy(false)
    }
  }, [body, description, name, notify, onCreated])

  const tabs = h(
    'div',
    { className: 'ss-tabs' },
    h(
      'button',
      { type: 'button', className: 'ss-tab', 'data-on': tab === 'upload' ? '1' : '0', onClick: () => setTab('upload') },
      t('بارگذاری فایل'),
    ),
    h(
      'button',
      { type: 'button', className: 'ss-tab', 'data-on': tab === 'create' ? '1' : '0', onClick: () => setTab('create') },
      t('ساخت مهارت'),
    ),
  )

  const uploadPane = [
    h(
      'div',
      {
        key: 'drop',
        className: 'ss-drop',
        'data-over': dragOver ? '1' : '0',
        onClick: pick,
        onDragOver: event => {
          event.preventDefault()
          setDragOver(true)
        },
        onDragLeave: () => setDragOver(false),
        onDrop: event => {
          event.preventDefault()
          setDragOver(false)
          void handleFiles(event.dataTransfer.files)
        },
      },
      h('b', null, t('فایل را اینجا رها کنید یا کلیک کنید')),
      h(
        'span',
        null,
        t('فایل .md برای مهارت تک‌فایلی، یا آرشیو .zip برای مهارت‌هایی که اسکریپت، قالب و فایل‌های همراه دارند. آرشیو به‌طور خودکار باز و در پوشهٔ مهارت نصب می‌شود.'),
      ),
    ),
    h('input', {
      key: 'input',
      ref: inputRef,
      type: 'file',
      accept: '.md,.zip',
      style: { display: 'none' },
      onChange: event => {
        void handleFiles(event.target.files)
        event.target.value = ''
      },
    }),
    h(
      'p',
      { key: 'hint', className: 'ss-hint' },
      t('ساختار پیشنهادی آرشیو: my-skill/SKILL.md به‌همراه هر فایل دیگری در همان پوشه. اگر آرشیو چند مهارت داشته باشد، همه نصب می‌شوند.'),
    ),
  ]

  const createPane = [
    h(
      'div',
      { key: 'name', className: 'ss-field' },
      h('label', { className: 'ss-label', htmlFor: 'ss-name' }, t('نام مهارت (حروف کوچک انگلیسی و خط تیره)')),
      h('input', {
        id: 'ss-name',
        className: 'ss-input ss-input--ltr',
        placeholder: 'my-awesome-skill',
        value: name,
        onChange: event => setName(event.target.value),
      }),
    ),
    h(
      'div',
      { key: 'desc', className: 'ss-field' },
      h('label', { className: 'ss-label', htmlFor: 'ss-desc' }, t('توضیح کوتاه (برای مدل نوشته می‌شود)')),
      h('input', {
        id: 'ss-desc',
        className: 'ss-input',
        placeholder: t('چه زمانی این مهارت به کار می‌آید؟'),
        value: description,
        onChange: event => setDescription(event.target.value),
      }),
    ),
    h(
      'div',
      { key: 'body', className: 'ss-field' },
      h('label', { className: 'ss-label', htmlFor: 'ss-body' }, t('متن دستورالعمل (Markdown)')),
      h('textarea', {
        id: 'ss-body',
        className: 'ss-editor',
        style: { minHeight: '28vh' },
        value: body,
        onChange: event => setBody(event.target.value),
        placeholder: t('# دستورالعمل\nگام‌های انجام کار…'),
      }),
    ),
  ]

  const footer =
    tab === 'create'
      ? [
          h('button', { key: 'cancel', type: 'button', className: 'ss-btn', onClick: onClose }, t('انصراف')),
          h(
            'button',
            {
              key: 'create',
              type: 'button',
              className: 'ss-btn ss-btn--primary',
              onClick: () => void create(),
              disabled: busy || name.trim() === '' || description.trim() === '',
            },
            busy ? t('در حال ساخت…') : t('ساخت مهارت'),
          ),
        ]
      : [
          h('button', { key: 'close', type: 'button', className: 'ss-btn', onClick: onClose }, t('بستن')),
          h(
            'button',
            { key: 'pick', type: 'button', className: 'ss-btn ss-btn--primary', onClick: pick, disabled: busy },
            busy ? t('در حال نصب…') : t('انتخاب فایل'),
          ),
        ]

  return h(
    Modal,
    { title: t('افزودن مهارت'), subtitle: t('بارگذاری فایل یا ساخت مهارت تازه'), onClose, footer },
    tabs,
    error === null ? null : h('div', { className: 'ss-error' }, error),
    tab === 'upload' ? uploadPane : createPane,
  )
}

function SkillsPanelIcon({ size }) {
  return h(
    'span',
    { style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size ?? 18, height: size ?? 18 } },
    h(Icon, { name: 'sparkles', size: size ?? 18 }),
  )
}

const inject = ['slots', 'layout', 'locale']

/**
 * ثبت پنل «مهارت‌ها» در نوار کنار و ستون اصلی.
 * @param ctx - context پلاگین مرورگر.
 */
function apply(ctx) {
  ensureStyle()
  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 1,
        label: () => t('مهارت‌ها'),
      },
      SkillsPanelIcon,
    ),
  )
  ctx.slots.inject('main', () =>
    ctx.slots.register(
      {
        name: 'main',
        key: PANEL_ID,
      },
      SkillsStudio,
    ),
  )

  // دیکشنری‌ها را در سرویس locale رسمی DSH ثبت می‌کنیم و مترجم را می‌بندیم.
  t = ctx.locale.bind(NS)
  ctx.effect(() => ctx.locale.register(NS, 'en', EN_DICT), 'skillsStudio: en')
  ctx.effect(() => ctx.locale.register(NS, 'fa', FA_DICT), 'skillsStudio: fa')
  ctx.effect(() => ctx.locale.register(NS, 'ar', AR_DICT), 'skillsStudio: ar')
}

exports.SkillsStudio=SkillsStudio;
exports.inject=inject;
exports.apply=apply;
return module.exports}});