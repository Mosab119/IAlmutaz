-- ============================================================================
-- Prof. Ibrahim Al-Mutaz — Academic Site
-- Supabase / Postgres schema, RLS policies, and placeholder seed data.
-- Run this file in the Supabase SQL editor.
-- ============================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------

create table if not exists publications (
  id uuid primary key default gen_random_uuid(),
  title_ar text,
  title_en text not null,
  authors text[] not null,
  abstract_ar text,
  abstract_en text,
  journal text,
  conference text,
  year int not null,
  doi text,
  pdf_url text,
  type text check (type in ('journal','conference','preprint','book_chapter')),
  keywords text[],
  bibtex text,
  citations_count int default 0,
  is_featured boolean default false,
  created_at timestamptz default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_ar text,
  title_en text not null,
  description_ar text,
  description_en text,
  status text check (status in ('ongoing','completed','planned')),
  funding_source text,
  start_date date,
  end_date date,
  team_members text[],
  is_featured boolean default false,
  created_at timestamptz default now()
);

create table if not exists achievements (
  id uuid primary key default gen_random_uuid(),
  title_ar text,
  title_en text not null,
  organization text,
  year int,
  description_ar text,
  description_en text,
  category text check (category in ('award','grant','membership','talk','other')),
  created_at timestamptz default now()
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_ar text,
  title_en text not null,
  content_ar text,
  content_en text,
  excerpt_ar text,
  excerpt_en text,
  cover_image text,
  tags text[],
  published boolean default false,
  published_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text,
  subject text,
  message text,
  created_at timestamptz default now()
);

-- Single-row profile (content for hero, about, contact)
create table if not exists profile (
  id int primary key default 1,
  full_name_en text not null,
  full_name_ar text,
  title_en text,
  title_ar text,
  affiliation_en text,
  affiliation_ar text,
  short_bio_en text,
  short_bio_ar text,
  bio_en text,
  bio_ar text,
  photo_url text,
  cv_url text,
  stats_publications int default 0,
  stats_citations int default 0,
  stats_projects int default 0,
  timeline jsonb default '[]'::jsonb,
  skills text[] default '{}',
  social jsonb default '{}'::jsonb,
  email text,
  phone text,
  office_address_en text,
  office_address_ar text,
  updated_at timestamptz default now(),
  constraint profile_singleton check (id = 1)
);

-- ----------------------------------------------------------------------------
-- RLS
-- ----------------------------------------------------------------------------

alter table publications enable row level security;
alter table projects enable row level security;
alter table achievements enable row level security;
alter table posts enable row level security;
alter table contact_submissions enable row level security;
alter table profile enable row level security;

-- Helper: is the current user the admin?
create or replace function is_admin() returns boolean
language sql stable security definer as $$
  select coalesce(
    (select auth.jwt() ->> 'email' = current_setting('app.admin_email', true)),
    false
  );
$$;

-- NOTE: the function above reads a GUC. In practice Supabase projects typically
-- gate admin via the email claim directly. We use a simpler policy below that
-- checks the JWT email against the value stored in the `profile.email` row.

-- Public read
create policy "public read publications" on publications for select using (true);
create policy "public read projects"     on projects     for select using (true);
create policy "public read achievements" on achievements for select using (true);
create policy "public read posts"        on posts        for select using (published = true);
create policy "public read profile"      on profile      for select using (true);

-- Admin writes (authenticated user whose email matches profile.email)
create policy "admin write publications" on publications for all
  using (auth.jwt() ->> 'email' = (select email from profile where id = 1))
  with check (auth.jwt() ->> 'email' = (select email from profile where id = 1));

create policy "admin write projects" on projects for all
  using (auth.jwt() ->> 'email' = (select email from profile where id = 1))
  with check (auth.jwt() ->> 'email' = (select email from profile where id = 1));

create policy "admin write achievements" on achievements for all
  using (auth.jwt() ->> 'email' = (select email from profile where id = 1))
  with check (auth.jwt() ->> 'email' = (select email from profile where id = 1));

create policy "admin write posts" on posts for all
  using (auth.jwt() ->> 'email' = (select email from profile where id = 1))
  with check (auth.jwt() ->> 'email' = (select email from profile where id = 1));

