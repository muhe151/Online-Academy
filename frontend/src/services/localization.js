const words = {
  'Home': ['Mana', 'መነሻ', 'الرئيسية'],
  'Explore': ['Sakatta’i', 'አስስ', 'استكشف'],
  'Explore knowledge': ['Beekumsa sakatta’i', 'እውቀትን ያስሱ', 'استكشف المعرفة'],
  'Learn Anything.': ['Waan hunda baradhu.', 'ማንኛውንም ነገር ይማሩ።', 'تعلّم أي شيء.'],
  'From Anywhere.': ['Bakka kam irraa iyyuu.', 'ከየትኛውም ቦታ።', 'من أي مكان.'],
  'KNOWLEDGE FOR EVERY NEXT STEP': ['GULANTAAN ITTI AANU HUNDAAF BEEKUMSA', 'ለእያንዳንዱ ቀጣይ እርምጃ እውቀት', 'معرفة لكل خطوة قادمة'],
  'DaloOnline Academy is your knowledge platform for languages, technology, school education, professional skills, and lifelong learning.': ['DaloOnline Academy afaanota, teeknooloojii, barnoota mana barumsaa, dandeettii ogummaa fi barumsa umurii guutuu irratti waltajjii beekumsaa keeti.', 'DaloOnline Academy ለቋንቋዎች፣ ቴክኖሎጂ፣ ትምህርት ቤት፣ ሙያዊ ክህሎቶች እና የዕድሜ ልክ ትምህርት የእውቀት መድረክዎ ነው።', 'DaloOnline Academy منصتك للغات والتقنية والتعليم المدرسي والمهارات المهنية والتعلم مدى الحياة.'],
  'Course listings and details come from the DaloOnline course catalog.': ['Tarreen koorsii fi bal’inni isaa galmee koorsii DaloOnline irraa argama.', 'የኮርስ ዝርዝሮች ከDaloOnline የኮርስ ማውጫ ይመጣሉ።', 'تأتي قوائم الدورات وتفاصيلها من دليل دورات DaloOnline.'],
  'No courses match those filters': ['Koorsiin filannoowwan kanaan wal hin simu', 'ከእነዚህ ማጣሪያዎች ጋር የሚዛመድ ኮርስ የለም', 'لا توجد دورات تطابق عوامل التصفية'],
  'New courses are on the way': ['Koorsiin haaraan dhufaa jira', 'አዳዲስ ኮርሶች በቅርቡ ይመጣሉ', 'دورات جديدة قادمة'],
  'Try a different search or clear one of the filters.': ['Barbaacha biraa yaali ykn filannoo keessaa tokko haqi.', 'ሌላ ፍለጋ ይሞክሩ ወይም ከማጣሪያዎቹ አንዱን ያጽዱ።', 'جرّب بحثًا آخر أو أزل أحد عوامل التصفية.'],
  'Clear filters': ['Filannoowwan haqi', 'ማጣሪያዎችን አጽዳ', 'مسح عوامل التصفية'],
  'COURSE CATALOG': ['GALMEE KOORSII', 'የኮርስ ማውጫ', 'دليل الدورات'],
  'Find a course that moves you forward.': ['Koorsii si guddisa barbaadi.', 'ወደፊት የሚያራምድዎትን ኮርስ ያግኙ።', 'اعثر على دورة تساعدك على التقدم'],
  'Explore published courses from DaloOnline instructors.': ['Koorsiiwwan barsiisota DaloOnline maxxansan sakatta’i.', 'በDaloOnline መምህራን የታተሙ ኮርሶችን ያስሱ።', 'استكشف الدورات المنشورة من معلمي DaloOnline.'],
  'A connected learning experience': ['Muuxannoo barachuu walitti hidhamuu', 'የተቀናጀ የትምህርት ልምድ', 'تجربة تعلم مترابطة'],
  'Build practical skills. Learn a language.': ['Dandeettii hojii ijaaradhu. Afaan baradhu.', 'ተግባራዊ ክህሎት ይገንቡ። ቋንቋ ይማሩ።', 'طوّر مهارات عملية وتعلّم لغة'],
  'Explore the subjects DaloOnline Academy teaches. Course cards above show the published courses and topics currently in the catalog.': ['Matadureewwan DaloOnline Academy barsiistu sakatta’i. Kaardiiwwan koorsii olitti jiran koorsii fi mata-dureewwan galmee keessa jiran agarsiisu.', 'DaloOnline Academy የሚያስተምራቸውን ትምህርቶች ያስሱ። ከላይ ያሉት ካርዶች በማውጫው ውስጥ ያሉ ኮርሶችን ያሳያሉ።', 'استكشف المواد التي تقدمها DaloOnline Academy. تعرض البطاقات أعلاه الدورات المنشورة حاليًا.'],
  'Build skills for': ['Dandeettii ijaari', 'ክህሎት ይገንቡ', 'طوّر مهارات'],
  'Everything you need to keep making progress.': ['Guddina itti fufuuf waan si barbaachisu hunda.', 'እድገትዎን ለመቀጠል የሚያስፈልግዎት ሁሉ።', 'كل ما تحتاجه لمواصلة التقدم'],
  'Move through organized lessons, practice what you learn, and get support from your teachers along the way.': ['Barnoota qindaa’e keessa darbuun waan baratte shaakali; barsiisota kees irraa deeggarsa argadhu.', 'በተደራጁ ትምህርቶች ይማሩ፣ የተማሩትን ይለማመዱ፣ ከመምህራንዎም ድጋፍ ያግኙ።', 'تعلّم عبر دروس منظمة، وطبّق ما تتعلمه، واحصل على دعم معلميك.'],
  'Start something good.': ['Waan gaarii tokko jalqabi.', 'ጥሩ ነገር ይጀምሩ።', 'ابدأ شيئًا جيدًا.'],
  'Good to see you again.': ['Deebitee arguun gammachiisa.', 'እንደገና ስናይዎ ደስ ብሎናል።', 'يسعدنا رؤيتك مجددًا.'],
  'WELCOME BACK': ['BAGA DEEBITAN', 'እንኳን ተመለሱ', 'مرحبًا بعودتك'],
  'YOUR NEXT CHAPTER': ['BOQONNAA ITTI AANU KEE', 'ቀጣዩ ምዕራፍዎ', 'فصلك القادم'],
  'Create your free account and find a learning path that feels right.': ['Akkaawuntii bilisaa uumi; karaa barumsaa siif mijatu argadhu.', 'ነፃ መለያ ይፍጠሩ እና የሚስማማዎትን የትምህርት መንገድ ያግኙ።', 'أنشئ حسابًا مجانيًا واختر مسار التعلم المناسب لك.'],
  'Sign in to pick up right where your learning left off.': ['Barumsa kee itti fufuuf seeni.', 'ትምህርትዎን ከቆሙበት ለመቀጠል ይግቡ።', 'سجّل الدخول لمتابعة التعلم من حيث توقفت.'],
  'Already have an account?': ['Duraan akkaawuntii qabdaa?', 'መለያ አለዎት?', 'هل لديك حساب بالفعل؟'],
  'New to Dalo?': ['Dalo irratti haaraa?', 'ለዳሎ አዲስ ነዎት?', 'هل أنت جديد في دالو؟'],
  'Back to home': ['Gara fuula jalqabaatti deebi’i', 'ወደ መነሻ ተመለስ', 'العودة إلى الصفحة الرئيسية'],
  'About Dalo Academy': ['Waa’ee Dalo Academy', 'ስለ Dalo Academy', 'عن Dalo Academy'],
  'Privacy notice': ['Beeksisa iccitii', 'የግላዊነት ማስታወቂያ', 'إشعار الخصوصية'],
  'Terms of use': ['Haala itti fayyadamaa', 'የአጠቃቀም ውሎች', 'شروط الاستخدام'],
  'Help and contact': ['Gargaarsa fi quunnamtii', 'እገዛ እና እውቂያ', 'المساعدة والتواصل'],
  'OUR PURPOSE': ['KAayyoo KEENYA', 'ዓላማችን', 'هدفنا'],
  'YOUR INFORMATION': ['ODEEFFANNOO KEE', 'መረጃዎ', 'معلوماتك'],
  'USING THE ACADEMY': ['AKADEEMII FAYYADAMUU', 'አካዳሚውን መጠቀም', 'استخدام الأكاديمية'],
  'WE ARE HERE TO HELP': ['NU GARGAARUUF AS JIRRA', 'ለመርዳት እዚህ ነን', 'نحن هنا للمساعدة'],
  'Learn at your pace': ['Yeroo siif mijatu baradhu', 'በሚመችዎት ፍጥነት ይማሩ', 'تعلّم بالسرعة التي تناسبك'],
  'Learn with people': ['Namoota waliin baradhu', 'ከሰዎች ጋር ይማሩ', 'تعلّم مع الآخرين'],
  'A growing academy': ['Akadeemii guddachaa jiru', 'እያደገ ያለ አካዳሚ', 'أكاديمية تنمو'],
  'Need help with your learning?': ['Barumsa kee irratti gargaarsa barbaaddaa?', 'በትምህርትዎ እገዛ ይፈልጋሉ?', 'هل تحتاج إلى مساعدة في التعلم؟'],
  'Help center': ['Giddugala gargaarsaa', 'የእገዛ ማዕከል', 'مركز المساعدة'],
  'YOUR ACCOUNT': ['AKKAAWUNTII KEE', 'መለያዎ', 'حسابك'],
  'PERSONAL DETAILS': ['ODEEFFANNOO DHUUNFAA', 'የግል ዝርዝሮች', 'التفاصيل الشخصية'],
  'PROFILE PHOTO': ['SUURAA PIROOFAAYILII', 'የመገለጫ ፎቶ', 'صورة الملف الشخصي'],
  'Make your profile recognizable': ['Piroofaayilii kee adda baasi', 'መገለጫዎን ለይተው ያሳዩ', 'اجعل ملفك الشخصي مميزًا'],
  'Use a JPG, PNG, or WebP image up to 5 MB. Your photo appears in your account.': ['Suuraa JPG, PNG ykn WebP hanga 5 MB fayyadami. Suuraan kee akkaawuntii kee irratti mul’ata.', 'እስከ 5 ሜባ የሆነ JPG፣ PNG ወይም WebP ምስል ይጠቀሙ። ፎቶዎ በመለያዎ ላይ ይታያል።', 'استخدم صورة JPG أو PNG أو WebP بحجم يصل إلى 5 ميغابايت. ستظهر في حسابك.'],
  'Account information': ['Odeeffannoo akkaawuntii', 'የመለያ መረጃ', 'معلومات الحساب'],
  'Email is managed by your account': ['Imeeliin akkaawuntii irratti qindaa’a', 'ኢሜይል በመለያ ቅንብር ይተዳደራል', 'تتم إدارة البريد الإلكتروني من الحساب'],
  'Email changes are not available here.': ['Imeelii asitti jijjiiruun hin danda’amu.', 'ኢሜይልን እዚህ መቀየር አይቻልም።', 'لا يمكن تغيير البريد الإلكتروني هنا.'],
  'About you': ['Waa’ee kee', 'ስለ እርስዎ', 'نبذة عنك'],
  'Optional · 500 characters': ['Filannoo · qubee 500', 'አማራጭ · 500 ቁምፊዎች', 'اختياري · 500 حرف'],
  'A little about your learning or teaching interests': ['Waa’ee fedhii barachuu ykn barsiisuu kee gabaabinaan', 'ስለ የመማር ወይም የማስተማር ፍላጎቶችዎ በአጭሩ', 'نبذة عن اهتماماتك في التعلم أو التدريس'],
  'Your account role and permissions are managed securely by the academy.': ['Gaheen akkaawuntii fi hayyamni kee nageenyaan akadeemiiin bulfama.', 'የመለያዎ ሚና እና ፈቃዶች በአካዳሚው በደህና ይተዳደራሉ።', 'تدير الأكاديمية دور حسابك وصلاحياته بأمان.'],
  'YOUR LEARNING SPACE / STUDENT': ['IDDOO BARUMSAA KEE / BARATAA', 'የትምህርት ቦታዎ / ተማሪ', 'مساحة تعلمك / طالب'],
  'YOUR LEARNING SPACE / TEACHER': ['IDDOO BARUMSAA KEE / BARSIISAA', 'የትምህርት ቦታዎ / መምህር', 'مساحة تعلمك / معلم'],
  'YOUR LEARNING SPACE / ADMIN': ['IDDOO BARUMSAA KEE / BULCHAA', 'የትምህርት ቦታዎ / አስተዳዳሪ', 'مساحة تعلمك / مسؤول'],
  'Your learning, at a glance': ['Barumsa kee gabaabinaan', 'ትምህርትዎ በአጭሩ', 'ملخص تعلّمك'],
  'Your teaching workspace': ['Iddoo hojii barsiisuu kee', 'የማስተማር የስራ ቦታዎ', 'مساحة عملك التعليمية'],
  'Platform overview': ['Cuunfaa waltajjii', 'የመድረኩ አጠቃላይ እይታ', 'نظرة عامة على المنصة'],
  'Explore courses': ['Koorsiiwwan sakatta’i', 'ኮርሶችን ያስሱ', 'استكشف الدورات'],
  'Create a course': ['Koorsii uumi', 'ኮርስ ይፍጠሩ', 'أنشئ دورة'],
  'Review activity': ['Sochii ilaali', 'እንቅስቃሴን ይገምግሙ', 'راجع النشاط'],
  'Your enrolled courses will appear here. Browse the catalog to get started.': ['Koorsiiwwan itti galmoofte asitti mul’atu. Jalqabuuf galmee sakatta’i.', 'የተመዘገቡባቸው ኮርሶች እዚህ ይታያሉ። ለመጀመር ማውጫውን ያስሱ።', 'ستظهر دوراتك المسجل بها هنا. تصفح الدليل للبدء.'],
  'Your courses will appear here when you create or manage one.': ['Koorsii uumte ykn bulchite asitti mul’ata.', 'ኮርስ ሲፈጥሩ ወይም ሲያስተዳድሩ እዚህ ይታያል።', 'ستظهر دوراتك هنا عند إنشائها أو إدارتها.'],
  'There are no pending teacher approvals.': ['Eeyyamni barsiisaa eeggataa hin jiru.', 'በመጠባበቅ ላይ ያሉ የመምህር ማጽደቂያዎች የሉም።', 'لا توجد طلبات معلمين بانتظار الموافقة.'],
  'Quick access': ['Saffisaan seeni', 'ፈጣን መዳረሻ', 'وصول سريع'],
  'Make your next move': ['Tarkaanfii itti aanu fudhadhu', 'ቀጣይ እርምጃዎን ይውሰዱ', 'اتخذ خطوتك التالية'],
  'Browse courses': ['Koorsiiwwan sakatta’i', 'ኮርሶችን ያስሱ', 'تصفح الدورات'],
  'Learning materials': ['Meeshaalee barnootaa', 'የመማሪያ ቁሳቁሶች', 'مواد التعلم'],
  'Payment requests': ['Gaaffii kaffaltii', 'የክፍያ ጥያቄዎች', 'طلبات الدفع'],
  'Manage courses': ['Koorsii bulchi', 'ኮርሶችን ያስተዳድሩ', 'إدارة الدورات'],
  'Live classes': ['Barnoota kallattii', 'ቀጥታ ትምህርቶች', 'الدروس المباشرة'],
  'Teacher approvals': ['Eeyyama barsiisotaa', 'የመምህራን ማጽደቂያ', 'موافقات المعلمين'],
  'Manage users': ['Fayyadamtoota bulchi', 'ተጠቃሚዎችን ያስተዳድሩ', 'إدارة المستخدمين'],
  'Payment review': ['Kaffaltii qoradhu', 'ክፍያን ይገምግሙ', 'مراجعة الدفع'],
  'Courses': ['Koorsiiwwan', 'ኮርሶች', 'الدورات'],
  'Course catalog': ['Galmee koorsii', 'የኮርስ ዝርዝር', 'دليل الدورات'],
  'Subjects': ['Matadureewwan', 'ትምህርቶች', 'المواد'],
  'Languages': ['Afaanota', 'ቋንቋዎች', 'اللغات'],
  'Teachers': ['Barsiisota', 'መምህራን', 'المعلمون'],
  'Mentors': ['Barsiisota', 'አማካሪዎች', 'المرشدون'],
  'Learning experience': ['Muuxannoo barachuu', 'የመማር ልምድ', 'تجربة التعلم'],
  'About us': ['Waa’ee keenya', 'ስለ እኛ', 'من نحن'],
  'About Dalo': ['Waa’ee Dalo', 'ስለ ዳሎ', 'عن دالو'],
  'Contact': ['Nu qunnamaa', 'ያግኙን', 'اتصل بنا'],
  'Help and contact': ['Gargaarsa fi quunnamtii', 'እገዛ እና እውቂያ', 'المساعدة والتواصل'],
  'Help Center': ['Giddugala gargaarsaa', 'የእገዛ ማዕከል', 'مركز المساعدة'],
  'Privacy': ['Iccitii', 'ግላዊነት', 'الخصوصية'],
  'Privacy Policy': ['Imaammata iccitii', 'የግላዊነት ፖሊሲ', 'سياسة الخصوصية'],
  'Terms': ['Haala itti fayyadamaa', 'ውሎች', 'الشروط'],
  'Terms and Conditions': ['Haala fi ulaagaalee', 'ውሎች እና ሁኔታዎች', 'الأحكام والشروط'],
  'Log in': ['Seeni', 'ግባ', 'تسجيل الدخول'],
  'Login': ['Seeni', 'ግባ', 'تسجيل الدخول'],
  'Register': ['Galmaa’i', 'ይመዝገቡ', 'إنشاء حساب'],
  'Get started': ['Jalqabi', 'ይጀምሩ', 'ابدأ الآن'],
  'Start learning free': ['Barumsa bilisaan jalqabi', 'በነፃ መማር ይጀምሩ', 'ابدأ التعلم مجانًا'],
  'Create your free account': ['Akkaawuntii bilisaa uumi', 'ነፃ መለያ ይፍጠሩ', 'أنشئ حسابك المجاني'],
  'Create your account': ['Akkaawuntii kee uumi', 'መለያዎን ይፍጠሩ', 'أنشئ حسابك'],
  'Continue learning': ['Barachuu itti fufi', 'መማርዎን ይቀጥሉ', 'تابع التعلم'],
  'My dashboard': ['Daashboordii koo', 'የእኔ ዳሽቦርድ', 'لوحة التحكم'],
  'My profile': ['Piroofaayilii koo', 'የእኔ መገለጫ', 'ملفي الشخصي'],
  'Profile settings': ['Qindaa’ina piroofaayilii', 'የመገለጫ ቅንብሮች', 'إعدادات الملف الشخصي'],
  'Search courses, subjects, or teachers': ['Koorsii, mataduree ykn barsiisaa barbaadi', 'ኮርሶችን፣ ትምህርቶችን ወይም መምህራንን ይፈልጉ', 'ابحث عن الدورات أو المواد أو المعلمين'],
  'All courses': ['Koorsii hunda', 'ሁሉም ኮርሶች', 'كل الدورات'],
  'All languages': ['Afaanota hunda', 'ሁሉም ቋንቋዎች', 'كل اللغات'],
  'All levels': ['Sadarkaalee hunda', 'ሁሉም ደረጃዎች', 'كل المستويات'],
  'Free': ['Bilisaan', 'ነፃ', 'مجاني'],
  'Enroll now': ['Amma galmaa’i', 'አሁን ይመዝገቡ', 'سجّل الآن'],
  'View all': ['Hunda ilaali', 'ሁሉንም ይመልከቱ', 'عرض الكل'],
  'View course': ['Koorsii ilaali', 'ኮርሱን ይመልከቱ', 'عرض الدورة'],
  'Browse courses': ['Koorsiiwwan sakatta’i', 'ኮርሶችን ያስሱ', 'تصفح الدورات'],
  'Explore by subject': ['Mataduree irratti hundaa’uun sakatta’i', 'በትምህርት ይፈልጉ', 'استكشف حسب المادة'],
  'Choose a direction. Start where you are.': ['Karaa filadhu. Jirtu irraa jalqabi.', 'አቅጣጫ ይምረጡ። ካሉበት ይጀምሩ።', 'اختر مسارك وابدأ من مكانك'],
  'Programs and subjects': ['Sagantaalee fi matadureewwan', 'ፕሮግራሞች እና ትምህርቶች', 'البرامج والمواد'],
  'Build practical skills. Learn a language.': ['Dandeettii hojii ijaaradhu. Afaan baradhu.', 'ተግባራዊ ክህሎት ይገንቡ። ቋንቋ ይማሩ።', 'طوّر مهارات عملية وتعلّم لغة'],
  'Learn to communicate': ['Walqunnamuu baradhu', 'መግባባት ይማሩ', 'تعلّم التواصل'],
  'Meet the instructors': ['Barsiisota keenya waliin wal baraa', 'መምህራንን ያግኙ', 'تعرّف على المعلمين'],
  'Learn from people who know their craft.': ['Namoota hojii isaanii beekan irraa baradhu.', 'ሙያቸውን ከሚያውቁ ሰዎች ይማሩ።', 'تعلّم من خبراء في مجالهم'],
  'Video lessons': ['Barnoota viidiyoo', 'የቪዲዮ ትምህርቶች', 'دروس الفيديو'],
  'Useful materials': ['Meeshaalee barnootaa faayidaa qaban', 'ጠቃሚ ቁሳቁሶች', 'مواد تعليمية مفيدة'],
  'Live classrooms': ['Kutaa barnootaa kallattiin', 'ቀጥታ የትምህርት ክፍሎች', 'فصول مباشرة'],
  'Track your progress': ['Guddina kee hordofi', 'እድገትዎን ይከታተሉ', 'تابع تقدمك'],
  'Assignments & exams': ['Hojii manaa fi qormaata', 'የቤት ስራዎች እና ፈተናዎች', 'الواجبات والاختبارات'],
  'Announcements': ['Beeksisawwan', 'ማስታወቂያዎች', 'الإعلانات'],
  'Learning resources': ['Meeshaalee barnootaa', 'የመማሪያ ሀብቶች', 'مصادر التعلم'],
  'Why choose DaloOnline?': ['Maaliif DaloOnline filatta?', 'ለምን DaloOnline ይመርጣሉ?', 'لماذا تختار DaloOnline؟'],
  'Learn almost anything': ['Waan hunda jechuun ni danda’ama baradhu', 'ማንኛውንም ነገር ይማሩ', 'تعلّم أي شيء تقريبًا'],
  'Expert teachers': ['Barsiisota ogeeyyii', 'ባለሙያ መምህራን', 'معلمون خبراء'],
  'Flexible learning': ['Barumsa yeroo siif mijatu', 'ተለዋዋጭ ትምህርት', 'تعلّم مرن'],
  'Student': ['Barataa', 'ተማሪ', 'طالب'],
  'Teacher': ['Barsiisaa', 'መምህር', 'معلم'],
  'Admin': ['Bulchaa', 'አስተዳዳሪ', 'مسؤول'],
  'Overview': ['Cuunfaa', 'አጠቃላይ እይታ', 'نظرة عامة'],
  'Workspace': ['Iddoo hojii', 'የስራ ቦታ', 'مساحة العمل'],
  'Classrooms': ['Kutaa barnootaa', 'የትምህርት ክፍሎች', 'الفصول الدراسية'],
  'Support': ['Gargaarsa', 'ድጋፍ', 'الدعم'],
  'Approvals': ['Mirkaneessawwan', 'ማጽደቂያዎች', 'الموافقات'],
  'Payments': ['Kaffaltiiwwan', 'ክፍያዎች', 'المدفوعات'],
  'People and access': ['Namootaa fi hayyama', 'ሰዎች እና ፈቃድ', 'الأشخاص والصلاحيات'],
  'Learning': ['Barumsa', 'ትምህርት', 'التعلم'],
  'Create': ['Uumi', 'ፍጠር', 'إنشاء'],
  'Apply to teach': ['Barsiisuuf iyyadhu', 'ለማስተማር ያመልክቱ', 'قدّم طلبًا للتدريس'],
  'Public lounge': ['Marii waliigalaa', 'የህዝብ ውይይት', 'الدردشة العامة'],
  'View website': ['Marsariitii ilaali', 'ድረ-ገጹን ይመልከቱ', 'عرض الموقع'],
  'Sign out': ['Ba’i', 'ውጣ', 'تسجيل الخروج'],
  'Email address': ['Teessoo imeelii', 'የኢሜይል አድራሻ', 'عنوان البريد الإلكتروني'],
  'Password': ['Jecha icciitii', 'የይለፍ ቃል', 'كلمة المرور'],
  'Full name': ['Maqaa guutuu', 'ሙሉ ስም', 'الاسم الكامل'],
  'Country': ['Biyya', 'አገር', 'الدولة'],
  'Language': ['Afaan', 'ቋንቋ', 'اللغة'],
  'Preferred language': ['Afaan filatamaa', 'የሚመረጥ ቋንቋ', 'اللغة المفضلة'],
  'Your name': ['Maqaa kee', 'ስምዎ', 'اسمك'],
  'Forgot password?': ['Jecha icciitii dagatte?', 'የይለፍ ቃል ረሱ?', 'هل نسيت كلمة المرور؟'],
  'Please wait…': ['Mee eegaa…', 'እባክዎ ይጠብቁ…', 'يرجى الانتظار…'],
  'Back to Dalo': ['Gara Dalootti deebi’i', 'ወደ ዳሎ ተመለስ', 'العودة إلى دالو'],
  'Save profile changes': ['Jijjiirama piroofaayilii olkaa’i', 'የመገለጫ ለውጦችን አስቀምጥ', 'حفظ تغييرات الملف الشخصي'],
  'Upload a photo': ['Suuraa olkaa’i', 'ፎቶ ይጫኑ', 'ارفع صورة'],
  'Choose another photo': ['Suuraa biraa filadhu', 'ሌላ ፎቶ ይምረጡ', 'اختر صورة أخرى'],
  'Remove photo': ['Suuraa haqi', 'ፎቶውን አስወግድ', 'إزالة الصورة'],
  'Full Stack Development': ['Misooma Full Stack', 'ሙሉ ስታክ ልማት', 'تطوير الويب المتكامل'],
  'Python Programming': ['Sagantaa Python', 'የPython ፕሮግራሚንግ', 'برمجة بايثون'],
  'English': ['Ingiliffa', 'እንግሊዝኛ', 'الإنجليزية'],
  'Afaan Oromo': ['Afaan Oromoo', 'ኦሮምኛ', 'الأورومو'],
  'Amharic': ['Amaariffa', 'አማርኛ', 'الأمهرية'],
  'Arabic': ['Afaan Arabaa', 'ዓረብኛ', 'العربية'],
};

