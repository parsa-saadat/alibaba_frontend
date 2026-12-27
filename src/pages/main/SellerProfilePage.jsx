import {useEffect,useState} from 'react';
import {useParams} from 'react-router-dom';
import axios from 'axios';
import {API} from '../../config/api';
import {t} from '../../i18n/runtime';
import usePublicSeller from '../../hooks/usePublicSeller';
import SellerIdentityCard from '../../components/product/SellerIdentityCard';
import ProductComponent from '../../components/product/ProductComponent';
export default function SellerProfilePage(){
 const {id}=useParams();
 const {seller,error:sellerError}=usePublicSeller(id);
 const sellerId=seller?._id;
 const [products,setProducts]=useState([]),[page,setPage]=useState(1),[totalPages,setTotal]=useState(1),[loading,setLoading]=useState(true),[error,setError]=useState(false);
 useEffect(()=>{
  const c=new AbortController();setLoading(true);setError(false);setPage(1);setProducts([]);
  if(!sellerId)return()=>c.abort();
  axios.get(`${API}/product`,{signal:c.signal,params:{seller_id:sellerId,page:1,limit:12}}).then(r=>{if(c.signal.aborted)return;setProducts(r.data.body?.data||[]);setTotal(r.data.body?.totalPages||1);}).catch(()=>{if(!c.signal.aborted)setError(true);}).finally(()=>{if(!c.signal.aborted)setLoading(false);});
  return()=>c.abort();
 },[sellerId]);
 const more=async()=>{setLoading(true);try{const r=await axios.get(`${API}/product`,{params:{seller_id:seller._id,page:page+1,limit:12}});setProducts(p=>[...p,...(r.data.body?.data||[])]);setPage(p=>p+1);}catch{setError(true);}finally{setLoading(false);}};
 return <div className="site-width max-w-7xl mx-auto px-4 py-6 space-y-6">{error||sellerError?<p role="alert">{t('catalog.loadError')}</p>:seller?<><SellerIdentityCard seller={seller} productId={products[0]?._id} contactPhone={products[0]?.contact_phone} advertiserName={products[0]?.advertiser_name} link={false}/><h2 className="font-bold">{t('ad.sellerAds')}</h2><div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">{products.map(p=><ProductComponent key={p._id} product={p}/>)}</div>{page<totalPages&&<button className="btn-ghost" disabled={loading} onClick={more}>{t('مشاهده بیشتر')}</button>}</>:<div className="skeleton h-40 rounded-2xl"/>}</div>;
}
