import {useEffect,useState} from 'react';
import {Megaphone} from 'lucide-react';
import PanelPageHeader from '../../components/panel/PanelPageHeaderComponent';
import axios from 'axios';
import {API} from '../../config/api';
import {authHeaders} from '../../utils/helpers/storage';
import {t} from '../../i18n/runtime';
import StorageImage from '../../components/common/StorageImageComponent';
const empty={title:'',image_id:'',link:'',active:true};
export default function AdvertisementsPage(){
 const [rows,setRows]=useState([]),[form,setForm]=useState(empty),[id,setId]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const load=()=>axios.get(`${API}/admin/advertisements`,authHeaders()).then(r=>setRows(r.data.body));
 useEffect(()=>{load().catch(()=>setError(t('catalog.loadError')));},[]);
 const upload=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;if(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)){setError(t('logo.help'));return;}setBusy(true);setError('');try{const fd=new FormData();fd.append('files',file);const r=await axios.post(`${API}/storage`,fd,authHeaders());setForm(v=>({...v,image_id:r.data.body[0]._id}));}catch(err){setError(err.response?.data?.message||t('catalog.loadError'));}finally{setBusy(false);}};
 const save=async e=>{e.preventDefault();setBusy(true);setError('');try{await axios({method:id?'put':'post',url:`${API}/admin/advertisements${id?'/'+id:''}`,data:form,...authHeaders()});setId(null);setForm(empty);await load();}catch(err){setError(err.response?.data?.message||t('catalog.loadError'));}finally{setBusy(false);}};
 return <div className="space-y-5"><PanelPageHeader icon={Megaphone} title={t('ads.manage')} subtitle={t('ads.help')} onRefresh={()=>load().catch(()=>setError(t('catalog.loadError')))} refreshing={busy}/>{error&&<p role="alert" className="text-red-500">{error}</p>}<form className="card rounded-2xl p-5 grid gap-4 " onSubmit={save}>
 <label>{t('ads.title')}<input className="input mt-1" required maxLength={120} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
 <label>{t('ads.image')}<input className="input mt-1" type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy} onChange={upload}/></label>{form.image_id&&<StorageImage className="ad-admin-preview" file={form.image_id} alt={form.title}/>}
 <label>{t('ads.link')}<input className="input mt-1" dir="ltr" maxLength={2000} value={form.link} onChange={e=>setForm({...form,link:e.target.value})}/></label>

 <label className="flex gap-2"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/>{t('ads.active')}</label>
 <div className="flex gap-3"><button className="btn-primary" disabled={busy||!form.image_id} type="submit">{t('ads.save')}</button>{id&&<button type="button" className="btn-ghost" onClick={()=>{setId(null);setForm(empty);}}>{t('ads.cancel')}</button>}</div></form>
 <section className="card rounded-3xl p-5 space-y-4"><h2 className="font-black">{t('ads.list')} ({rows.length})</h2>{rows.length===0&&<p className="muted text-sm">{t('ads.empty')}</p>}<div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{rows.map(row=><article className="card rounded-2xl p-4 space-y-3" key={row._id}><StorageImage file={row.image_id} alt={row.title} className="ad-admin-preview"/><b className="block">{row.title}</b><p className="text-xs muted">{t(row.active?'ads.active':'ads.inactive')}</p><div className="flex gap-2"><button className="btn-ghost" disabled={busy} onClick={()=>{setId(row._id);setForm({title:row.title,image_id:row.image_id,link:row.link,active:row.active});window.scrollTo({top:0,behavior:'smooth'});}}>{t('ads.edit')}</button><button className="btn-ghost" disabled={busy} onClick={async()=>{if(!confirm(t('ads.confirmDelete')))return;setBusy(true);try{await axios.delete(`${API}/admin/advertisements/${row._id}`,authHeaders());await load();}catch{setError(t('catalog.loadError'));}finally{setBusy(false);}}}>{t('ads.delete')}</button></div></article>)}</div></section></div>;
}
