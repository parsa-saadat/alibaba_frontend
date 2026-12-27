import StorageImage from '../common/StorageImageComponent';
import PublicTrustBadge from './PublicTrustBadge';
import {Link} from 'react-router-dom';
import {userFullName} from '../../utils/helpers/user';
import {t} from '../../i18n/runtime';
import ChatNowButton from '../chat/ChatNowButton';
export default function SellerIdentityCard({seller,sellerId,productId,advertiserName,contactPhone,link=true}){
 const id=seller?._id||sellerId;
 const name=userFullName(seller)||t('ad.sellerProfile');
 const phone=String(contactPhone||'').trim();
 const displayName=String(advertiserName||'').trim()||name;
 return <section className="card rounded-2xl p-5 space-y-4 seller-identity" data-testid="seller-identity"><header className="seller-identity-header"><div className="seller-name-logo">{seller?.seller_logo_id&&<StorageImage file={seller.seller_logo_id} alt={t('logo.title')} className="seller-public-logo"/>}<div><span className="text-xs muted">{t('seller.label')}</span><h2 className="font-black">{link?<Link to={`/seller-profile/${id}`}>{displayName}</Link>:displayName}</h2>{seller?.company_name&&<p className="seller-company-name">{seller.company_name}</p>}</div></div><PublicTrustBadge trusted={seller?.seller_trust===true} showUntrusted/></header><div className="border-t border-theme pt-4"><ChatNowButton seller_id={id} product_id={productId} contact_phone={phone} variant="solid" className="w-full"/></div></section>;
}