create policy "admin all posts select" on posts for select
  using (auth.jwt() ->> 'email' = (select email from profile where id = 1));

create policy "admin write profile" on profile for all
  using (auth.jwt() ->> 'email' = (select email from profile where id = 1))
  with check (auth.jwt() ->> 'email' = (select email from profile where id = 1));

-- Contact submissions: anon may insert; only admin may read
create policy "anyone insert contact" on contact_submissions for insert
  with check (true);
create policy "admin read contact" on contact_submissions for select
  using (auth.jwt() ->> 'email' = (select email from profile where id = 1));

-- ----------------------------------------------------------------------------
-- Seed data — Prof. Ibrahim Al-Mutaz placeholders
-- ----------------------------------------------------------------------------

insert into profile (
  id, full_name_en, full_name_ar, title_en, title_ar,
  affiliation_en, affiliation_ar, short_bio_en, short_bio_ar,
  bio_en, bio_ar, photo_url, cv_url,
  stats_publications, stats_citations, stats_projects,
  timeline, skills, social, email, phone,
  office_address_en, office_address_ar
) values (
  1,
  'Prof. Ibrahim S. Al-Mutaz',
  'أ.د. إبراهيم بن سليمان المعتاز',
  'Professor of Chemical Engineering',
  'أستاذ الهندسة الكيميائية',
  'King Saud University, Riyadh',
  'جامعة الملك سعود، الرياض',
  'Researcher in desalination, water treatment, and process systems engineering with more than three decades of academic experience.',
  'باحث في تحلية المياه ومعالجتها وهندسة نظم العمليات، تزيد خبرته الأكاديمية عن ثلاثة عقود.',
  'Prof. Ibrahim Al-Mutaz is Professor of Chemical Engineering at King Saud University. His research spans thermal and membrane desalination, water and wastewater treatment, hybrid power-desalination systems, and process modeling & optimization. He has authored more than one hundred peer-reviewed publications and supervised numerous graduate theses.',
  'أ.د. إبراهيم المعتاز أستاذ الهندسة الكيميائية بجامعة الملك سعود. تتنوع اهتماماته البحثية في مجالات التحلية الحرارية والغشائية، ومعالجة المياه ومياه الصرف الصحي، وأنظمة التوليد الهجين، ونمذجة وتحسين العمليات. نشر أكثر من مئة بحث محكم وأشرف على العديد من الرسائل العلمية.',
  '/images/profile-placeholder.jpg',
  '/cv/ibrahim-almutaz-cv.pdf',
  120, 3400, 12,
  '[
    {"type":"education","title_en":"Ph.D. Chemical Engineering","title_ar":"دكتوراه الهندسة الكيميائية","organization":"University of Waterloo, Canada","year":"1986"},
    {"type":"education","title_en":"M.Sc. Chemical Engineering","title_ar":"ماجستير الهندسة الكيميائية","organization":"King Saud University","year":"1982"},
    {"type":"education","title_en":"B.Sc. Chemical Engineering","title_ar":"بكالوريوس الهندسة الكيميائية","organization":"King Saud University","year":"1979"},
    {"type":"position","title_en":"Professor","title_ar":"أستاذ","organization":"King Saud University — Dept. of Chemical Engineering","year":"2000 — Present"},
    {"type":"position","title_en":"Associate Professor","title_ar":"أستاذ مشارك","organization":"King Saud University","year":"1992 — 2000"},
    {"type":"affiliation","title_en":"Member, International Desalination Association","title_ar":"عضو، الجمعية الدولية للتحلية","organization":"IDA","year":"1990 — Present"}
  ]'::jsonb,
  array['Thermal Desalination','Reverse Osmosis','Water Treatment','Process Modeling','Hybrid Power-Desalination','Membrane Processes','Energy Optimization','Sustainability'],
  '{
    "scholar":"https://scholar.google.com/",
    "orcid":"https://orcid.org/0000-0000-0000-0000",
    "researchgate":"https://www.researchgate.net/",
    "linkedin":"https://www.linkedin.com/",
    "twitter":"https://x.com/",
    "github":""
  }'::jsonb,
  'ismosab3@gmail.com',
  '+966 11 000 0000',
  'Department of Chemical Engineering, College of Engineering, King Saud University, P.O. Box 800, Riyadh 11421, Saudi Arabia',
  'قسم الهندسة الكيميائية، كلية الهندسة، جامعة الملك سعود، ص.ب. ٨٠٠، الرياض ١١٤٢١، المملكة العربية السعودية'
) on conflict (id) do nothing;

