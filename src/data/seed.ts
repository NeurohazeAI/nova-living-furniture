import type { Category, Product, Settings, L, Colour, StockStatus } from '../types';

/**
 * DEMO CONTENT. Every business detail, product, price, testimonial and contact detail in this file is fictional.
 * To customise the template for a client: replace this file's content (or edit everything in the admin dashboard).
 * `art:` image references are built-in illustrations; swap them for uploaded photos or https URLs.
 */

const DAY = 86_400_000;
const BASE = Date.UTC(2026, 10, 20);

const l = (en: string, ar: string): L => ({ en, ar });
const art = (kind: string, v: string, params: string) => `art:${kind}?v=${v}&${params}`;
const set = (kind: string, params: string, bg = 'ivory', roomParams = params) => [
  art(kind, 'studio', `${params}&bg=${bg}`),
  art(kind, 'room', roomParams),
  art(kind, 'detail', `${params}&bg=${bg}`),
];

export const CATEGORY_IDS = {
  sofas: 'cat-sofas',
  beds: 'cat-beds',
  dining: 'cat-dining',
  coffee: 'cat-coffee',
  chairs: 'cat-chairs',
  wardrobes: 'cat-wardrobes',
  outdoor: 'cat-outdoor',
  accessories: 'cat-accessories',
} as const;

export const seedCategories = (): Category[] => [
  { id: CATEGORY_IDS.sofas, slug: 'sofas', name: l('Sofas', 'الكنب'), image: art('sofa', 'studio', 'c=sage&w=oak&bg=ivory'), order: 0 },
  { id: CATEGORY_IDS.beds, slug: 'beds', name: l('Beds', 'الأسرّة'), image: art('bed', 'studio', 'c=oat&w=oak&bg=sand'), order: 1 },
  { id: CATEGORY_IDS.dining, slug: 'dining-sets', name: l('Dining Sets', 'أطقم السفرة'), image: art('dining', 'studio', 'c=olive&w=walnut&bg=stone'), order: 2 },
  { id: CATEGORY_IDS.coffee, slug: 'coffee-tables', name: l('Coffee & Side Tables', 'طاولات القهوة والطاولات الجانبية'), image: art('coffee', 'studio', 'bg=sage'), order: 3 },
  { id: CATEGORY_IDS.chairs, slug: 'chairs', name: l('Chairs', 'الكراسي'), image: art('chair', 'studio', 'c=terracotta&w=walnut&bg=ivory'), order: 4 },
  { id: CATEGORY_IDS.wardrobes, slug: 'wardrobes', name: l('Wardrobes & Storage', 'الخزائن والتخزين'), image: art('wardrobe', 'studio', 'w=oak&bg=stone'), order: 5 },
  { id: CATEGORY_IDS.outdoor, slug: 'outdoor-furniture', name: l('Outdoor Furniture', 'أثاث خارجي'), image: art('outdoor', 'room', 'c=sage'), order: 6 },
  { id: CATEGORY_IDS.accessories, slug: 'home-accessories', name: l('Home Accessories', 'إكسسوارات المنزل'), image: art('vases', 'studio', 'c=sage&bg=blush'), order: 7 },
];

const deliveryStandard = l(
  'Delivery across the UAE in 3 to 10 working days depending on the item and emirate. Placeholder terms: edit in the admin dashboard.',
  'التوصيل داخل الإمارات خلال 3 إلى 10 أيام عمل حسب القطعة والإمارة. شروط افتراضية يمكن تعديلها من لوحة التحكم.'
);
const deliveryMadeToOrder = l(
  'Made to order. Allow 4 to 6 weeks for production, then UAE delivery and placement. Placeholder terms.',
  'تُصنع حسب الطلب. يرجى انتظار 4 إلى 6 أسابيع للتصنيع ثم التوصيل والتركيب داخل الإمارات. شروط افتراضية.'
);
const careUpholstery = l(
  'Vacuum gently each week. Blot spills straight away with a clean, dry cloth. Professional upholstery cleaning is recommended.',
  'نظّف بالمكنسة برفق أسبوعياً. امسح أي انسكاب فوراً بقطعة قماش جافة ونظيفة. يُنصح بالتنظيف المهني للمفروشات.'
);
const careWood = l(
  'Dust with a soft dry cloth. Wipe spills quickly and use coasters. Avoid direct sunlight and harsh chemical cleaners.',
  'امسح الغبار بقطعة قماش ناعمة جافة. نظّف الانسكابات سريعاً واستخدم قواعد للأكواب. تجنب أشعة الشمس المباشرة والمنظفات القاسية.'
);
const careStone = l(
  'Wipe with a soft damp cloth and dry immediately. Use a stone-safe cleaner. Avoid acidic liquids such as lemon juice.',
  'امسح بقطعة قماش ناعمة رطبة وجفف فوراً. استخدم منظفاً مناسباً للرخام. تجنب السوائل الحمضية مثل عصير الليمون.'
);
const careOutdoor = l(
  'Rinse with mild soapy water and air dry. Store cushions indoors during sandstorms and heavy rain. Cover when not in use.',
  'اشطف بماء وصابون خفيف واتركه يجف هوائياً. احفظ الوسائد داخلياً أثناء العواصف الرملية والأمطار الغزيرة. غطِّ القطعة عند عدم الاستخدام.'
);

