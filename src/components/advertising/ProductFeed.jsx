import {useEffect,useState,useRef,Fragment} from 'react';
import axios from 'axios';
import {API} from '../../config/api';
import {advertisementSlot} from './feedSchedule';
import {t} from '../../i18n/runtime';
import StorageImage from '../common/StorageImageComponent';
function FeedBanner({banner}){
 const ref=useRef(null),[height,setHeight]=useState(null);
 useEffect(()=>{
  const card=ref.current?.previousElementSibling;
  if(!card)return undefined;
  const update=()=>{const value=card.getBoundingClientRect().height;if(value>0)setHeight(value);};
  update();const observer=new ResizeObserver(update);observer.observe(card);
  return()=>observer.disconnect();
 },[]);
 const target=banner.phone?`tel:${banner.phone}`:banner.link;
 const Tag=target?'a':'div';
 return <Tag ref={ref} className="ad-feed-card" href={target||undefined} style={height?{height,aspectRatio:'auto'}:undefined} data-testid="feed-advertisement" aria-label={`${t('ads.sponsored')}: ${banner.title}`}><span className="ad-feed-backdrop" aria-hidden="true"><StorageImage file={banner.image_id} alt="" className="ad-feed-blur" compact/></span><StorageImage file={banner.image_id} alt={banner.title} className="ad-feed-image"/></Tag>;
}
export default function ProductFeed({products,renderProduct}){
 const [banners,setBanners]=useState([]);
 useEffect(()=>{const c=new AbortController();axios.get(`${API}/advertisements`,{signal:c.signal}).then(r=>setBanners(Array.isArray(r.data.body)?r.data.body:[])).catch(()=>{});return()=>c.abort();},[]);
 return products.map((product,index)=>{
  const slot=advertisementSlot(index+1);
  const banner=slot>=0&&banners.length?banners[slot%banners.length]:null;
  return <Fragment key={product._id||product.id}>{renderProduct(product)}{banner&&<FeedBanner banner={banner}/>}</Fragment>;
 });
}
