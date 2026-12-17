const u = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`;

export type Product = {
  id: string; name: string; price: number; compare?: number; badge?: string;
  img: string; img2: string; swatches: string[]; countdown?: boolean; desc: string;
};

export const products: Product[] = [
  { id:'p1', name:'Mini Bowler Women Bag', price:200, compare:260, badge:'23% OFF', img:u('1584917865442-de89df76afd3'), img2:u('1548036328-c9fa89d128fa'), swatches:['#8a6f5c','#111','#d8ccbc'], desc:'Structured mini bowler in smooth leather with a soft sheen and roomy interior.' },
  { id:'p2', name:'Chain Bowler Bag', price:160, img:u('1548036328-c9fa89d128fa'), img2:u('1591561954557-26941169b49e'), swatches:['#5b2a2a','#111'], desc:'Everyday bowler with chain detail, made to carry from desk to dinner.' },
  { id:'p3', name:'Camel Suede Medium Flap', price:384, compare:480, badge:'SALE', img:u('1591561954557-26941169b49e'), img2:u('1566150905458-1bf1fc113f0d'), swatches:['#c19a6b','#efe6da'], desc:'Camel suede flap bag with a plush finish and magnetic closure.' },
  { id:'p4', name:'Lambskin Belt Bag', price:200, img:u('1566150905458-1bf1fc113f0d'), img2:u('1547949003-9792a18a2601'), swatches:['#fff','#e8dccb','#111'], desc:'Feather-light lambskin belt bag for hands-free days.' },
  { id:'p5', name:'Drawstring Tassel Bag', price:480, img:u('1547949003-9792a18a2601'), img2:u('1553062407-98eeb64c6a62'), swatches:['#f4f2ef','#cdbba4'], desc:'Soft drawstring silhouette finished with hand-knotted tassels.' },
  { id:'p6', name:'Tan Leather Saddle Bag', price:400, img:u('1553062407-98eeb64c6a62'), img2:u('1622560480605-d83c853bc5c3'), swatches:['#b07d4f','#111'], desc:'Sculpted saddle shape in vegetable-tanned leather.' },
  { id:'p7', name:'Gold Hardware Tote', price:344, compare:460, badge:'25% OFF', countdown:true, img:u('1622560480605-d83c853bc5c3'), img2:u('1614179689702-355944cd0918'), swatches:['#d8b48f','#111','#fff'], desc:'Generous tote with polished gold hardware and suede lining.' },
  { id:'p8', name:'Chain Around Hobo', price:256, compare:320, badge:'SALE', img:u('1614179689702-355944cd0918'), img2:u('1590739225287-bd31519780c3'), swatches:['#efe6da','#111'], desc:'Slouchy hobo wrapped in a delicate chain strap.' },
  { id:'p9', name:'Shearling Check Flap Bag', price:280, img:u('1590739225287-bd31519780c3'), img2:u('1587467512961-120760940315'), swatches:['#e6c9b8','#111'], desc:'Cozy shearling check with a structured top handle.' },
  { id:'p10', name:'Classic Jumbo Flap Bag', price:272, countdown:true, img:u('1587467512961-120760940315'), img2:u('1556306535-0f09a537f0a3'), swatches:['#f3d9d7','#fff','#111'], desc:'Quilted jumbo flap, an icon for every wardrobe.' },
  { id:'p11', name:'Light Pink Chain Flap', price:240, img:u('1556306535-0f09a537f0a3'), img2:u('1590874103328-eac38a683ce7'), swatches:['#f6d7da','#efe6da'], desc:'Blush chain flap with turn-lock detail.' },
  { id:'p12', name:'Leather Palladium Bag', price:208, img:u('1590874103328-eac38a683ce7'), img2:u('1584917865442-de89df76afd3'), swatches:['#8a6f5c','#111'], desc:'Minimal palladium-finish bag with clean architectural lines.' },
];

export const models = {
  heroLeft: u('1529139574466-a303027c1d8b', 1000),
  heroRight: u('1496747611176-843222e1e57c', 1000),
  heroLeft2: u('1509631179647-0177331693ae', 1000),
  heroRight2: u('1515886657613-9f3515b0c78f', 1000),
  editorial1: u('1495385794356-15371f348c31', 900),
  editorial2: u('1539109136881-3be0616acf4b', 900),
  editorialTall: u('1581044777550-4cfa60707c03', 1100),
  story: u('1524504388940-b1c1722653e1', 1600),
  lookbook: [u('1594633312681-425c7b97ccd1',800), u('1483985988355-763728e1935b',800), u('1490481651871-ab68de25d43d',800), u('1572804013309-59a88b7e92f1',800)],
  shoppable: [u('1515372039744-b8f02a3ae446',800), u('1544441893-675973e31985',800), u('1445205170230-053b83016050',800), u('1558769132-cb1aea458c5e',800)],
  blog: [u('1441984904996-e0b6ba687e04',800), u('1567401893414-76b7b1e5a7a5',800), u('1434389677669-e08b4cac3105',800), u('1523381210434-271e8be1f52b',800)],
  insta: [u('1487412720507-e7ab37603c6f',700), u('1492707892479-7bc8d5a4ee93',700), u('1595777457583-95e059d581b8',700), u('1485968579580-b6d095142e6e',700), u('1524498250077-390f9e378fc0',700), u('1612902456551-333ac5afa26e',700), u('1618244972963-dbee1a7edc95',700)],
  mega: [u('1584917865442-de89df76afd3',600), u('1548036328-c9fa89d128fa',600), u('1591561954557-26941169b49e',600)],
  newsletter: u('1529139574466-a303027c1d8b', 700),
};

export const categories = [
  { name:'Timeless Designer', items:11, img:u('1584917865442-de89df76afd3',600) },
  { name:'Iconic Luxury Bags', items:17, img:u('1548036328-c9fa89d128fa',600) },
  { name:'Signature Handbags Edit', items:7, img:u('1591561954557-26941169b49e',600) },
  { name:'Premium Leather', items:9, img:u('1566150905458-1bf1fc113f0d',600) },
  { name:'Classic Elegance', items:14, img:u('1547949003-9792a18a2601',600) },
  { name:'Modern Minimal', items:8, img:u('1553062407-98eeb64c6a62',600) },
];

export const articles = [
  { title:'Why Tannora Bags Define Everyday Luxury', text:'Luxury should feel effortless. Our bags are designed for daily use without compromising elegance.', img:models.blog[0] },
  { title:'Where Timeless Leather Meets Modern Luxury', text:'Luxury is more than a statement — it is a craft perfected over time, stitch by stitch.', img:models.blog[1] },
  { title:'Crafted for Those Who Choose Quiet Luxury', text:'Designed for those who appreciate understated elegance over loud trends, with rich natural grain.', img:models.blog[2] },
  { title:'How to Style a Structured Tote', text:'From tailored coats to weekend denim, the structured tote anchors every look.', img:models.blog[3] },
];
