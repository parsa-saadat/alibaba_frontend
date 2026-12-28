import {useEffect,useRef,useState} from 'react';
import axios from 'axios';
import {Video,Upload,X,Loader2} from 'lucide-react';
import {API} from '../../config/api';
import {authHeaders} from '../../utils/helpers/storage';
import {t,formatNumber} from '../../i18n/runtime';
export default function ProductVideoEditor({ids=[],onChange,onBusyChange,disabled=false,productId=''}){
 const input=useRef(null);
 const [limits,setLimits]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{const c=new AbortController();setLimits(null);axios.get(`${API}/product-video-limits`,{...authHeaders(),params:productId?{product_id:productId}:{},signal:c.signal}).then(r=>setLimits(r.data.body)).catch(()=>{if(!c.signal.aborted)setLimits({max_videos_per_product:0,max_video_size_mb:0});});return()=>c.abort();},[productId]);
 const upload=async e=>{
  const files=Array.from(e.target.files||[]);e.target.value='';if(!files.length||!limits)return;
  setError('');
  if(ids.length+files.length>limits.max_videos_per_product||files.some(f=>f.size>limits.max_video_size_mb*1024*1024||!['video/mp4','video/webm'].includes(f.type))){setError(t('video.invalid'));return;}
  setBusy(true);onBusyChange(true);let next=[...ids];
  try{for(const file of files){const data=new FormData();data.append('file',file);const r=await axios.post(`${API}/product-videos`,data,authHeaders());next.push(r.data.body._id);onChange([...next]);}}
  catch(err){setError(err.response?.data?.message||t('catalog.loadError'));}
  finally{setBusy(false);onBusyChange(false);}
 };
 return <section className="product-video-editor space-y-4" data-testid="product-video-editor"><header className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-black text-sm inline-flex items-center gap-2"><Video size={18}/>{t('video.title')}</h3><button type="button" className="btn-ghost inline-flex items-center gap-2 text-xs" disabled={disabled||busy||!limits?.max_videos_per_product||ids.length>=limits.max_videos_per_product} onClick={()=>input.current?.click()}>{busy?<Loader2 size={15} className="animate-spin"/>:<Upload size={15}/>}{t('video.upload')}</button></header>
 <p className="text-xs muted leading-6">{!limits?t('chat.loading'):limits.max_videos_per_product?t('video.limits',{v0:formatNumber(limits.max_videos_per_product),v1:formatNumber(limits.max_video_size_mb)}):t('video.disabled')}</p><p className="text-xs muted">{t('video.formats')}</p>
 <input ref={input} type="file" accept="video/mp4,video/webm" multiple className="sr-only" aria-label={t('video.upload')} disabled={disabled||busy||!limits?.max_videos_per_product} onChange={upload}/>
 {error&&<p role="alert" className="ads-error">{error}</p>}
 {ids.map((id,index)=><div className="product-video-editor-row" key={id}><Video size={22}/><div className="min-w-0 flex-1"><b className="text-xs">{t('video.number',{v0:formatNumber(index+1)})}</b><span className="block muted text-[10px] truncate" dir="ltr">{id}</span></div><button type="button" className="btn-ghost !p-2" disabled={disabled||busy} aria-label={t('video.remove')} onClick={()=>onChange(ids.filter(value=>value!==id))}><X size={15}/></button></div>)}
 </section>;
}
