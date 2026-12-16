import {useCallback,useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import axios from 'axios';
import {Package,Users,ShieldCheck,Clock3,FolderTree,Image,MessageSquare,RefreshCw,Plus,ExternalLink,Sparkles,ArrowLeft,Activity,Settings,Layers,Star} from 'lucide-react';
import {t,formatNumber} from '../../i18n/runtime';
import {useShop} from '../../contexts/ShopContext';
import {useChat} from '../../contexts/ChatContext';
import {userFullName} from '../../utils/helpers/user';
import {formatDateLong,productImages} from '../../utils/helpers/format';
import {authHeaders} from '../../utils/helpers/storage';
import {API} from '../../config/api';
import usePanelStats from '../../hooks/usePanelStats';
import ExchangeRates from './ExchangeRatesComponent';
import StorageImage from '../common/StorageImageComponent';

function Panel({title,hint,icon:Icon,action,children,className=''}){return <section className={`card rounded-2xl flex flex-col ${className}`}><header className="flex items-center justify-between gap-2 border-b border-theme px-4 py-3"><div className="flex items-center gap-2 min-w-0"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{background:'var(--card2)'}}><Icon size={15} className="text-accent"/></span><div className="min-w-0"><b className="block text-sm truncate">{title}</b>{hint&&<span className="text-[10px] muted">{hint}</span>}</div></div>{action}</header><div className="p-3 sm:p-4 flex-1">{children}</div></section>}
function Tile({label,value,icon:Icon,to,tint}){return <Link to={to} className="card rounded-2xl p-4 flex justify-between items-center gap-3 min-w-0"><div className="min-w-0"><span className="text-xs muted">{label}</span><b className="block text-xl font-black mt-1" style={{color:tint||'var(--text)'}}>{value==null?'—':formatNumber(value)}</b><span className="text-[10px] muted">{t('کل ثبت‌شده')}</span></div><span className="grid h-10 w-10 rounded-xl place-items-center" style={{background:'var(--card2)',color:tint||'var(--primary-color)'}}><Icon size={18}/></span></Link>}
const rowsOf=r=>{const body=r?.data?.body;return Array.isArray(body)?body:Array.isArray(body?.data)?body.data:[]};
export default function CatalogOverview({admin=false}){
 const {user}=useShop();const {unread}=useChat();const base=admin?'/dashboard':'/seller';
 const {stats,error,refresh}=usePanelStats(admin?['product','user','seller','category']:['product']);
 const [products,setProducts]=useState(null),[failed,setFailed]=useState(false),[refreshing,setRefreshing]=useState(false);
 const load=useCallback(async(signal)=>{setRefreshing(true);const requests=[axios.get(`${API}/perm/products`,{...authHeaders(),params:{limit:20,sort:'newest'},signal,timeout:15000})];const result=await Promise.allSettled(requests);if(signal?.aborted)return;setProducts(result[0].status==='fulfilled'?rowsOf(result[0].value).slice().sort((a,b)=>new Date(b.create_at||0)-new Date(a.create_at||0)).slice(0,5):undefined);setFailed(result.some(r=>r.status==='rejected'));setRefreshing(false);},[admin]);
 useEffect(()=>{const c=new AbortController();load(c.signal);return()=>c.abort()},[load]);
 const update=()=>{refresh();load();window.dispatchEvent(new Event('panel-rates-refresh'))};
 const count=(module,key='all')=>stats[module]?.counts?.[key];
 const greeting=t(new Date().getHours()<12?'صبح بخیر':new Date().getHours()<18?'بعدازظهر بخیر':'شب بخیر');
 const productCards=[['محصولات',Package,count('product'),`${base}/products`],['فعال',Activity,count('product','active'),`${base}/products`]];
 const cards=admin?[['در انتظار تأیید',Clock3,count('seller','pending'),`${base}/sellers`],['کاربران',Users,count('user'),`${base}/users`],...productCards,['فروشندگان',ShieldCheck,count('seller'),`${base}/sellers`],['دسته‌بندی‌ها',FolderTree,count('category'),`${base}/categories`]]:[...productCards,['غیرفعال',Clock3,count('product','inactive'),`${base}/products`],['chat.messages',MessageSquare,unread.seller_total,`${base}/messages`]];
 const quick=admin?[['فروشندگان',ShieldCheck,'sellers'],['کاربران',Users,'users'],['محصولات',Package,'products'],['دسته‌بندی‌ها',FolderTree,'categories'],['reviews.manage',Star,'reviews'],['chat.messages',MessageSquare,'messages'],['پلن‌ها',Layers,'plans'],['رسانه‌ها',Image,'media']]:[['catalog.addProduct',Plus,'products/create'],['محصولات',Package,'products'],['chat.messages',MessageSquare,'messages'],['تنظیمات فروشنده',Settings,'settings'],['پلن‌ها',Layers,'plans']];
 const all=count('product'),active=count('product','active'),inactive=count('product','inactive');
 return <div className="space-y-5 restored-dashboard" data-testid="restored-dashboard">
 <section className="card rounded-3xl overflow-hidden" style={{background:'linear-gradient(120deg,rgba(255,106,0,.20),rgba(255,106,0,.04) 45%,rgba(160,160,160,.08))'}}><div className="p-5 flex flex-wrap items-center justify-between gap-4"><div className="min-w-0"><span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black text-accent" style={{background:'var(--card2)'}}><Sparkles size={12}/>{t(admin?' پیشخوان مدیریت ':'پنل فروشنده')}</span><h1 className="mt-2 text-lg sm:text-xl font-black">{greeting}{t('، ')}{userFullName(user)||t(admin?'catalog.adminTitle':'پنل فروشنده')}</h1><p className="mt-1 text-xs muted">{formatDateLong(new Date())}</p></div><div className="flex items-center gap-2"><Link to="/" className="btn-ghost text-xs flex items-center gap-1.5"><ExternalLink size={14}/>{t(' مشاهده‌ی سایت ')}</Link><button type="button" disabled={refreshing} onClick={update} className="btn-primary text-xs flex items-center gap-1.5"><RefreshCw size={14} className={refreshing?'animate-spin':''}/>{t('به‌روزرسانی')}</button></div></div></section>
 {(error||failed)&&<p role="status" className="text-sm muted">{t('catalog.loadError')}</p>}
 <div className={`grid grid-cols-2 gap-3 ${admin?'lg:grid-cols-3 xl:grid-cols-6':'lg:grid-cols-4'}`} data-testid="dashboard-kpis">{cards.map(([label,Icon,value,to],i)=><Tile key={label} label={t(label)} icon={Icon} value={value} to={to} tint={['#ff6a00','#2563eb',null,'#17994f','#7c3aed'][i%5]}/>)}</div>
 <ExchangeRates/>
 <Panel title={t('آخرین محصولات')} hint={all==null?'—':formatNumber(all)} icon={Package} action={<Link to={`${base}/products`} className="text-xs font-bold text-accent">{t('مدیریت ')}</Link>}>
 {products===undefined?<p role="status" className="text-xs muted py-8">{t('catalog.loadError')}</p>:products===null?<div className="skeleton h-44 rounded-xl"/>:products.length?<div className="space-y-2">{products.map(p=><Link to={`${base}/products/${p._id}`} key={p._id} className="card2 rounded-xl p-2 flex items-center gap-2.5"><StorageImage compact file={productImages(p)[0]} alt={p.name} className="h-10 w-10 shrink-0 rounded-lg object-contain"/><div className="min-w-0 flex-1"><b className="block truncate text-xs">{p.name}</b><span className="text-[10px] muted block truncate">{p.brand}</span></div><ArrowLeft size={13} className="shrink-0 muted"/></Link>)}</div>:<p className="text-xs muted py-8 text-center">{t('محصولی ثبت نشده است.')}</p>}
 </Panel>
 <Panel title={t('دسترسی سریع')} hint={t('بخش‌های مدیریتی')} icon={ExternalLink}><div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">{quick.map(([label,Icon,path])=><Link key={path} to={`${base}/${path}`} className="card2 rounded-xl p-3 flex items-center gap-3 hover:opacity-90"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--card)] text-accent"><Icon size={17}/></span><b className="text-xs">{t(label)}</b></Link>)}</div></Panel>
 </div>;
}