insert into publications (title_en, title_ar, authors, abstract_en, abstract_ar, journal, year, doi, type, keywords, bibtex, citations_count, is_featured) values
('Performance of reverse osmosis desalination plants in the Arabian Gulf',
 'أداء محطات التحلية بالتناضح العكسي في الخليج العربي',
 array['I. S. Al-Mutaz','A. M. Al-Ghamdi'],
 'A comparative study of operational performance, fouling behavior, and recovery optimization of large-scale RO plants across the Gulf region over a five-year period.',
 'دراسة مقارنة للأداء التشغيلي وسلوك الانسداد وتحسين الاسترداد لمحطات التناضح العكسي كبيرة الحجم في منطقة الخليج على مدى خمس سنوات.',
 'Desalination', 2015, '10.1016/j.desal.2015.00001', 'journal',
 array['reverse osmosis','desalination','fouling','arabian gulf'],
 '@article{almutaz2015ro,
  title={Performance of reverse osmosis desalination plants in the Arabian Gulf},
  author={Al-Mutaz, I. S. and Al-Ghamdi, A. M.},
  journal={Desalination},
  year={2015},
  doi={10.1016/j.desal.2015.00001}
}', 180, true),

('Hybrid MSF-RO desalination: A techno-economic review',
 'تحلية هجينة بالتبخير الومضي متعدد المراحل والتناضح العكسي: مراجعة تقنية اقتصادية',
 array['I. S. Al-Mutaz'],
 'This review evaluates the technical and economic trade-offs of coupling multi-stage flash with reverse osmosis in large desalination plants.',
 'تقييم للمفاضلات التقنية والاقتصادية لربط تقنية التبخير الومضي متعدد المراحل بالتناضح العكسي في محطات التحلية الكبيرة.',
 'Desalination and Water Treatment', 2014, '10.1080/19443994.2014.00002', 'journal',
 array['MSF','RO','hybrid','techno-economic'],
 '@article{almutaz2014hybrid,
  title={Hybrid MSF-RO desalination: A techno-economic review},
  author={Al-Mutaz, I. S.},
  journal={Desalination and Water Treatment},
  year={2014}
}', 240, true),

('Modeling of multi-effect distillation plants with thermal vapor compression',
 'نمذجة محطات التقطير متعدد التأثير باستخدام ضغط البخار الحراري',
 array['I. S. Al-Mutaz','M. A. Ettouney'],
 'A steady-state mathematical model for MED-TVC plants validated against industrial data.',
 'نموذج رياضي للحالة المستقرة لمحطات التقطير متعدد التأثير مع ضغط البخار الحراري تم التحقق منه ضد بيانات صناعية.',
 'Desalination', 2013, '10.1016/j.desal.2013.00003', 'journal',
 array['MED','TVC','process modeling'],
 '@article{almutaz2013med,
  title={Modeling of multi-effect distillation plants with thermal vapor compression},
  author={Al-Mutaz, I. S. and Ettouney, M. A.},
  journal={Desalination},
  year={2013}
}', 310, true),

('Energy requirements in thermal desalination processes',
 'متطلبات الطاقة في عمليات التحلية الحرارية',
 array['I. S. Al-Mutaz'],
 'Quantitative comparison of specific energy consumption across MSF, MED and RO.',
 'مقارنة كمية لاستهلاك الطاقة النوعي بين تقنيات التبخير الومضي والتقطير متعدد التأثير والتناضح العكسي.',
 'Applied Thermal Engineering', 2012, '10.1016/j.applthermaleng.2012.00004', 'journal',
 array['energy','desalination','SEC'],
 '@article{almutaz2012energy, title={Energy requirements in thermal desalination processes}, author={Al-Mutaz, I. S.}, journal={Applied Thermal Engineering}, year={2012}}',
 140, false),

