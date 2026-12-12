import {asset} from "../lib/asset";
export default function ShopHeroArt() {
  return <img className="shop-comic-art" src={asset("images/cat-laptop-banner.webp")} alt="" width={2172} height={724} decoding="async" fetchPriority="high"/>;
}
