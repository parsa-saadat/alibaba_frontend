import {useEffect,useRef,useState} from 'react';
import {Megaphone,ImagePlus,Images,CheckCircle2,EyeOff,Search,Plus,Pencil,Trash2,Link2,Save,X,Loader2,AlertTriangle} from 'lucide-react';
import axios from 'axios';
import PanelPageHeader from '../../components/panel/PanelPageHeaderComponent';
import StatTile from '../../components/panel/StatTileComponent';
import StorageImage from '../../components/common/StorageImageComponent';
import {API} from '../../config/api';
import {authHeaders} from '../../utils/helpers/storage';
import {t,formatNumber} from '../../i18n/runtime';
const empty={title:'',image_id:'',link:'',active:true};
export default function AdvertisementsPage(){
 const [rows,setRows]=useState([]),[form,setForm]=useState(empty),[id,setId]=useState(null);
 const [busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(''),[loadError,setLoadError]=useState(false);
 const [search,setSearch]=useState(''),[filter,setFilter]=useState('all'),[deleteTarget,setDeleteTarget]=useState(null);
 const titleRef=useRef(null),editorRef=useRef(null),dialogRef=useRef(null);
 const load=async()=>{setLoading(true);setLoadError(false);try{const r=await axios.get(`${API}/admin/advertisements`,authHeaders());setRows(Array.isArray(r.data.body)?r.data.body:[]);}catch{setLoadError(true);}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 useEffect(()=>{if(deleteTarget)dialogRef.current?.showModal();else dialogRef.current?.close();},[deleteTarget]);
 const reset=()=>{setId(null);setForm(empty);setError('');};
 const focusEditor=()=>{editorRef.current?.scrollIntoView({behavior:'smooth',block:'start'});titleRef.current?.focus({preventScroll:true});};
 const upload=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;if(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)){setError(t('logo.help'));return;}setBusy(true);setError('');try{const fd=new FormData();fd.append('files',file);const r=await axios.post(`${API}/storage`,fd,authHeaders());setForm(v=>({...v,image_id:r.data.body[0]._id}));}catch(err){setError(err.response?.data?.message||t('catalog.loadError'));}finally{setBusy(false);}};
 const save=async e=>{e.preventDefault();setBusy(true);setError('');try{await axios({method:id?'put':'post',url:`${API}/admin/advertisements${id?'/'+id:''}`,data:form,...authHeaders()});reset();await load();}catch(err){setError(err.response?.data?.message||t('catalog.loadError'));}finally{setBusy(false);}};
 const remove=async()=>{setBusy(true);setError('');try{await axios.delete(`${API}/admin/advertisements/${deleteTarget._id}`,authHeaders());if(id===deleteTarget._id)reset();setDeleteTarget(null);await load();}catch(err){setError(err.response?.data?.message||t('catalog.loadError'));}finally{setBusy(false);}};
 const active=rows.filter(r=>r.active).length;
 const visible=rows.filter(r=>(filter==='all'||(filter==='active'?r.active:!r.active))&&`${r.title} ${r.link||''}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
 return <div className="space-y-5 ads-management">
  <PanelPageHeader icon={Megaphone} title={t('ads.manage')} subtitle={t('ads.panelSubtitle')} onRefresh={load} refreshing={loading||busy} actions={<button className="btn-ghost inline-flex items-center gap-2 !py-2 text-xs" disabled={busy} onClick={()=>{reset();focusEditor();}}><Plus size={15}/>{t('ads.create')}</button>}/>
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3"><StatTile label={t('ads.total')} value={loading?'—':formatNumber(rows.length)} icon={Images}/><StatTile label={t('ads.active')} value={loading?'—':formatNumber(active)} icon={CheckCircle2} tint="#17994f"/><StatTile label={t('ads.inactive')} value={loading?'—':formatNumber(rows.length-active)} icon={EyeOff}/></div>
  <div className="ads-workspace">
   <section ref={editorRef} className="card rounded-3xl overflow-hidden ads-editor">
    <header className="ads-section-header"><span className="ads-icon"><ImagePlus size={19}/></span><div><h2 className="font-black text-sm">{t(id?'ads.edit':'ads.create')}</h2><p className="text-xs muted mt-1">{t('ads.editorHelp')}</p></div>{id&&<button type="button" className="btn-ghost !p-2 ms-auto" disabled={busy} onClick={reset} aria-label={t('ads.cancel')}><X size={16}/></button>}</header>
    <form className="p-5 space-y-5" onSubmit={save}>
     {error&&<p role="alert" className="ads-error">{error}</p>}
     <label className="block text-xs font-bold">{t('ads.title')}<input ref={titleRef} className="input mt-2" required maxLength={120} disabled={busy} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
     <div><label className="ads-upload"><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy} onChange={upload} aria-label={t('ads.image')}/>{form.image_id?<StorageImage className="ad-admin-preview ads-editor-preview" file={form.image_id} alt={form.title}/>:<span className="ads-upload-icon"><ImagePlus size={28}/></span>}<span className="font-bold text-sm">{t(form.image_id?'ads.replaceImage':'ads.image')}</span><span className="text-xs muted">{t('logo.help')}</span>{busy&&<Loader2 className="animate-spin" size={18}/>}</label></div>
     <label className="block text-xs font-bold">{t('ads.link')}<span className="ads-link-input"><Link2 size={16}/><input className="input" dir="ltr" placeholder="https://example.com / tel:09123456789" aria-describedby="banner-link-help" maxLength={2000} disabled={busy} value={form.link} onChange={e=>setForm({...form,link:e.target.value})}/></span></label>

     <p id="banner-link-help" className="muted text-xs leading-6">{t('ads.linkHelp')}</p>
     <label className="ads-status-control"><span><b className="block text-sm">{t('ads.active')}</b><span className="text-xs muted">{t('ads.activeHint')}</span></span><input type="checkbox" checked={form.active} disabled={busy} onChange={e=>setForm({...form,active:e.target.checked})}/></label>
     <div className="ads-editor-note"><Megaphone size={16}/><p>{t('ads.help')}</p></div>
     <div className="flex gap-2"><button className="btn-primary flex-1 inline-flex justify-center items-center gap-2" disabled={busy||!form.image_id} type="submit">{busy?<Loader2 size={16} className="animate-spin"/>:<Save size={16}/>}{t('ads.save')}</button>{id&&<button type="button" className="btn-ghost" disabled={busy} onClick={reset}>{t('ads.cancel')}</button>}</div>
    </form>
   </section>
   <section className="card rounded-3xl overflow-hidden min-w-0">
    <header className="ads-section-header"><span className="ads-icon"><Images size={19}/></span><h2 className="font-black text-sm">{t('ads.list')}</h2><span className="ads-count ms-auto">{formatNumber(visible.length)}</span></header>
    <div className="ads-list-toolbar"><label className="ads-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('ads.search')} aria-label={t('ads.search')}/></label><select className="input" aria-label={t('ads.filter')} value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">{t('ads.all')}</option><option value="active">{t('ads.active')}</option><option value="inactive">{t('ads.inactive')}</option></select></div>
    <div className="p-4 sm:p-5 space-y-3" aria-busy={loading}>
     {loadError?<div className="ads-empty" role="alert"><AlertTriangle size={28}/><p>{t('catalog.loadError')}</p><button className="btn-ghost" onClick={load}>{t('plans.retry')}</button></div>:loading?<div role="status" className="space-y-3">{[0,1,2].map(n=><div key={n} className="skeleton h-32 rounded-2xl"/>)}</div>:visible.length===0?<div className="ads-empty"><Images size={32}/><h3 className="font-bold">{t(rows.length?'ads.noResults':'ads.empty')}</h3><p className="text-xs muted">{t('ads.editorHelp')}</p></div>:visible.map(row=><article className={`ads-banner-row${id===row._id?' is-editing':''}`} key={row._id}>
      <StorageImage file={row.image_id} alt={row.title} className="ads-list-thumbnail"/>
      <div className="ads-row-content"><span className={`ads-state${row.active?' is-active':''}`}><span/>{t(row.active?'ads.active':'ads.inactive')}</span><h3 className="font-black text-sm mt-2 break-words">{row.title}</h3><p className="ads-destination" dir={row.phone||row.link?'ltr':undefined}><Link2 size={12}/><span>{(row.phone?`tel:${row.phone}`:row.link)||t('ads.noLink')}</span></p><div className="ads-row-actions"><button className="btn-ghost" disabled={busy} onClick={()=>{setId(row._id);setForm({title:row.title,image_id:row.image_id,link:row.phone?`tel:${row.phone}`:row.link||'',active:row.active});setError('');focusEditor();}}><Pencil size={14}/>{t('ads.edit')}</button><button className="btn-ghost ads-delete" disabled={busy} onClick={()=>setDeleteTarget(row)}><Trash2 size={14}/>{t('ads.delete')}</button></div></div>
     </article>)}
    </div>
   </section>
  </div>
  <dialog ref={dialogRef} className="ads-delete-dialog card" aria-labelledby="ads-delete-title" onCancel={e=>{e.preventDefault();if(!busy)setDeleteTarget(null);}}><div className="ads-delete-icon"><Trash2 size={24}/></div><h2 id="ads-delete-title" className="font-black text-lg">{t('ads.confirmDelete')}</h2><p className="muted text-sm my-3 break-words">{deleteTarget?.title}</p><div className="flex justify-center gap-3 mt-5"><button className="btn-ghost" disabled={busy} onClick={()=>setDeleteTarget(null)}>{t('ads.cancel')}</button><button className="btn-primary" disabled={busy} onClick={remove}>{t('ads.delete')}</button></div></dialog>
 </div>;
}
