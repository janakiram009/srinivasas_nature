/* =========================================================
   data.js — mock catalogue.
   Replace this file with an API call (fetch('/api/products'))
   when a backend is available; the rest of the code only
   relies on the shape of each product object below.
   ========================================================= */

const CATEGORIES = [
  { id: "fruits",     name: "Fresh Fruits",      emoji: "🍎" },
  { id: "vegetables", name: "Vegetables",        emoji: "🥦" },
  { id: "dairy",      name: "Dairy & Eggs",      emoji: "🥚" },
  { id: "grains",     name: "Grains & Pulses",   emoji: "🌾" },
  { id: "pantry",     name: "Oils & Pantry",     emoji: "🫙" },
  { id: "beverages",  name: "Teas & Beverages",  emoji: "🍵" }
];

/* bg = tile colour behind the emoji "image" */
const PRODUCTS = [
  { id: 1,  name: "Alphonso Mangoes",       category: "fruits",     price: 420, oldPrice: 499, unit: "1 kg",    rating: 4.8, reviews: 214, emoji: "🥭", bg: "#fbe5b6", badge: "sale", stock: 24, origin: "Ratnagiri, Maharashtra", featured: true,
    description: "Hand-picked, naturally ripened Alphonso mangoes grown without chemical sprays. Sweet, fragrant and fibre-free." },
  { id: 2,  name: "Red Apples",             category: "fruits",     price: 260, unit: "1 kg",    rating: 4.5, reviews: 132, emoji: "🍎", bg: "#f7d4cc", stock: 40, origin: "Shimla, Himachal Pradesh", featured: true,
    description: "Crisp hill apples from certified organic orchards. Great for snacking, salads and baking." },
  { id: 3,  name: "Bananas (Robusta)",      category: "fruits",     price: 70,  unit: "1 dozen", rating: 4.4, reviews: 98,  emoji: "🍌", bg: "#fbf0b8", stock: 60, origin: "Jalgaon, Maharashtra",
    description: "Naturally ripened bananas — no carbide, no ethylene. Rich in potassium and natural energy." },
  { id: 4,  name: "Pomegranate",            category: "fruits",     price: 240, unit: "1 kg",    rating: 4.6, reviews: 76,  emoji: "🍇", bg: "#ecd2e0", badge: "new", stock: 8, origin: "Solapur, Maharashtra",
    description: "Juicy ruby-red arils packed with antioxidants. Grown using drip irrigation and compost." },
  { id: 5,  name: "Broccoli",               category: "vegetables", price: 90,  unit: "500 g",   rating: 4.3, reviews: 64,  emoji: "🥦", bg: "#d6e8c8", stock: 30, origin: "Ooty, Tamil Nadu", featured: true,
    description: "Tight, deep-green florets harvested fresh every morning. Steam, roast or stir-fry." },
  { id: 6,  name: "Heirloom Tomatoes",      category: "vegetables", price: 60,  oldPrice: 80, unit: "1 kg", rating: 4.5, reviews: 151, emoji: "🍅", bg: "#f6cfc4", badge: "sale", stock: 45, origin: "Kolar, Karnataka",
    description: "Old-variety desi tomatoes with real tang and flavour. Perfect for curries and salads." },
  { id: 7,  name: "Carrots",                category: "vegetables", price: 55,  unit: "500 g",   rating: 4.4, reviews: 88,  emoji: "🥕", bg: "#fbdcc0", stock: 50, origin: "Nilgiris, Tamil Nadu",
    description: "Sweet, crunchy carrots grown in mineral-rich hill soil. Ideal for juicing and halwa." },
  { id: 8,  name: "Baby Spinach",           category: "vegetables", price: 45,  unit: "250 g",   rating: 4.2, reviews: 41,  emoji: "🥬", bg: "#d3e6c4", stock: 5, origin: "Pune, Maharashtra",
    description: "Tender, washed baby spinach leaves. Iron-rich and ready for salads, smoothies and palak dishes." },
  { id: 9,  name: "A2 Cow Milk",            category: "dairy",      price: 95,  unit: "1 L",     rating: 4.9, reviews: 302, emoji: "🥛", bg: "#eef0f2", badge: "new", stock: 35, origin: "Gir farms, Gujarat", featured: true,
    description: "Pure A2 milk from grass-fed Gir cows. Delivered chilled within 12 hours of milking." },
  { id: 10, name: "Free-Range Eggs",        category: "dairy",      price: 120, unit: "6 pcs",   rating: 4.7, reviews: 187, emoji: "🥚", bg: "#f4ead8", stock: 42, origin: "Nashik, Maharashtra", featured: true,
    description: "Eggs from hens that roam freely and eat a natural, antibiotic-free diet." },
  { id: 11, name: "Desi Ghee",              category: "dairy",      price: 750, oldPrice: 850, unit: "500 ml", rating: 4.9, reviews: 410, emoji: "🧈", bg: "#fbeab5", badge: "sale", stock: 18, origin: "Rajasthan", featured: true,
    description: "Traditional bilona-churned ghee made from cultured A2 curd. Rich aroma, golden grain." },
  { id: 12, name: "Brown Basmati Rice",     category: "grains",     price: 210, unit: "1 kg",    rating: 4.5, reviews: 119, emoji: "🍚", bg: "#efe3cf", stock: 70, origin: "Dehradun, Uttarakhand",
    description: "Unpolished long-grain basmati with its bran intact. Nutty flavour, high fibre." },
  { id: 13, name: "Toor Dal",               category: "grains",     price: 180, unit: "1 kg",    rating: 4.6, reviews: 143, emoji: "🫘", bg: "#f5dfb0", stock: 55, origin: "Latur, Maharashtra",
    description: "Unpolished, unadulterated toor dal. Cooks soft and creamy for everyday sambar and dal." },
  { id: 14, name: "Foxtail Millet",         category: "grains",     price: 140, unit: "1 kg",    rating: 4.3, reviews: 52,  emoji: "🌾", bg: "#ede4c4", badge: "new", stock: 26, origin: "Anantapur, Andhra Pradesh",
    description: "Ancient, gluten-free millet. A low-GI replacement for rice in upma, pongal and khichdi." },
  { id: 15, name: "Cold-Pressed Coconut Oil", category: "pantry",   price: 340, unit: "1 L",     rating: 4.8, reviews: 226, emoji: "🥥", bg: "#ece6dc", stock: 33, origin: "Kerala", featured: true,
    description: "Wood-pressed (chekku) from sun-dried copra. Unrefined, unbleached and full of natural aroma." },
  { id: 16, name: "Raw Forest Honey",       category: "pantry",     price: 390, unit: "500 g",   rating: 4.7, reviews: 168, emoji: "🍯", bg: "#f7dca0", stock: 20, origin: "Western Ghats", featured: true,
    description: "Unprocessed multi-flora honey collected by tribal communities. Never heated, never filtered." },
  { id: 17, name: "Jaggery Powder",         category: "pantry",     price: 110, unit: "1 kg",    rating: 4.4, reviews: 73,  emoji: "🟫", bg: "#e8d3bd", stock: 48, origin: "Kolhapur, Maharashtra",
    description: "Chemical-free jaggery from organic sugarcane. A mineral-rich swap for white sugar." },
  { id: 18, name: "Masala Chai Blend",      category: "beverages",  price: 220, unit: "250 g",   rating: 4.6, reviews: 95,  emoji: "🍵", bg: "#e3e8d2", stock: 29, origin: "Assam",
    description: "Strong Assam CTC blended with whole cardamom, ginger and cinnamon. Brew it the classic way." },
  { id: 19, name: "Green Tea Leaves",       category: "beverages",  price: 280, unit: "100 g",   rating: 4.5, reviews: 61,  emoji: "🌿", bg: "#d5e7cc", stock: 22, origin: "Darjeeling, West Bengal",
    description: "First-flush whole-leaf green tea. Light, grassy and gently sweet." },
  { id: 20, name: "Cold-Pressed Orange Juice", category: "beverages", price: 150, unit: "500 ml", rating: 4.2, reviews: 38, emoji: "🍊", bg: "#fbdab0", stock: 3, origin: "Nagpur, Maharashtra",
    description: "100% juice from Nagpur oranges. No added sugar, water or preservatives. Keep refrigerated." }
];

const COUPONS = {
  ORGANIC10: { type: "percent", value: 10, label: "10% off" },
  FRESH50:   { type: "flat",    value: 50, label: "₹50 off" }
};

const SHIPPING = { freeAbove: 499, fee: 40 };
