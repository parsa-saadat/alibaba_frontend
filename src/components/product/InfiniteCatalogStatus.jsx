import {useEffect,useRef} from 'react';
import {t} from '../../i18n/runtime';
export default function InfiniteCatalogStatus({feed}){
 const sentinel=useRef(null);
 useEffect(()=>{
  if(feed.loading||feed.error||!feed.more||typeof IntersectionObserver==='undefined')return;
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))feed.load();},{rootMargin:'300px'});
  if(sentinel.current)observer.observe(sentinel.current);
  return()=>observer.disconnect();
 },[feed.loading,feed.error,feed.more,feed.items.length,feed.load]);
 return <div className="infinite-catalog-status text-center py-5" data-testid="infinite-catalog-status">
 {feed.loading&&<p role="status" className="sr-only">{t('در حال دریافت کالاها…')}</p>}
 {feed.error&&<div role="status"><p className="text-sm muted">{t('خطا در دریافت محصولات')}</p><button type="button" onClick={feed.load} className="btn-ghost mt-3">{t('تلاش مجدد ')}</button></div>}
 <div ref={sentinel} data-testid="catalog-sentinel" aria-hidden="true" style={{height:1}}/>
 {!feed.loading&&!feed.error&&feed.more&&<button type="button" className="btn-ghost" onClick={feed.load}>{t('مشاهده بیشتر ')}</button>}
 {!feed.loading&&!feed.error&&!feed.more&&feed.items.length>0&&<p className="text-xs muted">{t('mobileMarket.end')}</p>}
 </div>;
}
