import {Link} from 'react-router-dom';
import {Crown,Clock,CalendarDays,Package,Image as ImageIcon,ArrowUpRight,Sparkles} from 'lucide-react';
import {t,formatNumber} from '../../i18n/runtime';
import {formatDate} from '../../utils/helpers/format';
export function planTiming(plan,startAt){
 const start=startAt?new Date(startAt):null;
 const validStart=start&&!Number.isNaN(start.getTime())?start:null;
 const unlimited=plan?.duration_days===null;
 const expires=validStart&&Number(plan?.duration_days)>0?new Date(validStart.getTime()+Number(plan.duration_days)*86400000):null;
 return {start:validStart,expires,unlimited,expired:!!expires&&expires.getTime()<=Date.now()};
}
export default function PlanOverview({plan,loading,startAt,hasPlan,settings=false}){
 if(loading)return <div className="card rounded-3xl p-6 space-y-4" role="status"><div className="skeleton h-6 w-1/2"/><div className="skeleton h-20 rounded-2xl"/></div>;
 if(!hasPlan||!plan)return <section className="card plan-overview plan-overview-empty"><span className="plan-overview-icon"><Sparkles size={24}/></span><div className="flex-1 min-w-0"><h2 className="font-black text-sm">{t('پلن فعالی ندارید ')}</h2><p className="muted text-xs mt-2 leading-6">{t('catalog.plansInfo')}</p></div><Link to={settings?'/seller/plans':'/contact'} className="btn-primary inline-flex items-center gap-2 text-xs">{t(settings?'پلن‌ها':'account.support')}<ArrowUpRight size={14}/></Link></section>;
 const timing=planTiming(plan,startAt);
 return <section className="card plan-overview" data-testid="active-plan-overview">
  <div className="plan-overview-top"><span className="plan-overview-icon"><Crown size={24}/></span><div className="flex-1 min-w-0"><p className="text-xs muted mb-1">{t('plans.current')}</p><h2 className="font-black text-lg break-words">{plan.name}</h2>{plan.description&&<p className="text-xs muted mt-1 leading-6">{plan.description}</p>}</div><span className={`plan-status${timing.expired?' is-expired':''}`}>{t(timing.expired?'منقضی شده':'فعال')}</span></div>
  <div className="plan-overview-stats">
   <div><Clock size={15}/><span>{t('مدت اعتبار')}</span><b>{timing.unlimited?t('نامحدود'):plan.duration_days? t('{{v0}} روز',{v0:formatNumber(plan.duration_days)}):'—'}</b></div>
   <div><CalendarDays size={15}/><span>{t('پایان')}</span><b>{timing.unlimited?t('نامحدود'):timing.expires?formatDate(timing.expires):'—'}</b></div>
   <div><Package size={15}/><span>{t('محصولات')}</span><b>{plan.features?.max_products==null?t('نامحدود'):formatNumber(plan.features.max_products)}</b></div>
   <div><Package size={15}/><span>{t('video.countLimit')}</span><b>{formatNumber(plan.features?.max_videos_per_product||0)}</b></div>
   <div><Package size={15}/><span>{t('video.sizeLimit')}</span><b>{formatNumber(plan.features?.max_video_size_mb||0)}</b></div>
   <div><ImageIcon size={15}/><span>{t('plans.images')}</span><b>{plan.features?.max_images_per_product==null?t('نامحدود'):formatNumber(plan.features.max_images_per_product)}</b></div>
  </div>
  {settings&&<div className="plan-overview-footer"><Link to="/seller/plans" className="btn-ghost inline-flex items-center gap-2 text-xs">{t('plans.view')}<ArrowUpRight size={14}/></Link></div>}
 </section>;
}