const c = (name: string, hex: string): Colour => ({ name, hex });

interface P {
  n: number;
  name: L;
  cat: string;
  price: number;
  sale?: number;
  short: L;
  desc: L;
  dims: string;
  mats: string[];
  cols: Colour[];
  stock: StockStatus;
  delivery?: L;
  care: L;
  custom: boolean;
  featured?: boolean;
  isNew?: boolean;
  images: string[];
  age: number;
  slug: string;
}

const mk = (p: P): Product => ({
  id: `prod-${String(p.n).padStart(3, '0')}`,
  slug: p.slug,
  sku: `NV-${String(p.n).padStart(3, '0')}`,
  name: p.name,
  categoryId: p.cat,
  price: p.price,
  salePrice: p.sale ?? null,
  priceOnRequest: false,
  shortDescription: p.short,
  description: p.desc,
  dimensions: p.dims,
  materials: p.mats,
  colours: p.cols,
  stock: p.stock,
  delivery: p.delivery ?? deliveryStandard,
  care: p.care,
  customizable: p.custom,
  featured: !!p.featured,
  isNew: !!p.isNew,
  published: true,
  images: p.images,
  createdAt: BASE - p.age * DAY,
});

export const seedProducts = (): Product[] => [
  mk({
    n: 1, slug: 'milano-luxury-sofa', name: l('Milano Luxury Sofa', 'كنبة ميلانو الفاخرة'), cat: CATEGORY_IDS.sofas, price: 2499,
    short: l('A deep three-seater with soft, rounded arms and a supportive seat.', 'كنبة بثلاثة مقاعد عميقة بمساند ناعمة مستديرة ومقعد داعم.'),
    desc: l(
      'The Milano is a generous three-seater built around a kiln-dried hardwood frame and high-resilience foam. Loose back cushions keep their shape, and the performance linen blend resists everyday wear. Two accent cushions are included.',
      'ميلانو كنبة رحبة بثلاثة مقاعد على هيكل من الخشب الصلب المجفف وإسفنج عالي المرونة. تحافظ وسائد الظهر على شكلها، ويتحمل قماش الكتان المخلوط الاستخدام اليومي. تتضمن وسادتين للزينة.'
    ),
    dims: '220 W × 95 D × 85 H cm', mats: ['Performance linen', 'Solid oak'],
    cols: [c('Sage', '#8C9A7D'), c('Oat', '#D6C9B0'), c('Charcoal', '#3E403C')], stock: 'in_stock', care: careUpholstery, custom: true, featured: true, age: 70,
    images: set('sofa', 'c=sage&w=oak', 'ivory'),
  }),
  mk({
    n: 2, slug: 'nordic-accent-chair', name: l('Nordic Accent Chair', 'كرسي نورديك'), cat: CATEGORY_IDS.chairs, price: 699,
    short: l('A sculpted shell chair on slim, splayed oak legs.', 'كرسي بهيكل منحوت على أرجل بلوط رفيعة مائلة.'),
    desc: l(
      'A compact chair with a curved back that wraps around you. The upholstered seat is padded for long evenings, and the solid oak legs keep the silhouette light. A good fit beside a sofa, in a bedroom corner or at a desk.',
      'كرسي صغير بظهر منحنٍ يحتضنك. المقعد منجّد ومبطّن لأمسيات طويلة، وأرجل البلوط الصلب تمنح القطعة حضوراً خفيفاً. يناسب جانب الكنبة أو ركن غرفة النوم أو المكتب.'
    ),
    dims: '62 W × 66 D × 82 H cm', mats: ['Boucle', 'Solid oak'],
    cols: [c('Terracotta', '#B5694B'), c('Ivory', '#E7DFD0'), c('Sage', '#8C9A7D')], stock: 'in_stock', care: careUpholstery, custom: false, isNew: true, age: 6,
    images: set('chair', 'c=terracotta&w=walnut', 'ivory'),
  }),
  mk({
    n: 3, slug: 'royal-velvet-bed', name: l('Royal Velvet Bed', 'سرير رويال المخملي'), cat: CATEGORY_IDS.beds, price: 2199, sale: 1899,
    short: l('A tall channel-tufted headboard in soft velvet. Queen and King sizes.', 'سرير بظهر مرتفع مخمل ناعم بخياطة قنوات. متوفر بمقاسي كوين وكينغ.'),
    desc: l(
      'A statement bed with a tall, channel-tufted headboard and a solid slatted base that needs no box spring. The velvet is hard-wearing and brushed for a soft finish. Priced for a Queen; King available on request.',
      'سرير بارز بظهر مرتفع مخيّط بقنوات وقاعدة خشبية صلبة لا تحتاج إلى قاعدة إضافية. المخمل متين ومصقول بملمس ناعم. السعر لمقاس كوين، ومقاس كينغ متاح عند الطلب.'
    ),
    dims: 'Queen: 168 W × 218 D × 125 H cm', mats: ['Velvet', 'Solid oak'],
    cols: [c('Oat', '#D6C9B0'), c('Sage', '#8C9A7D'), c('Navy', '#34445C')], stock: 'in_stock', care: careUpholstery, custom: true, featured: true, age: 55,
    images: set('bed', 'c=oat&w=oak&a=sage', 'sand', 'c=oat&w=oak&a=sage'),
  }),
  mk({
    n: 4, slug: 'oslo-dining-set', name: l('Oslo Dining Set', 'طقم سفرة أوسلو'), cat: CATEGORY_IDS.dining, price: 2799,
    short: l('A six-seat oak table with four upholstered chairs.', 'طاولة بلوط لستة أشخاص مع أربعة كراسي منجّدة.'),
    desc: l(
      'A calm, Scandinavian-leaning dining set. The solid oak table seats six, and the upholstered chairs are shaped to support the lower back through long meals. Extra chairs can be added on request.',
      'طقم سفرة هادئ بروح سكندنافية. تتسع طاولة البلوط الصلب لستة أشخاص، وكراسي المنجّد مصممة لدعم أسفل الظهر خلال الوجبات الطويلة. يمكن إضافة كراسٍ أخرى عند الطلب.'
    ),
    dims: 'Table: 180 W × 90 D × 75 H cm. Chair: 48 W × 55 D × 88 H cm', mats: ['Solid oak', 'Performance linen'],
    cols: [c('Walnut', '#6D4B34'), c('Oak', '#BE9361')], stock: 'in_stock', care: careWood, custom: true, featured: true, age: 48,
    images: set('dining', 'c=olive&w=walnut', 'stone'),
  }),
  mk({
    n: 5, slug: 'marble-coffee-table', name: l('Marble Coffee Table', 'طاولة قهوة رخامية'), cat: CATEGORY_IDS.coffee, price: 1049, sale: 899,
    short: l('A round marble top on a slender brushed brass frame.', 'سطح رخامي دائري على هيكل نحاسي مصقول رفيع.'),
    desc: l(
      'A low, round coffee table with a honed marble top and a brushed brass frame. Each top has its own veining, so no two tables are identical. A natural centrepiece for a living room.',
      'طاولة قهوة منخفضة دائرية بسطح رخامي مصقول وهيكل نحاسي مصقول. لكل سطح عروقه الخاصة فلا تتشابه طاولتان. قطعة محورية طبيعية لغرفة المعيشة.'
    ),
    dims: '95 Ø × 38 H cm', mats: ['Marble', 'Brushed brass'],
    cols: [c('White', '#F3EFE6'), c('Brass', '#B89B72')], stock: 'in_stock', care: careStone, custom: false, featured: true, age: 40,
    images: [art('coffee', 'studio', 'w=brass&bg=sage'), art('coffee', 'room', 'c=sage&w=brass&bg=ivory'), art('coffee', 'detail', 'w=brass&bg=sage')],
  }),
  mk({
    n: 6, slug: 'dubai-corner-sofa', name: l('Dubai Corner Sofa', 'كنبة دبي الزاوية'), cat: CATEGORY_IDS.sofas, price: 3499,
    short: l('An L-shaped sectional with a deep chaise for family evenings.', 'كنبة زاوية بشكل L مع شيزلونغ عميق لأمسيات العائلة.'),
    desc: l(
      'A generous L-shaped sofa with a reversible chaise, so it adapts to your room layout. The seat is deep enough to curl up in, and the frame is reinforced for daily family use.',
      'كنبة زاوية رحبة بشكل L مع شيزلونغ قابل للقلب لتتكيف مع تصميم غرفتك. المقعد عميق بما يكفي للاسترخاء والهيكل معزز للاستخدام العائلي اليومي.'
    ),
    dims: '290 W × 170 D × 85 H cm', mats: ['Performance linen', 'Solid oak'],
    cols: [c('Oat', '#D6C9B0'), c('Stone', '#BDB6A8'), c('Olive', '#68735D')], stock: 'low_stock', care: careUpholstery, custom: true, featured: true, age: 35,
    images: set('cornerSofa', 'c=oat&w=oak&a=sage', 'sand'),
  }),
  mk({
    n: 7, slug: 'modern-oak-wardrobe', name: l('Modern Oak Wardrobe', 'خزانة البلوط العصرية'), cat: CATEGORY_IDS.wardrobes, price: 1599,
    short: l('A three-door wardrobe in oak veneer with brass handles.', 'خزانة بثلاثة أبواب بقشرة بلوط ومقابض نحاسية.'),
    desc: l(
      'A tall three-door wardrobe with a hanging rail, adjustable shelves and soft-close hinges. Oak veneer over an engineered core resists warping in changing humidity.',
      'خزانة طويلة بثلاثة أبواب مع عمود تعليق ورفوف قابلة للتعديل ومفصلات إغلاق هادئ. قشرة البلوط على لب مصنّع تقاوم التمدد مع تغير الرطوبة.'
    ),
    dims: '150 W × 55 D × 210 H cm', mats: ['Oak veneer', 'Engineered wood', 'Brushed brass'],
    cols: [c('Oak', '#BE9361'), c('Walnut', '#6D4B34')], stock: 'in_stock', delivery: deliveryMadeToOrder, care: careWood, custom: true, age: 30,
    images: set('wardrobe', 'w=oak', 'stone', 'w=oak&c=sage'),
  }),
  mk({
    n: 8, slug: 'minimalist-tv-console', name: l('Minimalist TV Console', 'طاولة تلفاز مينيماليست'), cat: CATEGORY_IDS.wardrobes, price: 749,
    short: l('A low fluted-oak console with an open media niche.', 'طاولة تلفاز منخفضة من البلوط المخدد مع حيز مفتوح للأجهزة.'),
    desc: l(
      'A low console with fluted doors that hide cables and clutter, plus a central niche for a media box. Fits televisions up to 65 inches.',
      'طاولة منخفضة بأبواب مخددة تخفي الأسلاك والفوضى، مع حيز مركزي لجهاز الوسائط. تناسب شاشات حتى 65 بوصة.'
    ),
    dims: '180 W × 40 D × 45 H cm', mats: ['Oak veneer', 'Engineered wood'],
    cols: [c('Walnut', '#6D4B34'), c('Oak', '#BE9361')], stock: 'in_stock', care: careWood, custom: false, isNew: true, age: 9,
    images: set('tv', 'w=walnut', 'ivory', 'w=walnut'),
  }),
  mk({
    n: 9, slug: 'scandinavian-side-table', name: l('Scandinavian Side Table', 'طاولة جانبية سكندنافية'), cat: CATEGORY_IDS.coffee, price: 349,
    short: l('A round two-tier side table on three tapered oak legs.', 'طاولة جانبية دائرية بطابقين على ثلاث أرجل بلوط مدببة.'),
    desc: l(
      'A light, practical side table with a lower shelf for books and a top that holds a lamp or a cup of coffee. Easy to move and easy to style.',
      'طاولة جانبية خفيفة وعملية برف سفلي للكتب وسطح يتسع لمصباح أو فنجان قهوة. سهلة التحريك والتنسيق.'
    ),
    dims: '48 Ø × 55 H cm', mats: ['Solid oak'],
    cols: [c('Oak', '#BE9361'), c('Walnut', '#6D4B34')], stock: 'in_stock', care: careWood, custom: false, age: 28,
    images: set('side', 'w=oak', 'sage', 'w=oak'),
  }),
  mk({
    n: 10, slug: 'luxury-recliner-chair', name: l('Luxury Recliner Chair', 'كرسي استرخاء فاخر'), cat: CATEGORY_IDS.chairs, price: 1299,
    short: l('A swivel recliner with a smooth footrest and a high, supportive back.', 'كرسي استرخاء دوّار بمسند قدمين سلس وظهر عالٍ داعم.'),
    desc: l(
      'A deep recliner finished in soft-touch leather. The footrest extends with a light push, and the swivel base lets you turn towards the room or the window.',
      'كرسي استرخاء عميق مكسو بجلد ناعم الملمس. يمتد مسند القدمين بدفعة خفيفة، وتتيح القاعدة الدوارة الالتفات نحو الغرفة أو النافذة.'
    ),
    dims: '88 W × 92 D × 104 H cm', mats: ['Leather', 'Steel'],
    cols: [c('Cognac', '#8E5733'), c('Charcoal', '#3E403C'), c('Oat', '#D6C9B0')], stock: 'out_of_stock', care: careUpholstery, custom: false, age: 60,
    images: set('recliner', 'c=cognac&w=ebony', 'sand', 'c=cognac&w=ebony'),
  }),
  mk({
    n: 11, slug: 'outdoor-lounge-set', name: l('Outdoor Lounge Set', 'طقم جلسة خارجية'), cat: CATEGORY_IDS.outdoor, price: 2499, sale: 2199,
    short: l('A weather-ready rattan-effect sofa and glass-top table.', 'كنبة بتأثير الروطان مقاومة للطقس مع طاولة بسطح زجاجي.'),
    desc: l(
      'A three-seat lounge set woven from UV-stable resin rattan over a powder-coated aluminium frame, with a tempered-glass coffee table. Quick-dry cushions are removable and washable.',
      'طقم جلسة بثلاثة مقاعد منسوج من روطان صناعي مقاوم للأشعة فوق البنفسجية على هيكل ألمنيوم مطلي، مع طاولة قهوة بزجاج مقسّى. الوسائد سريعة الجفاف وقابلة للإزالة والغسل.'
    ),
    dims: 'Sofa: 200 W × 80 D × 78 H cm. Table: 90 W × 50 D × 35 H cm', mats: ['Rattan', 'Powder-coated aluminium', 'Tempered glass'],
    cols: [c('Natural', '#B38D58'), c('Charcoal', '#3E403C')], stock: 'in_stock', care: careOutdoor, custom: false, featured: true, isNew: true, age: 12,
    images: [art('outdoor', 'room', 'c=sage'), art('outdoor', 'studio', 'c=sage&bg=sky'), art('outdoor', 'detail', 'c=sage&bg=sky')],
  }),
  mk({
    n: 12, slug: 'contemporary-bookshelf', name: l('Contemporary Bookshelf', 'مكتبة عصرية'), cat: CATEGORY_IDS.wardrobes, price: 599,
    short: l('A five-shelf open bookcase for books, plants and objects.', 'مكتبة مفتوحة بخمسة رفوف للكتب والنباتات والقطع الزخرفية.'),
    desc: l(
      'A slim, open bookcase with five fixed shelves and a solid back panel. It anchors a wall without crowding the room, and it is stable enough to hold a full library.',
      'مكتبة مفتوحة نحيلة بخمسة رفوف ثابتة ولوح خلفي صلب. تزين الجدار دون أن تزاحم الغرفة، وهي ثابتة بما يكفي لحمل مكتبة كاملة.'
    ),
    dims: '80 W × 32 D × 180 H cm', mats: ['Engineered wood', 'Oak veneer'],
    cols: [c('Oak', '#BE9361'), c('Walnut', '#6D4B34')], stock: 'in_stock', care: careWood, custom: false, age: 22,
    images: set('shelf', 'w=oak', 'ivory', 'w=oak'),
  }),
  mk({
    n: 13, slug: 'atelier-ceramic-vase-set', name: l('Atelier Ceramic Vase Set', 'طقم مزهريات سيراميك أتيليه'), cat: CATEGORY_IDS.accessories, price: 289,
    short: l('Three hand-finished ceramic vases in complementary tones.', 'ثلاث مزهريات سيراميك بتشطيب يدوي بدرجات متناسقة.'),
    desc: l(
      'A trio of matte ceramic vases in three heights. Style with dried stems or leave them empty as sculpture. Each piece is glazed by hand, so tones vary slightly.',
      'ثلاث مزهريات سيراميك مطفية بثلاثة ارتفاعات. نسّقها مع أغصان مجففة أو اتركها فارغة كقطع نحتية. كل قطعة مطلية يدوياً لذا قد تختلف الدرجات قليلاً.'
    ),
    dims: 'Tallest vase: 38 H cm. Set of three', mats: ['Ceramic'],
    cols: [c('Stone', '#BDB6A8'), c('Sage', '#8C9A7D'), c('Charcoal', '#3E403C')], stock: 'in_stock', care: l('Wipe with a damp cloth. Not dishwasher safe. Not for hot liquids.', 'امسح بقطعة قماش رطبة. غير مناسبة لغسالة الأطباق. غير مخصصة للسوائل الساخنة.'), custom: false, isNew: true, age: 4,
    images: [art('vases', 'studio', 'c=sage&bg=blush'), art('vases', 'room', 'c=sage&bg=sand'), art('vases', 'detail', 'c=sage&bg=blush')],
  }),
  mk({
    n: 14, slug: 'halo-table-lamp', name: l('Halo Table Lamp', 'مصباح طاولة هالو'), cat: CATEGORY_IDS.accessories, price: 459,
    short: l('A ceramic-base lamp with a soft linen drum shade.', 'مصباح بقاعدة سيراميك وغطاء كتان ناعم بشكل أسطواني.'),
    desc: l(
      'A warm, diffused table lamp with a sculpted ceramic base and a linen drum shade. Works beside a bed or on a console. Uses a standard E27 bulb (not included).',
      'مصباح طاولة بإضاءة دافئة منتشرة وقاعدة سيراميك منحوتة وغطاء كتان أسطواني. يناسب جانب السرير أو الكونسول. يستخدم لمبة E27 القياسية (غير مرفقة).'
    ),
    dims: '34 Ø × 52 H cm', mats: ['Ceramic', 'Linen'],
    cols: [c('Ivory', '#E7DFD0'), c('Charcoal', '#3E403C')], stock: 'low_stock', care: l('Dust with a dry cloth. Switch off and unplug before cleaning.', 'امسح الغبار بقطعة جافة. أطفئ المصباح وافصله قبل التنظيف.'), custom: false, isNew: true, age: 3,
    images: [art('lamp', 'studio', 'a=brass&w=oak&bg=sand'), art('lamp', 'room', 'a=brass&w=oak'), art('lamp', 'detail', 'a=brass&w=oak&bg=sand')],
  }),
];