('Scale formation in thermal desalination: Mechanisms and control',
 'تكوين القشور في التحلية الحرارية: الآليات والتحكم',
 array['I. S. Al-Mutaz','K. Al-Rashidi'],
 'Review of scaling mechanisms (CaCO3, CaSO4) and antiscalant strategies for high-temperature desalination.',
 'مراجعة لآليات تكوّن القشور (كربونات وكبريتات الكالسيوم) واستراتيجيات مضادات القشور في التحلية عالية الحرارة.',
 'Desalination', 2011, '10.1016/j.desal.2011.00005', 'journal',
 array['scaling','antiscalant','thermal desalination'],
 '@article{almutaz2011scale, title={Scale formation in thermal desalination}, author={Al-Mutaz, I. S. and Al-Rashidi, K.}, journal={Desalination}, year={2011}}',
 95, false),

('Co-generation power-desalination plants: Sizing methodology',
 'محطات التوليد المشترك للطاقة والتحلية: منهجية التصميم',
 array['I. S. Al-Mutaz'],
 'Methodology for sizing combined power and desalination plants considering water-to-power ratio.',
 'منهجية لتحديد حجم محطات التوليد المشترك للطاقة والتحلية مع اعتبار نسبة المياه إلى الطاقة.',
 null, 2010, '10.1000/conf.2010.00006', 'conference',
 array['cogeneration','power','desalination','sizing'],
 '@inproceedings{almutaz2010cogen, title={Co-generation power-desalination plants: Sizing methodology}, author={Al-Mutaz, I. S.}, booktitle={Proc. IDA World Congress}, year={2010}}',
 55, false),

('Solar-assisted multi-stage flash desalination',
 'التحلية بالتبخير الومضي متعدد المراحل المدعومة بالطاقة الشمسية',
 array['I. S. Al-Mutaz','S. Al-Saleh'],
 'Feasibility and performance of integrating concentrated solar thermal with MSF plants.',
 'جدوى وأداء دمج الطاقة الشمسية الحرارية المركزة مع محطات التبخير الومضي متعدد المراحل.',
 'Renewable Energy', 2016, '10.1016/j.renene.2016.00007', 'journal',
 array['solar','MSF','renewable','hybrid'],
 '@article{almutaz2016solar, title={Solar-assisted multi-stage flash desalination}, author={Al-Mutaz, I. S. and Al-Saleh, S.}, journal={Renewable Energy}, year={2016}}',
 78, false),

('Membrane fouling in brackish water desalination',
 'انسداد الأغشية في تحلية المياه المالحة',
 array['I. S. Al-Mutaz','F. Al-Harbi'],
 'Laboratory and pilot study of fouling mechanisms in brackish water RO modules.',
 'دراسة معملية وتجريبية لآليات الانسداد في وحدات التناضح العكسي لتحلية المياه المالحة.',
 'Journal of Membrane Science', 2018, '10.1016/j.memsci.2018.00008', 'journal',
 array['membrane','fouling','brackish','RO'],
 '@article{almutaz2018foul, title={Membrane fouling in brackish water desalination}, author={Al-Mutaz, I. S. and Al-Harbi, F.}, journal={Journal of Membrane Science}, year={2018}}',
 65, false),

('Chapter 7: Desalination in the Arabian Peninsula',
 'الفصل ٧: التحلية في شبه الجزيرة العربية',
 array['I. S. Al-Mutaz'],
 'Book chapter reviewing the history, capacity, and outlook of desalination in the Arabian Peninsula.',
 'فصل كتاب يستعرض تاريخ وسعة وآفاق التحلية في شبه الجزيرة العربية.',
 null, 2019, null, 'book_chapter',
 array['desalination','history','arabian peninsula'],
 '@incollection{almutaz2019chap, title={Desalination in the Arabian Peninsula}, author={Al-Mutaz, I. S.}, booktitle={Handbook of Water Desalination}, year={2019}}',
 30, false),

