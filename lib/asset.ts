// The standalone preview supplies the same files inline.
export function asset(path:string){
 return (globalThis as {shopAssets?:Record<string,string>}).shopAssets?.[path]??path;
}
export function linkFor(hash:string){
 const url=new URL(location.href);
 url.hash=hash;
 return url.protocol==="file:"?url.hash:url.href;
}
