// data.js — Top Quality Super Market catalog
window.CATEGORIES = [
  { id: 'all',       name: 'الكل',            bg: '#f4f6f8' },
  { id: 'dairy',     name: 'ألبان',            bg: '#e8f5e9' },
  { id: 'snacks',    name: 'مسليات',           bg: '#fff8e1' },
  { id: 'produce',   name: 'خضار وفواكه',      bg: '#f1f8e9' },
  { id: 'beverages', name: 'مشروبات',          bg: '#e3f2fd' },
  { id: 'bakery',    name: 'مخبوزات',          bg: '#fef9e7' },
  { id: 'meat',      name: 'لحوم ودواجن',      bg: '#fce4ec' },
  { id: 'grains',    name: 'حبوب وبقوليات',    bg: '#fafaf0' },
];

window.INITIAL_PRODUCTS = [
  // Dairy
  { id:1,  name:'حليب كامل الدسم',  category:'dairy',     price:8.50,  discount:0,  desc:'1 لتر · طازج يومياً',       stock:45, image:null },
  { id:2,  name:'لبنة بلدية',        category:'dairy',     price:12.00, discount:10, desc:'500 غ · كريمية وطازجة',      stock:30, image:null },
  { id:3,  name:'جبنة بيضاء',        category:'dairy',     price:18.00, discount:0,  desc:'400 غ · محلية',              stock:25, image:null },
  { id:4,  name:'زبادي طبيعي',       category:'dairy',     price:6.00,  discount:0,  desc:'500 غ · كبير',               stock:40, image:null },
  { id:5,  name:'قشطة طازجة',        category:'dairy',     price:9.00,  discount:5,  desc:'200 مل',                     stock:20, image:null },
  // Snacks
  { id:6,  name:'شيبس مالح',         category:'snacks',    price:5.00,  discount:0,  desc:'75 غ',                       stock:60, image:null },
  { id:7,  name:'مكسرات مشكلة',      category:'snacks',    price:25.00, discount:15, desc:'300 غ',                      stock:20, image:null },
  { id:8,  name:'شوكولاتة حليب',     category:'snacks',    price:8.00,  discount:0,  desc:'100 غ',                      stock:35, image:null },
  { id:9,  name:'بسكويت شاي',        category:'snacks',    price:6.50,  discount:0,  desc:'200 غ',                      stock:45, image:null },
  { id:10, name:'حبحب مملح',         category:'snacks',    price:7.00,  discount:0,  desc:'150 غ · محمص',               stock:30, image:null },
  // Produce
  { id:11, name:'بندورة طازجة',      category:'produce',   price:4.50,  discount:0,  desc:'كيلو · محلية',              stock:80, image:null },
  { id:12, name:'خيار بلدي',         category:'produce',   price:3.00,  discount:0,  desc:'كيلو',                      stock:70, image:null },
  { id:13, name:'بصل أصفر',          category:'produce',   price:3.50,  discount:0,  desc:'كيلو',                      stock:90, image:null },
  { id:14, name:'باذنجان',            category:'produce',   price:5.00,  discount:0,  desc:'كيلو',                      stock:50, image:null },
  { id:15, name:'بطاطا',             category:'produce',   price:4.00,  discount:0,  desc:'كيلو',                      stock:75, image:null },
  { id:16, name:'تفاح أحمر',         category:'produce',   price:8.00,  discount:0,  desc:'كيلو',                      stock:40, image:null },
  { id:17, name:'موز',               category:'produce',   price:6.00,  discount:0,  desc:'كيلو',                      stock:35, image:null },
  // Beverages
  { id:18, name:'مياه معدنية',       category:'beverages', price:3.50,  discount:0,  desc:'1.5 لتر',                   stock:100,image:null },
  { id:19, name:'عصير برتقال',       category:'beverages', price:12.00, discount:5,  desc:'1 لتر · طبيعي 100%',        stock:30, image:null },
  { id:20, name:'كولا',              category:'beverages', price:5.00,  discount:0,  desc:'500 مل',                    stock:50, image:null },
  { id:21, name:'شاي بارد خوخ',     category:'beverages', price:7.00,  discount:0,  desc:'500 مل',                    stock:25, image:null },
  // Bakery
  { id:22, name:'خبز عربي',          category:'bakery',    price:3.00,  discount:0,  desc:'6 أرغفة · طازج',            stock:40, image:null },
  { id:23, name:'خبز توست',          category:'bakery',    price:8.00,  discount:0,  desc:'500 غ',                     stock:25, image:null },
  { id:24, name:'كعك السمسم',        category:'bakery',    price:5.00,  discount:0,  desc:'250 غ',                     stock:20, image:null },
  // Meat
  { id:25, name:'دجاج طازج',         category:'meat',      price:22.00, discount:0,  desc:'كيلو · مبرد',               stock:30, image:null },
  { id:26, name:'لحم بقر مفروم',     category:'meat',      price:35.00, discount:0,  desc:'500 غ',                     stock:20, image:null },
  { id:27, name:'سمك بلطي',          category:'meat',      price:18.00, discount:10, desc:'كيلو · طازج',               stock:15, image:null },
  // Grains
  { id:28, name:'أرز بسمتي',         category:'grains',    price:15.00, discount:0,  desc:'2 كيلو',                    stock:40, image:null },
  { id:29, name:'معكرونة',           category:'grains',    price:7.00,  discount:0,  desc:'500 غ',                     stock:45, image:null },
  { id:30, name:'زيت زيتون',         category:'grains',    price:28.00, discount:10, desc:'750 مل · بكر ممتاز',        stock:20, image:null },
  { id:31, name:'عدس أحمر',          category:'grains',    price:9.00,  discount:0,  desc:'500 غ',                     stock:30, image:null },
];