const languageIndex = { 'Afaan Oromo': 0, Amharic: 1, Arabic: 2 };

export function translateText(value, language) {
  const index = languageIndex[language];
  if (index === undefined || typeof value !== 'string') return value;
  const leading = value.match(/^\s*/)?.[0] || '';
  const trailing = value.match(/\s*$/)?.[0] || '';
  const core = value.slice(leading.length, value.length - trailing.length || undefined);
  const translated = words[core]?.[index];
  return translated ? `${leading}${translated}${trailing}` : value;
}

const localizedText = new Map();
const localizedAttributes = new WeakMap();
let activeLanguage = 'English';
let localizationObserver;

function translateNode(node) {
  const prior = localizedText.get(node);
  const original = prior && node.nodeValue === prior.translated ? prior.original : node.nodeValue;
  const translated = translateText(original, activeLanguage);
  if (translated !== node.nodeValue) node.nodeValue = translated;
  localizedText.set(node, { original, translated });
}

function translateElement(element) {
  for (const child of element.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) translateNode(child);
    else if (child.nodeType === Node.ELEMENT_NODE && !child.matches('script,style,noscript,svg,code,pre,[contenteditable="true"]')) translateElement(child);
  }
  const names = ['placeholder', 'title', 'aria-label', 'alt'];
  let originals = localizedAttributes.get(element);
  if (!originals) { originals = new Map(); localizedAttributes.set(element, originals); }
  for (const name of names) {
    if (!element.hasAttribute(name)) continue;
    const current = element.getAttribute(name);
    const prior = originals.get(name);
    const original = prior && current === prior.translated ? prior.original : current;
    const translated = translateText(original, activeLanguage);
    if (translated !== current) element.setAttribute(name, translated);
    originals.set(name, { original, translated });
  }
}

function refreshLanguage() {
  activeLanguage = localStorage.getItem('dalo_language') || 'English';
  document.documentElement.lang = ({ English: 'en', 'Afaan Oromo': 'om', Amharic: 'am', Arabic: 'ar' })[activeLanguage] || 'en';
  document.documentElement.dir = activeLanguage === 'Arabic' ? 'rtl' : 'ltr';
  for (const [node, record] of localizedText) {
    if (!node.isConnected) { localizedText.delete(node); continue; }
    if (node.nodeValue !== record.original) node.nodeValue = record.original;
  }
  translateElement(document.body);
}

export function initializeLocalization() {
  localizationObserver?.disconnect();
  refreshLanguage();
  localizationObserver = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') translateNode(record.target);
      for (const node of record.addedNodes || []) if (node.nodeType === Node.ELEMENT_NODE) translateElement(node);
      if (record.type === 'attributes') translateElement(record.target);
    }
  });
  localizationObserver.observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label', 'alt'] });
  window.addEventListener('dalo-language-change', refreshLanguage);
}
