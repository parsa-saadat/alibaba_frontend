import PublicTrustBadge from './PublicTrustBadge';
import {Link} from 'react-router-dom';
import {userFullName} from '../../utils/helpers/user';
import {t} from '../../i18n/runtime';
import ChatNowButton from '../chat/ChatNowButton';
export default function SellerIdentityCard({seller,sellerId,productId,advertiserName,contactPhone,link=true}){
 const id=seller?._id||sellerId;
 const name=userFullName(seller)||t('ad.sellerProfile');
 return <section className="card rounded-2xl p-5 space-y-3 seller-identity" data-testid="seller-identity"><h2 className="font-black">{link?<Link to={`/seller-profile/${id}`}>{name}</Link>:name}</h2><PublicTrustBadge trusted={seller?.seller_trust===true} showUntrusted/>{(advertiserName||contactPhone)&&<div className="listing-contact space-y-2 border-t border-theme pt-3">{advertiserName&&<p className="font-bold text-sm">{advertiserName}</p>}{contactPhone&&<a className="text-accent block text-sm" dir="ltr" href={`tel:${contactPhone}`}>{contactPhone}</a>}</div>}<ChatNowButton seller_id={id} product_id={productId} variant="solid" className="w-full"/></section>;
}
