(function(){'use strict';
const staff=['administrator','researcher','reviewer','approver'];
const modules=[
['dashboard','لوحة القيادة','Dashboard','dashboard','متابعة الحصر والتوثيق والمهام حسب صلاحيات الحساب.','Follow inventory, documentation and permitted tasks.','/analytics'],
['registry','السجل الوطني','National registry','registry','استكشف البطاقات وابحث في الأسماء والرموز والمجالات.','Find inventory cards by name, identifier and domain.','/elements'],
['classification','دليل التصنيف الهرمي','Classification directory','classification','تصفح مجالات A/B/C/D/H والفئات والرموز التاريخية.','Explore A/B/C/D/H domains, categories and historical codes.','/schema'],
['coding','الترميز التلقائي','Automatic coding','coding','رموز تصنيف محفوظة وهوية وطنية مستقلة عن التصنيف.','Permanent classification history and separate national identity.','/elements'],
['inventory','بطاقات الحصر الرقمية','Digital inventory','inventory','حصر تشاركي موثق مع المجتمع والموافقة والمراجع.','Document communities, consent, safeguarding and sources.','/elements'],
['bearers','الحاملون والممارسون','Bearers and practitioners','linked','راجع بيانات الحاملين المرتبطة بالبطاقات المصرح لك بقراءتها.','Review bearer information linked to authorized inventory cards.','/elements'],
['experts','الباحثون والخبراء','Researchers and experts','linked','راجع الباحث وفريق التوثيق كما وردا في بطاقات الحصر.','Review researcher and documentation-team information from cards.','/elements'],
['organizations','المؤسسات والمنظمات المجتمعية','Institutions and communities','linked','استعرض الجهات والمجتمعات المرتبطة بالعناصر الموثقة.','Explore organizations and communities linked to documented elements.','/elements'],
['atlas','الأطلس التراثي','Heritage atlas','atlas','مواقع الممارسة الموثقة وفلاتر البلدية والمجال والصون.','Documented practice locations, municipalities and domains.','/geojson'],
['images','أرشيف الصور','Image archive','media','صور أصلية ومصغرات مع بيانات المصدر والحقوق.','Original images and thumbnails with provenance and rights.','/elements/{id}/media'],
['videos','أرشيف الفيديو','Video archive','media','تسجيلات مرئية مرتبطة بالعناصر مع ضوابط الإتاحة.','Video recordings linked to inventory and publication permissions.','/elements/{id}/media'],
['audio','التاريخ الشفهي والأرشيف الصوتي','Oral history and audio','media','تسجيلات صوتية وتعليقات وتفريغ نصي عند توفره.','Audio recordings, captions and transcripts when documented.','/elements/{id}/media'],
['documents','الوثائق والمراجع العلمية','Documents and references','references','مصادر مؤرشفة ووثائق ومراجع علمية مرتبطة بالبطاقات.','Archived documents and scientific references linked to cards.','/elements'],
['safeguarding','الصون والحيوية','Safeguarding','safeguarding','الحالة الحالية والمخاطر والتدابير القائمة والمقترحة.','Viability, threats, existing and proposed safeguarding.','/elements'],
['workflow','المراجعة العلمية والاعتماد','Review and approval','workflow','قوائم العمل والمراجعة المستقلة والاعتماد والنشر والسحب.','Independent review, approval, publication and withdrawal.','/elements/{id}/workflow'],
['governance','جودة البيانات والحوكمة','Data quality and governance','governance','راجع الحقول والتعارضات والتكرار وسلامة البيانات.','Review completeness, conflicts, duplicates and data integrity.','/integrity'],
['statistics','الإحصاءات والمؤشرات','Statistics and indicators','statistics','مؤشرات فعلية من قاعدة البيانات ضمن نطاق البحث والصلاحية.','Actual database metrics within the current filters and permissions.','/analytics'],
['reports','التقارير والطباعة','Reports and printing','reports','تقارير قابلة للطباعة وتصدير البيانات المتاحة للحساب.','Print and export data available to your account.','/export.json'],
['guide','دليل الاستخدام الإلكتروني','Electronic user guide','guide','إرشادات مترابطة للحصر والتصنيف والمراجعة والإتاحة.','Connected guidance for inventory, review and publication.',null],
['users','المستخدمون والأدوار والأمن','Users, roles and security','users','عرض الحسابات والصلاحيات دون تعديلها في مرحلة القبول.','Inspect accounts and permissions without changing them during acceptance.','/users'],
['settings','إعدادات النظام','System settings','settings','تفضيلات العرض وحالة الاتصال ومقترحات السياسات المؤسسية.','Display preferences, connection status and proposed policies.','/schema']
].map((m,i)=>({id:m[0],number:String(i+1).padStart(2,'0'),ar:m[1],en:m[2],kind:m[3],description:[m[4],m[5]],api:m[6],roles:m[0]==='users'?['administrator']:staff,
state:['bearers','experts','organizations'].includes(m[0])?'derived':m[0]==='settings'?'mixed':'existing'}));
const publicModules=['dashboard','registry','classification','atlas','images','videos','audio','documents','safeguarding','statistics','reports','guide'];
const roles={administrator:['مدير النظام','System administrator'],researcher:['الباحث','Researcher'],reviewer:['المراجع العلمي','Scientific reviewer'],approver:['المعتمد','Approver'],public:['زائر البوابة','Public visitor']};
const domains={A:['التقاليد وأشكال التعبير الشفهي','Oral traditions and expressions'],B:['فنون الأداء','Performing arts'],C:['الممارسات الاجتماعية والطقوس والاحتفالات','Social practices, rituals and festive events'],D:['المعارف والممارسات المتعلقة بالطبيعة والكون','Knowledge and practices concerning nature and the universe'],H:['المهارات الحرفية التقليدية','Traditional craftsmanship']};
const previews={
classification:[['code','الرمز الحالي أو المقترح','Existing or proposed code'],['parent','الفرع الأعلى','Parent branch'],['nameAr','التسمية العربية','Arabic label'],['nameEn','التسمية الإنجليزية المعتمدة','Approved English label'],['evidence','المرجع العلمي وسبب الاقتراح','Scientific reference and rationale']],
bearers:[['personName','الاسم المصرح بتوثيقه','Name approved for documentation'],['practice','الممارسة ودور الحامل','Practice and bearer role'],['community','المجتمع المعني','Community'],['consent','مرجع الموافقة والقيود','Consent reference and restrictions']],
experts:[['name','الاسم','Name'],['specialty','التخصص والخبرة','Specialty and experience'],['institution','الجهة','Institution'],['scope','نطاق التكليف والموافقة','Assignment and consent scope']],
organizations:[['name','اسم المؤسسة أو المنظمة','Institution or organization name'],['kind','نوع الجهة','Organization type'],['municipality','البلدية','Municipality'],['relationship','علاقتها بالعناصر والمجتمع','Relationship to elements and communities']],
settings:[['retention','سياسة الاحتفاظ المقترحة','Proposed retention policy'],['backup','دورية النسخ المقترحة','Proposed backup schedule'],['review','دورية المراجعة المقترحة','Proposed review interval']]
};
const priorities={administrator:['dashboard','governance','users','registry','statistics'],researcher:['dashboard','inventory','registry','images','audio'],reviewer:['dashboard','workflow','governance','documents','classification'],approver:['dashboard','workflow','reports','statistics','registry'],public:['dashboard','registry','classification','atlas','images']};
window.V14Config=Object.freeze({modules,publicModules,roles,domains,previews,priorities,version:'1.4'});
})();
