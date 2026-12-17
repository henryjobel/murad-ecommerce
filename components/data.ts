const u = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`;
const p = (id: number, w = 900) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export type Product = {
  id: string; name: string; price: number; compare?: number; badge?: string;
  img: string; img2: string; swatches: string[]; countdown?: boolean; desc: string;
};

export const products: Product[] = [
  { id:'p1', name:'Mini Bolide Women Bag', price:200, compare:260, badge:'23% OFF', img:p(8396731), img2:p(8006405), swatches:['#8a6f5c','#111','#d8ccbc'], desc:'Structured mini bowler in smooth leather with a soft sheen and roomy interior.' },
  { id:'p2', name:'Chain Bowler Bag', price:160, img:u('1548036328-c9fa89d128fa'), img2:p(19354497), swatches:['#5b2a2a','#111'], desc:'Everyday bowler with chain detail, made to carry from desk to dinner.' },
  { id:'p3', name:'Camel Suede Medium Flap', price:384, compare:480, badge:'SALE', img:p(8006405), img2:p(8989582), swatches:['#c19a6b','#efe6da'], desc:'Camel suede flap bag with a plush finish and magnetic closure.' },
  { id:'p4', name:'Lambskin Belt Bag', price:200, compare:240, badge:'17% OFF', img:p(27835299), img2:p(8396731), swatches:['#fff','#e8dccb','#111'], desc:'Feather-light lambskin belt bag for hands-free days.' },
  { id:'p5', name:'Drawstring Tassel Bag', price:480, img:p(5689076), img2:p(33475810), swatches:['#f4f2ef','#cdbba4'], desc:'Soft drawstring silhouette finished with hand-knotted tassels.' },
  { id:'p6', name:'Tan Leather Saddle Bag', price:400, img:p(5717985), img2:p(1152077), swatches:['#b07d4f','#111'], desc:'Sculpted saddle shape in vegetable-tanned leather.' },
  { id:'p7', name:'Gold Hardware Tote', price:344, compare:460, badge:'25% OFF', countdown:true, img:p(33475810), img2:p(5689076), swatches:['#d8b48f','#111','#fff'], desc:'Generous tote with polished gold hardware and suede lining.' },
  { id:'p8', name:'Chain Around Hobo', price:256, compare:320, badge:'SALE', img:u('1590739225287-bd31519780c3'), img2:p(23440284), swatches:['#efe6da','#111'], desc:'Slouchy hobo wrapped in a delicate chain strap.' },
  { id:'p9', name:'Shearling Check Flap Bag', price:280, img:p(8989582), img2:p(8006405), swatches:['#e6c9b8','#111'], desc:'Cozy shearling check with a structured top handle.' },
  { id:'p10', name:'Classic Jumbo Flap Bag', price:272, countdown:true, img:p(19354620), img2:p(19354497), swatches:['#f3d9d7','#fff','#111'], desc:'Quilted jumbo flap, an icon for every wardrobe.' },
  { id:'p11', name:'Light Pink Chain Flap', price:240, img:u('1566150905458-1bf1fc113f0d'), img2:p(8762159), swatches:['#f6d7da','#efe6da'], desc:'Blush chain flap with turn-lock detail.' },
  { id:'p12', name:'Leather Palladium Bag', price:208, img:u('1590874103328-eac38a683ce7'), img2:p(1152077), swatches:['#8a6f5c','#111'], desc:'Minimal palladium-finish bag with clean architectural lines.' },
  { id:'p13', name:'Structured City Tote', price:320, img:u('1614179689702-355944cd0918'), img2:p(5999943), swatches:['#111','#8a6f5c'], desc:'Architectural city tote that holds a laptop and more.' },
  { id:'p14', name:'Scarlet Top Handle Bag', price:290, compare:360, badge:'19% OFF', img:u('1584917865442-de89df76afd3'), img2:u('1587467512961-120760940315'), swatches:['#a63a2e','#111'], desc:'A confident top-handle silhouette in rich scarlet leather.' },
  { id:'p15', name:'Woven Market Bag', price:185, img:p(4464814), img2:p(7679471), swatches:['#d8ccbc','#111'], desc:'Hand-woven texture with a soft, unstructured drape.' },
  { id:'p16', name:'Noir Shoulder Bag', price:265, img:p(23440284), img2:u('1548036328-c9fa89d128fa'), swatches:['#111','#efe6da'], desc:'Understated noir shoulder bag for evening polish.' },
];

export const models = {
  heroLeft: p(14039949, 1100),
  heroRight: p(7760017, 1100),
  heroLeft2: p(10815474, 1100),
  heroRight2: p(14071241, 1100),
  editorial1: p(27127408, 900),
  editorial2: p(31529647, 900),
  editorialTall: p(8762159, 1200),
  story: p(15045199, 1600),
  storyVideo: 'https://videos.pexels.com/video-files/6649983/6649983-hd_1366_720_25fps.mp4',
  lookbook: [p(14039949,800), p(19354524,800), p(15045199,800), p(27127408,800)],
  shoppable: [p(14071241,800), p(10815474,800), p(8762159,800), p(7760017,800)],
  blog: [u('1524498250077-390f9e378fc0',800), p(7679471,800), p(9218538,800), u('1612902456551-333ac5afa26e',800)],
  insta: [p(8396731,700), p(14039949,700), p(8006405,700), p(15045199,700), p(8989582,700), p(7760017,700), p(33475810,700)],
  mega: [p(8006405,600), p(14039949,600), p(8396731,600)],
  newsletter: p(14039949, 700),
};

export const categories = [
  { name:'Timeless Designer', items:11, img:p(19354620,600) },
  { name:'Iconic Luxury Bags', items:17, img:u('1614179689702-355944cd0918',600) },
  { name:'Signature Handbags Edit', items:7, img:p(23440284,600) },
  { name:'Premium Leather', items:9, img:p(8006405,600) },
  { name:'Classic Elegance', items:14, img:p(8396731,600) },
  { name:'Modern Minimal', items:8, img:p(27835299,600) },
  { name:'Urban Chic', items:12, img:p(1152077,600) },
];

export const articles = [
  { title:'Why Tannora Bags Define Everyday Luxury', text:'Luxury should feel effortless. Our bags are designed for daily use without compromising elegance.', img:models.blog[0] },
  { title:'Where Timeless Leather Meets Modern Luxury', text:'Luxury is more than a statement — it is a craft perfected over time, stitch by stitch.', img:models.blog[1] },
  { title:'Crafted for Those Who Choose Quiet Luxury', text:'Designed for those who appreciate understated elegance over loud trends, with rich natural grain.', img:models.blog[2] },
  { title:'How to Style a Structured Tote', text:'From tailored coats to weekend denim, the structured tote anchors every look.', img:models.blog[3] },
];
