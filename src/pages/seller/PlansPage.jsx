import { useEffect,useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { t,formatMoney,formatNumber } from '../../i18n/runtime';
import { API } from '../../config/api';
import { authHeaders } from '../../utils/helpers/storage';
import { useShop } from '../../contexts/ShopContext';
export default function PlansPage(){
 const {user}=useShop();const [plans,setPlans]=useState(null);const [failed,setFailed]=useState(false);
 useEffect(()=>{const c=new AbortController();axios.get(`${API}/plan`,{...authHeaders(),params:{limit:100},signal:c.signal}).then(r=>{const b=r.data?.body;setPlans((Array.isArray(b)?b:b?.data||[]).filter(p=>!p.status||p.status==='ACTIVE'));}).catch(e=>{if(!c.signal.aborted)setFailed(true);});return()=>c.abort();},[]);
 const active=String(user?.seller_plan?.plan_id?._id||user?.seller_plan?.plan_id||'');
 return <div className="p-4 space-y-5"><h1 className="text-xl font-black">{t('پلن‌ها')}</h1><p className="text-sm muted">{t('catalog.plansInfo')}</p>{failed?<p role="alert">{t('catalog.loadError')}</p>:plans===null?<div role="status" className="skeleton h-40 rounded-2xl"/>:<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{plans.map(p=><section className="card p-5 rounded-2xl space-y-3" key={p._id}><h2 className="font-black">{p.name}</h2>{active===String(p._id)&&<span className="chip">{t('فعال')}</span>}<p>{formatMoney(p.price?.amount||0,p.price?.currency||'USD')}</p><dl className="text-sm space-y-2">{[['محصولات',p.features?.max_products]].map(([label,n])=><div className="flex justify-between" key={label}><dt>{t(label)}</dt><dd>{n==null?t('نامحدود'):formatNumber(n)}</dd></div>)}</dl></section>)}</div>}<Link to="/contact" className="btn-ghost">{t('account.support')}</Link></div>;
}