export const seedSettings = (): Settings => ({
  businessName: l('NOVA Living Furniture', 'نوفا للأثاث العصري'),
  logo: '',
  tagline: l('Considered furniture for UAE homes', 'أثاث مدروس لمنازل الإمارات'),
  primaryColour: '#222420',
  secondaryColour: '#68735D',
  accentColour: '#B89B72',
  heroHeading: l('Elevate Your Everyday Living', 'ارتقِ بحياتك اليومية'),
  heroDescription: l(
    'Refined sofas, beds and dining pieces chosen for UAE homes. Visit the showroom, or send us a message on WhatsApp and we will help you plan the room.',
    'كنب وأسرّة وقطع سفرة راقية مختارة لمنازل الإمارات. زوروا الصالة أو راسلونا عبر واتساب ونساعدكم في تخطيط الغرفة.'
  ),
  heroImages: ['art:scene/living', 'art:scene/bedroom', 'art:scene/dining'],
  promo: {
    enabled: true,
    badge: l('Winter Collection 2026 (sample offer)', 'مجموعة الشتاء 2026 (عرض تجريبي)'),
    title: l('The Cosy Corner Edit', 'مجموعة الركن الدافئ'),
    description: l(
      'Deep seating, warm leather and soft light for the cooler months. A sample seasonal promotion that you can rewrite or switch off in the admin dashboard.',
      'مقاعد عميقة وجلد دافئ وإضاءة ناعمة لأشهر الشتاء. عرض موسمي تجريبي يمكنك تعديله أو إيقافه من لوحة التحكم.'
    ),
    image: 'art:scene/promo',
    buttonLabel: l('Shop the edit', 'تسوّق المجموعة'),
  },
  hidePrices: false,
  whatsapp: '+971 50 000 0000',
  phone: '+971 4 000 0000',
  email: 'hello@nova-living.example',
  address: l(
    'Showroom 12, Al Quoz Furniture District, Dubai, UAE (placeholder address)',
    'صالة 12، منطقة القوز للأثاث، دبي، الإمارات (عنوان افتراضي)'
  ),
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Al+Quoz+Furniture+District+Dubai',
  showMapEmbed: false,
  openingHours: l(
    'Saturday to Thursday 10:00 to 21:00. Friday 14:00 to 21:00. (placeholder hours)',
    'من السبت إلى الخميس 10:00 إلى 21:00. الجمعة 14:00 إلى 21:00. (ساعات افتراضية)'
  ),
  instagram: 'https://www.instagram.com/',
  facebook: 'https://www.facebook.com/',
  aboutHeading: l('A showroom built around how you live', 'صالة عرض مبنية حول طريقة عيشك'),
  aboutBody: l(
    'NOVA is a fictional showroom used to demonstrate this template. The story you read here is sample copy.\n\nWe imagine a space where you can sit, compare fabrics, measure against your own floor plan and take your time. Replace this text with your own story from the admin dashboard.',
    'نوفا صالة عرض خيالية تُستخدم لعرض هذا القالب. القصة التي تقرؤها هنا نص تجريبي.\n\nنتخيل مكاناً يمكنك فيه الجلوس ومقارنة الأقمشة وقياس القطع على مخطط منزلك وأخذ وقتك. استبدل هذا النص بقصتك الخاصة من لوحة التحكم.'
  ),
  aboutImage: 'art:scene/showroom',
  services: [
    { id: 'svc-1', icon: 'gem', title: l('Premium Quality', 'جودة عالية'), description: l('Solid timber frames and durable fabrics.', 'هياكل خشب صلب وأقمشة متينة.') },
    { id: 'svc-2', icon: 'truck', title: l('UAE Delivery', 'توصيل داخل الإمارات'), description: l('Delivery to all seven emirates.', 'توصيل إلى الإمارات السبع.') },
    { id: 'svc-3', icon: 'ruler', title: l('Custom Furniture Options', 'خيارات تفصيل الأثاث'), description: l('Choose sizes, fabrics and finishes on selected pieces.', 'اختر المقاسات والأقمشة والتشطيبات في قطع مختارة.') },
    { id: 'svc-4', icon: 'headset', title: l('Customer Support', 'دعم العملاء'), description: l('Friendly help on WhatsApp, phone and in the showroom.', 'مساعدة ودودة عبر واتساب والهاتف وفي الصالة.') },
  ],
  testimonials: [
    { id: 'tst-1', name: 'Sample customer A', location: 'Dubai', text: l('The team helped me choose a sofa that fits our living room and our children.', 'ساعدني الفريق في اختيار كنبة تناسب غرفة المعيشة وأطفالنا.') },
    { id: 'tst-2', name: 'Sample customer B', location: 'Sharjah', text: l('Clear answers on WhatsApp and a smooth delivery.', 'إجابات واضحة عبر واتساب وتوصيل سلس.') },
    { id: 'tst-3', name: 'Sample customer C', location: 'Abu Dhabi', text: l('We furnished a whole bedroom in one visit.', 'جهزنا غرفة نوم كاملة في زيارة واحدة.') },
  ],
});
