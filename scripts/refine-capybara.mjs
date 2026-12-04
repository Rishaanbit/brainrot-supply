import sharp from 'sharp';
// Keep the original print intact; remove only the connected black backdrop.
const {data,info:{width,height}}=await sharp('public/images/mockups/capybara-life-tee.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
const n=width*height, seen=new Uint8Array(n), queue=new Int32Array(n);let head=0,tail=0;
function visit(i){if(seen[i]||Math.max(data[i*4],data[i*4+1],data[i*4+2])>65)return;seen[i]=1;queue[tail++]=i;}
for(let x=0;x<width;x++){visit(x);visit((height-1)*width+x)}
for(let y=0;y<height;y++){visit(y*width);visit(y*width+width-1)}
while(head<tail){const i=queue[head++],x=i%width;if(x)visit(i-1);if(x<width-1)visit(i+1);if(i>=width)visit(i-width);if(i<n-width)visit(i+width)}
// Ignore the source image's one-pixel border, outside the garment bounds.
for(let i=0;i<n;i++)if(seen[i]||Math.floor(i/width)>1900)data[i*4+3]=0;
const shirt=await sharp(data,{raw:{width,height,channels:4}}).trim({background:'#00000000',threshold:5}).resize(820,820,{fit:'inside'}).png().toBuffer();
const m=await sharp(shirt).metadata();
await sharp({create:{width:1000,height:1000,channels:4,background:'#00000000'}}).composite([{input:shirt,left:Math.round((1000-m.width)/2),top:Math.round((1000-m.height)/2)}]).webp({lossless:true}).toFile('public/images/mockups/normalized/capybara-life-tee.webp');
