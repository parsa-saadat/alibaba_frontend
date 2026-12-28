import {useCallback,useEffect,useState} from 'react';
import axios from 'axios';
import {Link} from 'react-router-dom';
import {Sparkles,Crown,Clock,Package,Image as ImageIcon,Check,ArrowUpRight,RefreshCw,Layers} from 'lucide-react';
import {t,formatMoney,formatNumber} from '../../i18n/runtime';
import {API} from '../../config/api';
import {authHeaders} from '../../utils/helpers/storage';
import {useShop} from '../../contexts/ShopContext';
import {getList,getId} from '../../utils/helpers/response';
import {hasDiscount,finalPrice} from '../../utils/helpers/format';
import PanelPageHeader from '../../components/panel/PanelPageHeaderComponent';
import PlanOverview,{planTiming} from '../../components/panel/PlanOverview';
function Feature({icon:Icon,label,value}){return <li className="seller-plan-feature"><span><Icon size={16}/></span><span>{label}</span><b>{value}</b></li>;}
export default function PlansPage(){
 const {user}=useShop();
 const [plans,setPlans]=useState([]),[currentPlan,setCurrentPlan]=useState(null),[loading,setLoading]=useState(true),[failed,setFailed]=useState(false);
 const activeId=getId(user?.seller_plan?.plan_id);
 const load=useCallback(async()=>{setLoading(true);setFailed(false);try{
  const response=await axios.get(`${API}/plan`,{...authHeaders(),params:{limit:100}});
  const available=getList(response).filter(p=>!p.status||p.status==='ACTIVE').sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
  setPlans(available);const active=available.find(p=>getId(p)===activeId);
  if(active)setCurrentPlan(active);else if(activeId){try{const r=await axios.get(`${API}/plan/${activeId}`,authHeaders());setCurrentPlan(r.data.body||null);}catch{setCurrentPlan(null);}}else setCurrentPlan(null);
 }catch{setFailed(true);}finally{setLoading(false);}},[activeId]);
 useEffect(()=>{load();},[load]);
 const capacity=value=>value==null?t('نامحدود'):formatNumber(value);
 return <div className="space-y-5 seller-plans-page">
  <PanelPageHeader icon={Sparkles} title={t('پلن‌های فروشندگی')} subtitle={t('catalog.plansInfo')} onRefresh={load} refreshing={loading}/>
  {!loading&&!failed&&currentPlan&&<PlanOverview plan={currentPlan} startAt={user?.seller_plan?.start_at} hasPlan/>}
  {failed?<div className="card rounded-3xl p-10 text-center space-y-4" role="alert"><p className="muted text-sm">{t('catalog.loadError')}</p><button className="btn-ghost inline-flex items-center gap-2" onClick={load}><RefreshCw size={15}/>{t('plans.retry')}</button></div>:loading?<div className="seller-plan-grid" role="status">{[0,1,2].map(n=><div className="card rounded-3xl p-6 space-y-5" key={n}><div className="skeleton h-6 w-2/3"/><div className="skeleton h-12 w-3/4"/><div className="skeleton h-36 rounded-2xl"/></div>)}</div>:plans.length===0?<div className="card ads-empty"><Layers size={32}/><p>{t('plans.empty')}</p></div>:<div className="seller-plan-grid">{plans.map(plan=>{
   const timing=planTiming(plan,user?.seller_plan?.start_at);
   const active=getId(plan)===activeId&&!timing.expired;
   const discounted=hasDiscount(plan);
   return <article key={getId(plan)} className={`card seller-plan-card${plan.is_featured?' is-featured':''}${active?' is-current':''}`}>
    <div className="seller-plan-ribbon">{plan.is_featured?<span><Crown size={13}/>{t('ویژه')}</span>:<span className="plan-standard-label"><Layers size={13}/>{t('پلن‌ها')}</span>}{active&&<span className="plan-status"><Check size={11}/>{t('plans.current')}</span>}</div>
    <div className="seller-plan-heading"><span className="seller-plan-symbol">{plan.is_featured?<Crown size={25}/>:<Package size={25}/>}</span><h2 className="font-black text-xl">{plan.name}</h2><span className="seller-plan-duration"><Clock size={12}/>{plan.duration_days==null?t('نامحدود'):t('{{v0}} روزه',{v0:formatNumber(plan.duration_days)})}</span>{plan.description&&<p className="text-xs muted leading-6 mt-3">{plan.description}</p>}</div>
    <div className="seller-plan-price">{discounted&&<div className="flex items-center gap-2 mb-2"><del className="text-xs muted">{formatMoney(plan.price?.amount||0,plan.price?.currency||'USD')}</del><span className="plan-discount">{formatNumber(plan.discount.percentage)}%</span></div>}<strong>{formatMoney(finalPrice(plan),plan.price?.currency||'USD')}</strong></div>
    <ul className="space-y-3 flex-1"><Feature icon={Package} label={t('محصولات')} value={capacity(plan.features?.max_products)}/><Feature icon={ImageIcon} label={t('plans.images')} value={capacity(plan.features?.max_images_per_product)}/><Feature icon={ImageIcon} label={t('video.countLimit')} value={capacity(plan.features?.max_videos_per_product||0)}/><Feature icon={ImageIcon} label={t('video.sizeLimit')} value={capacity(plan.features?.max_video_size_mb||0)}/><Feature icon={Clock} label={t('مدت اعتبار')} value={plan.duration_days==null?t('نامحدود'):t('{{v0}} روز',{v0:formatNumber(plan.duration_days)})}/></ul>
    <div className="seller-plan-action">{active?<span className="plan-current-action"><Check size={16}/>{t('plans.current')}</span>:<Link to="/contact" className={`${plan.is_featured?'btn-primary':'btn-ghost'} w-full inline-flex justify-center items-center gap-2 text-sm`}>{t('account.support')}<ArrowUpRight size={15}/></Link>}</div>
   </article>;
  })}</div>}
 </div>;
}
