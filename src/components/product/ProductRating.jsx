import {Star} from 'lucide-react';
import {t,formatNumber} from '../../i18n/runtime';
export default function ProductRating({product}){
 const rating=Math.max(0,Math.min(5,Number(product.rating)||0)),count=Number(product.review_count)||0;
 return <a href="#product-reviews" className="ad-product-rating" aria-label={`${formatNumber(rating)} / 5 · ${formatNumber(count)} ${t('reviews.title')}`}><span dir="ltr" className="ad-stars" aria-hidden="true">{[1,2,3,4,5].map(n=><Star key={n} size={13} fill={n<=Math.round(rating)?'currentColor':'none'}/>)}</span><span>{formatNumber(rating)} · {formatNumber(count)} {t('ad.comments')}</span></a>;
}
