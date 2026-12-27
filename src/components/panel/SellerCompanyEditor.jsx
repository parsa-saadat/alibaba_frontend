import {useEffect,useState} from 'react';
import axios from 'axios';
import {API} from '../../config/api';
import {authHeaders} from '../../utils/helpers/storage';
import {publishSellerIdentityChange} from '../../services/sellerApi';
import {t} from '../../i18n/runtime';
export default function SellerCompanyEditor({initialName,onSaved}){
 const [name,setName]=useState(initialName||''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[saved,setSaved]=useState(false);
 useEffect(()=>{setName(initialName||'');},[initialName]);
 const save=async e=>{e.preventDefault();setBusy(true);setError('');setSaved(false);try{await axios.put(`${API}/seller-company`,{company_name:name.trim()},authHeaders());publishSellerIdentityChange();onSaved?.();setSaved(true);}catch(err){setError(err.response?.data?.message||t('catalog.loadError'));}finally{setBusy(false);}};
 return <form onSubmit={save} className="card rounded-3xl p-5 space-y-4"><h2 className="font-black">{t('seller.company')}</h2><label className="block text-sm">{t('seller.company')}<input className="input mt-2" value={name} maxLength={120} onChange={e=>{setName(e.target.value);setSaved(false);}}/></label><button className="btn-primary" disabled={busy} type="submit">{t('ads.save')}</button>{saved&&<p role="status" className="text-sm text-accent">{t('seller.companySaved')}</p>}{error&&<p role="alert" className="text-sm text-red-500">{error}</p>}</form>;
}
