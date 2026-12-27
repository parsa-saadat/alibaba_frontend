import {publishSellerIdentityChange} from '../../services/sellerApi';
import {useEffect,useState} from 'react';
import axios from 'axios';
import {API} from '../../config/api';
import {authHeaders} from '../../utils/helpers/storage';
import {t} from '../../i18n/runtime';
import StorageImage from '../common/StorageImageComponent';
export default function SellerLogoEditor({initialLogo,onSaved}){
 const [logo,setLogo]=useState(initialLogo),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{setLogo(initialLogo);},[initialLogo]);
 const save=async value=>{await axios.put(`${API}/seller-logo`,{logo_id:value},authHeaders());setLogo(value);publishSellerIdentityChange();onSaved?.();};
 const upload=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)||file.size>5*1024*1024){setError(t('logo.help'));return;}setBusy(true);setError('');try{const fd=new FormData();fd.append('files',file);const r=await axios.post(`${API}/storage`,fd,authHeaders());await save(r.data.body[0]._id);}catch(err){setError(err.response?.data?.message||t('catalog.loadError'));}finally{setBusy(false);}};
 return <section className="card rounded-3xl p-5 space-y-4"><h2 className="font-black">{t('logo.title')}</h2><p className="muted text-xs">{t('logo.help')}</p><div className="seller-logo-current card2"><div className="seller-logo-frame"><StorageImage file={logo} alt={t('logo.title')} className="seller-logo-preview" compact/></div><b>{t('logo.current')}</b></div><div className="seller-logo-controls"><label className="btn-primary"><span>{busy?t('chat.loading'):t('logo.upload')}</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy} onChange={upload} className="sr-only"/></label>{logo&&<button type="button" className="btn-ghost" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{await save(null);}catch{setError(t('catalog.loadError'));}finally{setBusy(false);}}}>{t('logo.remove')}</button>}</div>{error&&<p role="alert" className="text-sm text-red-500">{error}</p>}</section>;
}