('Optimization of RO recovery using genetic algorithms',
 'تحسين استرداد التناضح العكسي باستخدام الخوارزميات الجينية',
 array['I. S. Al-Mutaz','H. Al-Qahtani'],
 'Application of genetic algorithms to optimize recovery and energy in seawater RO plants.',
 'تطبيق الخوارزميات الجينية لتحسين الاسترداد والطاقة في محطات التناضح العكسي للمياه البحرية.',
 'Computers & Chemical Engineering', 2020, '10.1016/j.compchemeng.2020.00010', 'journal',
 array['optimization','genetic algorithm','RO','recovery'],
 '@article{almutaz2020opt, title={Optimization of RO recovery using genetic algorithms}, author={Al-Mutaz, I. S. and Al-Qahtani, H.}, journal={Computers \& Chemical Engineering}, year={2020}}',
 42, false);

insert into projects (slug, title_en, title_ar, description_en, description_ar, status, funding_source, start_date, end_date, team_members, is_featured) values
('hybrid-solar-desalination',
 'Hybrid Solar Desalination Pilot',
 'محطة تجريبية للتحلية الشمسية الهجينة',
 'Design, build and operate a 100 m³/day pilot coupling CSP thermal with MED technology.',
 'تصميم وبناء وتشغيل محطة تجريبية بسعة ١٠٠ م³/يوم تربط الطاقة الشمسية الحرارية المركزة بتقنية التقطير متعدد التأثير.',
 'ongoing', 'KACST', '2023-06-01', null,
 array['I. S. Al-Mutaz','Research Assistant A','Research Assistant B'], true),
('ro-fouling-monitoring',
 'Real-time RO Fouling Monitoring',
 'مراقبة انسداد التناضح العكسي في الزمن الحقيقي',
 'Sensor + ML framework for early detection of membrane fouling in seawater RO plants.',
 'إطار عمل يعتمد على الاستشعار وتعلم الآلة للكشف المبكر عن انسداد الأغشية في محطات التناضح العكسي البحرية.',
 'ongoing', 'KSU Deanship of Scientific Research', '2024-01-15', null,
 array['I. S. Al-Mutaz','PhD Student'], true),
('msf-optimization',
 'MSF Plant Optimization Study',
 'دراسة تحسين محطات التبخير الومضي',
 'Retrofit optimization of existing MSF plants to reduce specific energy consumption.',
 'تحسين المحطات القائمة للتبخير الومضي متعدد المراحل لخفض استهلاك الطاقة النوعي.',
 'completed', 'SWCC', '2019-03-01', '2022-02-28',
 array['I. S. Al-Mutaz','Industry Partner Team'], false),
('zero-liquid-discharge',
 'Zero Liquid Discharge for Industrial Effluent',
 'التصريف السائل الصفري للنفايات الصناعية',
 'Feasibility of ZLD systems for petrochemical effluent in Saudi Arabia.',
 'جدوى أنظمة التصريف السائل الصفري لمياه الصرف البتروكيماوية في المملكة العربية السعودية.',
 'planned', 'Saudi Aramco R&D', '2026-01-01', null,
 array['I. S. Al-Mutaz'], false);

insert into achievements (title_en, title_ar, organization, year, description_en, description_ar, category) values
('King Abdulaziz Prize for Excellence in Scientific Research',
 'جائزة الملك عبدالعزيز للتميز في البحث العلمي',
 'KACST', 2016,
 'Awarded for cumulative contributions to desalination research.',
 'ممنوحة تقديرًا للإسهامات التراكمية في أبحاث التحلية.', 'award'),
('IDA Fellow',
 'زمالة الجمعية الدولية للتحلية',
 'International Desalination Association', 2018,
 'Honorary fellowship for lifetime contributions to the field.',
 'زمالة فخرية عن الإسهامات الممتدة في المجال.', 'membership'),
('KSU Distinguished Researcher Award',
 'جائزة الباحث المتميز بجامعة الملك سعود',
 'King Saud University', 2019,
 'Recognition of outstanding research output within the university.',
 'تقدير للإنتاج البحثي المتميز داخل الجامعة.', 'award'),
('Keynote: World Desalination Congress',
 'كلمة رئيسية: المؤتمر العالمي للتحلية',
 'IDA', 2017,
 'Invited keynote on the future of hybrid desalination systems.',
 'كلمة رئيسية مدعوّة عن مستقبل أنظمة التحلية الهجينة.', 'talk'),
