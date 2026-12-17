const u = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`;
const p = (id: number, w = 900) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export type Product = {
  id: string; name: string; price: number; compare?: number; badge?: string;
  img: string; img2: string; swatches: string[]; desc: string;
  category: string; collection: string; isNew?: boolean; bestseller?: boolean; added: number;
  soldOut?: boolean; giftCard?: boolean;
};

export const products: Product[] = [
  { id:'p1', category:'mini', collection:'classic', added:1, bestseller:true, name:'Mini Bolide Women Bag', price:2000, img:p(8396731), img2:p(8006405), swatches:['#8a6f5c','#111','#d8ccbc'], desc:'Structured mini bowler in smooth leather with a soft sheen and a surprisingly roomy interior for daily essentials.' },
  { id:'p2', category:'shoulder', collection:'timeless', added:2, bestseller:true, name:'Chain Bowler Bag', price:1600, img:u('1548036328-c9fa89d128fa'), img2:p(19354497), swatches:['#5b2a2a','#111'], desc:'An everyday bowler finished with chain detail, made to carry you from desk to dinner.' },
  { id:'p3', category:'flap', collection:'premium', added:3, isNew:true, bestseller:true, name:'Camel Suede Medium Flap', price:3850, img:p(8006405), img2:p(8989582), swatches:['#c19a6b','#efe6da'], desc:'Camel suede flap bag with a plush hand-feel, magnetic closure and a softly structured silhouette.' },
  { id:'p4', category:'crossbody', collection:'urban', added:4, name:'Lambskin Belt Bag', price:2000, img:p(27835299), img2:p(8396731), swatches:['#fff','#e8dccb','#111'], desc:'Feather-light lambskin belt bag for hands-free days, with a fine-grain finish.' },
  { id:'p5', category:'shoulder', collection:'premium', added:5, isNew:true, name:'Drawstring Tassel Bag', price:4800, img:p(5689076), img2:p(1152077), swatches:['#f4f2ef','#cdbba4'], desc:'Soft drawstring silhouette finished with hand-knotted tassels and a suede-lined interior.' },
  { id:'p6', category:'shoulder', collection:'timeless', added:6, bestseller:true, name:'Scott Tan Leather Bag', price:4000, img:p(5717985), img2:p(33475810), swatches:['#b07d4f','#111'], desc:'Sculpted saddle shape in vegetable-tanned leather that deepens beautifully with wear.' },
  { id:'p7', category:'tote', collection:'premium', added:7, name:'Gold Hardware Bag', price:3450, compare:4000, badge:'14% OFF', img:p(33475810), img2:p(5717985), swatches:['#d8b48f','#111','#fff'], desc:'A generous carry-all with polished gold hardware, interior pocket and suede lining.' },
  { id:'p8', category:'shoulder', collection:'iconic', added:8, bestseller:true, name:'Chain Around Hobo', price:3350, compare:4400, badge:'24% OFF', img:u('1590739225287-bd31519780c3'), img2:p(23440284), swatches:['#efe6da','#111'], desc:'Slouchy hobo wrapped in a delicate chain strap, relaxed yet refined.' },
  { id:'p9', category:'flap', collection:'classic', added:9, isNew:true, name:'Shearling Check Flap Bag', price:2800, img:p(8989582), img2:p(8006405), swatches:['#e6c9b8','#111'], desc:'Cozy shearling check with a structured top handle and magnetic flap.' },
  { id:'p10', category:'flap', collection:'iconic', added:10, bestseller:true, name:'Classic Jumbo Flap Bag', price:2700, img:p(19354620), img2:p(19354497), swatches:['#f3d9d7','#fff','#111'], desc:'Quilted jumbo flap — an icon for every wardrobe, day to evening.' },
  { id:'p11', category:'flap', collection:'classic', added:11, name:'Light Pink Chain Flap', price:2400, img:u('1566150905458-1bf1fc113f0d'), img2:p(8762159), swatches:['#f6d7da','#efe6da'], desc:'Blush chain flap with turn-lock detail and a soft, padded body.' },
  { id:'p12', category:'shoulder', collection:'urban', added:12, name:'Leather Palladium Bag', price:2550, img:u('1590874103328-eac38a683ce7'), img2:p(1152077), swatches:['#8a6f5c','#111'], desc:'Minimal palladium-finish bag with clean architectural lines.' },
  { id:'p13', category:'top-handle', collection:'classic', added:13, isNew:true, name:'Hoop Handle Cream Bag', price:3100, img:u('1606522754091-a3bbf9ad4cb3'), img2:p(8396731), swatches:['#efe6da','#111'], desc:'Cream top-handle bag with sculptural hardware and a clean, modern profile.' },
  { id:'p14', category:'clutch', collection:'evening', added:14, isNew:true, name:'Diamond Box Bag', price:3650, img:p(6044266), img2:u('1548036328-c9fa89d128fa'), swatches:['#2a211c','#8a6f5c'], desc:'Structured evening box bag with a polished frame handle.' },
  { id:'p15', category:'top-handle', collection:'classic', added:15, name:'Floral Top Handle Bag', price:2950, img:u('1591561954557-26941169b49e'), img2:p(8989582), swatches:['#e8dccb','#a63a2e'], desc:'Romantic floral top-handle bag, finished with polished clasp detail.' },
  { id:'p16', category:'flap', collection:'urban', added:16, isNew:true, name:'Printed Flap Bag', price:2750, img:u('1591561954555-607968c989ab'), img2:p(8006405), swatches:['#d8ccbc','#111'], desc:'Artful printed flap with a statement ring clasp.' },
  { id:'p17', category:'tote', collection:'timeless', added:17, bestseller:true, name:'Evercolor Tote Bag', price:4200, img:u('1614179689702-355944cd0918'), img2:p(5999943), swatches:['#111','#8a6f5c'], desc:'Architectural tote that holds a laptop, notebook and everything in between.' },
  { id:'p18', category:'mini', collection:'urban', added:18, name:'Lime Mini Bag', price:1800, soldOut:true, badge:'SOLD OUT', img:u('1587467512961-120760940315'), img2:p(27835299), swatches:['#c9d66b','#fff'], desc:'A playful mini in fresh lime with a soft padded body and chain detail.' },
  { id:'p19', category:'top-handle', collection:'evening', added:19, name:'Ruby Top Handle Bag', price:2900, compare:3600, badge:'19% OFF', img:u('1584917865442-de89df76afd3'), img2:p(23440284), swatches:['#a63a2e','#111'], desc:'A confident top-handle silhouette in rich ruby leather.' },
  { id:'p20', category:'gift', collection:'classic', added:20, name:'Aesty Gift Card', price:1000, giftCard:true, img:p(9218538), img2:p(8396731), swatches:['#111','#d8ccbc'], desc:'Give the gift of choice — delivered by email, redeemable on any piece.' },
];

export const handpickedIds = ['p8','p3','p1','p7','p5','p6','p2','p10','p9','p11','p12','p13','p14','p15','p18','p19','p20'];
export const craftedIds = ['p6','p3','p7','p13','p9','p10','p11','p17','p1','p4','p14','p8','p5','p20'];

export const models = {
  heroLeft: p(14039949, 1200),
  heroRight: p(7760017, 1200),
  heroLeft2: p(10815474, 1200),
  heroRight2: p(14071241, 1200),
  editorial1: p(27127408, 900),
  editorial2: p(31529647, 900),
  editorialTall: p(8762159, 1200),
  story: p(15045199, 1600),
  storyVideo: 'https://videos.pexels.com/video-files/6649983/6649983-hd_1366_720_25fps.mp4',
  lookbook: [p(14039949,800), p(19354524,800), p(15045199,800), p(27127408,800)],
  shoppable: [p(14071241,800), p(10815474,800), p(8762159,800), p(7760017,800), p(19354524,800)],
  insta: [p(8396731,700), p(14039949,700), p(8006405,700), p(15045199,700), p(8989582,700), p(7760017,700), p(33475810,700)],
  mega: [p(8006405,700), p(14039949,700), p(8396731,700)],
  newsletter: p(14039949, 800),
};

export const collections = [
  { slug:'iconic', name:'Iconic Luxury Bags', desc:'The silhouettes Aesty is known for — quilted flaps and chain details.', img:p(19354620,700) },
  { slug:'timeless', name:'Timeless Designer', desc:'Clean lines and enduring shapes that work with everything you own.', img:u('1614179689702-355944cd0918',700) },
  { slug:'premium', name:'Premium Leather', desc:'Our richest leathers and suedes, finished with polished hardware.', img:p(8006405,700) },
  { slug:'classic', name:'Classic Elegance', desc:'Everyday elegance — top handles, minis and soft neutrals.', img:p(8396731,700) },
  { slug:'urban', name:'Urban Chic', desc:'City-ready carry for workdays, weekends and everything between.', img:p(1152077,700) },
  { slug:'evening', name:'Evening Edit', desc:'Box bags, clutches and rich tones for after dark.', img:p(6044266,700) },
];
export const collectionBySlug = (slug: string) => collections.find(c => c.slug === slug);
export const collectionCount = (slug: string) => products.filter(p => p.collection === slug).length;
export const categories = collections.map(c => ({ ...c, items: collectionCount(c.slug) }));

export const styles = [
  { slug:'tote', name:'Totes' }, { slug:'shoulder', name:'Shoulder Bags' }, { slug:'crossbody', name:'Crossbody' },
  { slug:'top-handle', name:'Top Handle' }, { slug:'flap', name:'Flap Bags' }, { slug:'mini', name:'Mini Bags' },
  { slug:'clutch', name:'Clutches' }, { slug:'gift', name:'Gift Cards' },
];
export const styleCount = (slug: string) => products.filter(p => p.category === slug).length;

const blogImgs = [p(14039949,900), p(7760017,900), p(10815474,900), p(14071241,900), p(27127408,900), p(31529647,900), p(8762159,900), p(15045199,900), p(19354524,900), p(7679471,900), p(9218538,900), u('1524498250077-390f9e378fc0',900)];
export const articles = [
  ['Why Aesty Bags Define Everyday Luxury','Luxury should feel effortless. Our bags are designed for daily use without compromising elegance.'],
  ['Where Timeless Leather Meets Modern Luxury','Luxury is more than a statement — it is a craft perfected over time, stitch by stitch.'],
  ['Crafted for Those Who Choose Quiet Luxury','Designed for those who appreciate understated elegance over loud trends, with rich natural grain.'],
  ['How to Care for Full-Grain Leather','A soft cloth, a little conditioner, and proper storage keep leather beautiful for decades.'],
  ['The Return of the Structured Top Handle','Polished, architectural, unmistakable — the top handle is this season’s defining silhouette.'],
  ['Five Ways to Style a Camel Flap Bag','From tailored coats to weekend denim, camel is the neutral that lifts everything.'],
  ['Inside the Atelier: How a Bag Is Born','Sketch, pattern, cut, stitch — a look at the hands behind every Aesty piece.'],
  ['Mini Bags, Maximum Impact','Small in size, big in character: how to carry only what matters, beautifully.'],
  ['Choosing Your First Investment Bag','Shape, leather, hardware, versatility — the four checks before you commit.'],
  ['Day to Evening: The Chain Strap Edit','One bag, two moods. Chain straps that transition with you.'],
  ['The Quiet Power of Neutral Tones','Beige, camel, cream and black — building a wardrobe that always works.'],
  ['Gift Guide: Bags She Will Actually Love','Thoughtful picks for birthdays, anniversaries and just because.'],
].map(([title, text], i) => ({
  title, text, img: blogImgs[i],
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  body: [
    text,
    'At Aesty, every piece begins with a simple question: will this still feel right years from now? We choose full-grain leather for the way it softens and deepens with wear, hardware for its weight and polish, and silhouettes that carry real life — a phone, a wallet, a notebook, the small things that make a day.',
    'That is what "where aesthetic meets everyday" means to us. Not a bag kept for special occasions, but one that makes an ordinary Tuesday feel considered. Carry it with tailoring, with denim, with a sari or a slip dress — the right bag does not compete with the outfit, it completes it.',
    'Explore the collection to find the shape that fits your days, and read our care guide to keep the leather beautiful for decades.',
  ],
}));
export const articleBySlug = (slug: string) => articles.find(a => a.slug === slug);

export const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const productSlug = (p: Product) => slugify(p.name);
export const productBySlug = (slug: string) => products.find(p => productSlug(p) === slug);
export const money = (n: number) => `৳${Math.round(n).toLocaleString('en-US')}`;
export const colorNames: Record<string, string> = {
  '#111': 'Black', '#fff': 'White', '#8a6f5c': 'Taupe', '#d8ccbc': 'Beige', '#5b2a2a': 'Burgundy',
  '#c19a6b': 'Camel', '#efe6da': 'Cream', '#e8dccb': 'Sand', '#f4f2ef': 'Ivory', '#cdbba4': 'Stone',
  '#b07d4f': 'Tan', '#d8b48f': 'Gold Tan', '#e6c9b8': 'Blush Tan', '#f3d9d7': 'Pale Pink',
  '#f6d7da': 'Light Pink', '#2a211c': 'Espresso', '#a63a2e': 'Ruby', '#c9d66b': 'Lime',
};
export const colorName = (hex: string) => colorNames[hex] || hex;
