export type Product = { id: number; name: string; type: string; era: string; meme: string; price: number; color: string; design: string; bg: string; mockup: string; colorName?: string };
export const products: Product[] = [
  { id: 1, meme: "67", name: "The 6–7 Tee", type: "T-shirts", era: "Gen Alpha", price: 28, color: "#000000", design: "67", bg: "#90e0ef", mockup: "67 Tee.png" },
  { id: 7, meme: "Millennial classics", name: "Error 404: Brain Not Found", type: "Mugs", era: "Millennial", price: 18, color: "#ffffff", design: "404", bg: "#90e0ef", mockup: "error-404-mug-refined.webp", colorName: "White" },
  {"id":9,"name":"Skibidi Toilet Tee","meme":"Skibidi","mockup":"Skibidi Toilet Tee.png","type":"T-shirts","era":"Gen Alpha","price":28,"color":"#000000","design":"Skibidi Toilet Tee","bg":"#90e0ef"},
  {"id":10,"name":"Skibidi Tee","meme":"Skibidi","mockup":"Skibidi Tee.png","type":"T-shirts","era":"Gen Alpha","price":28,"color":"#000000","design":"Skibidi Tee","bg":"#90e0ef"},
  {"id":11,"name":"This Is Fine Tee","meme":"Millennial classics","mockup":"This is Fine Tee.png","type":"T-shirts","era":"Millennial","price":28,"color":"#000000","design":"This Is Fine Tee","bg":"#90e0ef"},
  {"id":12,"name":"Tung Tung Tung Sahur Tee","meme":"Italian brainrot","mockup":"Tung Tung Tung sahur (1).png","type":"T-shirts","era":"Gen Alpha","price":28,"color":"#000000","design":"Tung Tung Tung Sahur Tee","bg":"#90e0ef"},
  {"id":13,"name":"Tralalero Tralala Tee","meme":"Italian brainrot","mockup":"Tralalero Tralala.png","type":"T-shirts","era":"Gen Alpha","price":28,"color":"#000000","design":"Tralalero Tralala Tee","bg":"#90e0ef"},
  {"era":"Gen Z","color":"#000000","bg":"#90e0ef","design":"Tuff cat","id":14,"name":"Tuff Cat Tee","meme":"Tuff cat","type":"T-shirts","price":28,"mockup":"tuff-cat-tee.webp"},
  {"era":"Gen Z","color":"#00b4c2","bg":"#90e0ef","design":"Delulu","id":15,"name":"Delulu Is the Solulu Hoodie","meme":"Delulu","type":"Hoodies","price":58,"mockup":"delulu-hoodie.webp","colorName":"Turquoise"},
  {"era":"Gen Z","color":"#ffffff","bg":"#90e0ef","design":"Capybara","id":16,"name":"Capybara Life Tee","meme":"Capybara","type":"T-shirts","price":28,"mockup":"capybara-life-tee.webp","colorName":"White"},
  {"era":"Gen Z","color":"#000000","bg":"#90e0ef","design":"Daily dose of memes","id":17,"name":"Daily Dose of Memes Tee","meme":"Daily dose of memes","type":"T-shirts","price":28,"mockup":"daily-dose-of-memes-tee.webp"},
  ...[
    [18,"Mystery Tee Box",22,"One random catalog tee · $6 off"],
    [19,"Italian Brainrot Starter Pack",48,"Tung Tung + Tralalero · $8 off"],
    [20,"After Hours Tee",28,"Secret edition"],
    [21,"Animal Duo",48,"Tuff Cat + Capybara · $8 off"]
  ].map(([id,name,price,meme])=>({id:Number(id),name:String(name),price:Number(price),meme:String(meme),era:"Supply special",type:"Specials",color:"#121732",colorName:id===21?"Black + white":"Assorted",bg:"#ffdf80",design:"special",mockup:""}))
];

export const duoTees: Partial<Record<number, readonly [number,number]>> = {
  19: [12,13],
  21: [14,16],
};