('NSF-KSU Research Grant',
 'منحة بحثية مشتركة NSF-KSU',
 'NSF / KSU', 2014,
 'Competitive grant for bilateral research on membrane processes.',
 'منحة تنافسية لأبحاث ثنائية في عمليات الأغشية.', 'grant'),
('Member, Editorial Board — Desalination Journal',
 'عضو هيئة تحرير مجلة Desalination',
 'Elsevier', 2010,
 'Ongoing editorial board membership.',
 'عضوية مستمرة في هيئة التحرير.', 'membership');

insert into posts (slug, title_en, title_ar, excerpt_en, excerpt_ar, content_en, content_ar, tags, published, published_at) values
('future-of-desalination-in-saudi-arabia',
 'The Future of Desalination in Saudi Arabia',
 'مستقبل التحلية في المملكة العربية السعودية',
 'A perspective on how renewable-powered desalination will reshape Saudi Arabia''s water sector by 2035.',
 'رؤية حول كيفية إعادة تشكيل التحلية المعتمدة على الطاقة المتجددة لقطاع المياه في المملكة بحلول ٢٠٣٥.',
 '## The landscape today\n\nSaudi Arabia is the single largest desalinated-water producer in the world. Most capacity is still thermal, but membrane share is growing fast.\n\n## What changes by 2035\n\n- PV-RO plants at utility scale\n- Hybrid CSP + MED in coastal clusters\n- Brine-mining byproducts as a revenue line\n\n## Policy implications\n\nVision 2030 targets require renewable integration beyond 50% of new desalination capacity.',
 '## المشهد الحالي\n\nتُعدّ المملكة أكبر منتج للمياه المحلاة في العالم. تبقى معظم السعة حرارية، لكن حصة الأغشية في نمو متسارع.\n\n## ما الذي يتغير بحلول ٢٠٣٥\n\n- محطات PV-RO بمقاييس مرافق\n- هجين CSP + MED في المجموعات الساحلية\n- تعدين المحلول الملحي كخط إيرادي\n\n## الأبعاد السياسية\n\nتستلزم أهداف رؤية ٢٠٣٠ دمج الطاقة المتجددة بما يتجاوز ٥٠٪ من السعة الجديدة.',
 array['desalination','policy','renewable'], true, now() - interval '14 days'),
('why-rejection-is-not-the-whole-story',
 'Why Membrane Rejection Is Not the Whole Story',
 'لماذا لا يُعدّ معدل رفض الأغشية القصةَ الكاملة',
 'Rejection matters, but fouling, flux stability and recovery tell you much more about long-term plant economics.',
 'الرفض مهم، لكن الانسداد واستقرار التدفق والاسترداد تقول أكثر عن اقتصاديات المحطة طويلة الأمد.',
 '## Beyond a single number\n\nVendors advertise 99.8% NaCl rejection. Operators care about the 15-year NPV.\n\n### What actually moves NPV\n\n1. Fouling rate\n2. Cleaning frequency\n3. Replacement schedule\n4. Energy per m³',
 '## ما وراء الرقم الواحد\n\nيعلن الموردون عن رفض كلوريد الصوديوم بنسبة ٩٩٫٨٪. بينما يهتم المشغلون بالقيمة الحالية الصافية لخمسة عشر عامًا.\n\n### ما يحرّك فعليًا القيمة الحالية الصافية\n\n1. معدل الانسداد\n2. تكرار التنظيف\n3. جدول الاستبدال\n4. الطاقة لكل متر مكعب',
 array['membranes','economics'], true, now() - interval '40 days'),
('teaching-process-design-in-2026',
 'Teaching Process Design in 2026',
 'تدريس تصميم العمليات في عام ٢٠٢٦',
 'How AI-assisted tools are changing the undergraduate process-design course.',
 'كيف تغيّر الأدوات المدعومة بالذكاء الاصطناعي مقرر تصميم العمليات للمرحلة الجامعية.',
 '## A new kind of capstone\n\nStudents no longer spend 80% of the semester on mass balances. They spend it on decisions.',
 '## نوع جديد من مشروع التخرج\n\nلم يعد الطلاب يقضون ٨٠٪ من الفصل على موازين الكتلة، بل على القرارات.',
 array['education','ai','curriculum'], true, now() - interval '3 days');
