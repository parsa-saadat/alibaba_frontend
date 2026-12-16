import {Link} from 'react-router-dom';
import {t,formatNumber} from '../../i18n/runtime';
import SellerIdentityCard from '../product/SellerIdentityCard';
import {productImages,formatPrice,finalPrice} from '../../utils/helpers/format';
import StorageImage from '../common/StorageImageComponent';
export default function SupplierCardComponent({store}){
 const seller=store.seller||{_id:store._id};
 return <article className="card rounded-2xl p-3 space-y-3"><SellerIdentityCard seller={seller} sellerId={store._id} productId={store.matched_products?.[0]?._id} contactPhone={store.matched_products?.[0]?.contact_phone} advertiserName={store.matched_products?.[0]?.advertiser_name}/><p className="text-xs muted">{formatNumber(store.matched_count||0)} {t('محصولات')}</p>{store.min_price!=null&&<p className="font-bold text-sm">{formatPrice(store.min_price,store.display_currency||'USD')}{store.max_price!==store.min_price&&` — ${formatPrice(store.max_price,store.display_currency||'USD')}`}</p>}<div className="flex gap-3 overflow-x-auto pb-2">{(store.matched_products||[]).map(p=><Link className="w-28 shrink-0 space-y-2 text-xs" key={p._id} to={`/product/${p._id}`}><div className="aspect-square rounded-xl overflow-hidden"><StorageImage file={productImages(p)[0]} alt={p.name} className="w-full h-full object-contain" compact/></div><b className="block">{formatPrice(finalPrice(p),p.price?.currency)}</b><span className="line-clamp-2">{p.name}</span></Link>)}</div></article>;
}
export function SupplierSkeleton(){return <div role="status" className="card rounded-2xl p-5 space-y-3"><div className="skeleton h-6 w-1/2"/><div className="skeleton h-12"/><div className="skeleton h-32"/></div>;}
