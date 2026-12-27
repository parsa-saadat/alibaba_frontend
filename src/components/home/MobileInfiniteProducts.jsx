import ProductFeed from '../advertising/ProductFeed';
import { buildActiveChips } from '../../pages/main/ShopPage';
import { X } from 'lucide-react';
import MobileFeedFilters from './MobileFeedFilters';
import SupplierCard, { SupplierSkeleton } from '../shop/SupplierCardComponent';
import { SlidersHorizontal } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import ProductComponent, { ProductSkeleton } from '../product/ProductComponent';
import { t } from '../../i18n/runtime.js';
import { API } from '../../config/api';
import { getList, getBody } from '../../utils/helpers/response';
import StorageImage from '../common/StorageImageComponent';
import { productImages, finalPrice, formatPrice, productionYearForApi } from '../../utils/helpers/format';
const LIMIT=8;
export default function MobileInfiniteProducts({ categoryId='', mode='products', categories=[], products=[], onCategoryChange=()=>{}, onModeChange=()=>{} }) {
 const [items,setItems]=useState([]),[busy,setBusy]=useState(true),[error,setError]=useState(false),[more,setMore]=useState(true);
 const [filters,setFilters]=useState({sort:'',name:'',brand:'',min_price:'',max_price:'',stock_status:'',min_production:'',max_production:'',discount:'',warranty:'',verified:'',min_products:''});
 const [filterOpen,setFilterOpen]=useState(false);
 const isSupplier=mode==='suppliers';
 const title=mode==='products'?t('پیشنهاد برای شما'):t('mobileMarket.'+mode);
 const activeFilters={...filters,category_id:categoryId,discount:mode==='discounted'?'true':filters.discount};
 const chips=buildActiveChips(activeFilters,categories.find(c=>String(c._id)===categoryId)?.name);
 const state=useRef(null),sentinel=useRef(null);
 useEffect(()=>{
  const current={page:1,busy:false,more:true,dead:false,controller:null,ids:new Set()};state.current=current;setItems([]);setMore(true);setError(false);
  async function load(){
   if(current.dead||current.busy||!current.more)return;
   current.busy=true;setBusy(true);setError(false);const controller=new AbortController();current.controller=controller;
   try {
    const params={page:current.page,limit:LIMIT};
    Object.entries(activeFilters).forEach(([key,value])=>{if(value!==''&&value!==undefined&&value!==null&&key!=='sort')params[key]=value;});
    if(filters.sort)params.sort=isSupplier?({cheap:'price_asc',expensive:'price_desc'}[filters.sort]||filters.sort):filters.sort;
    for(const key of ['min_production','max_production'])if(params[key])params[key]=productionYearForApi(params[key]);
    if(isSupplier){if(params.name){params.q=params.name;delete params.name;}if(params.stock_status==='IN_STOCK'){params.in_stock='true';delete params.stock_status;}params.products_per_store=8;}
    const response=await axios.get(`${API}/product${isSupplier?'/sellers':''}`,{params,signal:controller.signal,timeout:15000});
    if(current.dead)return;
    const rows=getList(response),body=getBody(response);const fresh=rows.filter(p=>{const id=String(p._id||p.id||'');if(!id||current.ids.has(id))return false;current.ids.add(id);return true;});
    setItems(old=>[...old,...fresh]);
    const total=Number(body?.total),pages=Number(body?.totalPages);
    current.more=rows.length>0&&fresh.length>0&&(Number.isFinite(pages)&&pages>=0?current.page<pages:Number.isFinite(total)&&total>=0?current.ids.size<total:rows.length===LIMIT);
    current.page+=1;setMore(current.more);
   }catch(e){if(!current.dead&&!controller.signal.aborted){setError(true);}}
   finally{if(!current.dead){current.busy=false;setBusy(false);}}
  }
  current.load=load;load();
  return()=>{current.dead=true;current.controller?.abort();};
 },[categoryId,mode,filters,isSupplier]);
 useEffect(()=>{
  if(busy||error||!more)return;
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))state.current?.load();},{rootMargin:'200px'});
  if(sentinel.current)observer.observe(sentinel.current);return()=>observer.disconnect();
 },[busy,error,more]);
 return <section className="mobile-infinite-products" aria-label={title}>
  <div className="mobile-feed-heading"><h2>{title}</h2><button type="button" className="mobile-feed-filter" aria-label={t('فیلترها ')} aria-expanded={filterOpen} onClick={()=>setFilterOpen(true)}><SlidersHorizontal size={18}/><span>{t('فیلترها ')}</span>{chips.length>0&&<b>{chips.length}</b>}</button></div>
  <MobileFeedFilters open={filterOpen} onClose={()=>setFilterOpen(false)} value={activeFilters} categories={categories} products={products} mode={mode} onApply={patch=>{if('category_id' in patch)onCategoryChange(patch.category_id);setFilters(old=>({...old,...patch}));}}/>
  {chips.length>0&&<div className="mobile-feed-active-filters" aria-label={t('فیلترها ')}>{chips.map(chip=><button type="button" key={chip.key} data-filter-key={chip.key} onClick={()=>{if(chip.key==='category')onCategoryChange('');if(chip.key==='discount'&&mode==='discounted')onModeChange('products');setFilters(old=>({...old,...chip.patch}));}}>{chip.label}<X size={13}/></button>)}<button type="button" onClick={()=>{onCategoryChange('');if(mode==='discounted')onModeChange('products');setFilters(Object.fromEntries(Object.keys(filters).map(key=>[key,''])));}}>{t('پاک کردن ')}</button></div>}
  <div className={`mobile-infinite-grid${isSupplier?' is-suppliers':''}`}>{isSupplier?items.map(p=><div className="infinite-product-item" key={p._id||p.id}><SupplierCard store={p}/></div>):<ProductFeed products={items} renderProduct={p=><div className="infinite-product-item"><ProductComponent product={p} variant="grid"/></div>}/>}</div>
  {busy&&<div className={`mobile-infinite-grid${isSupplier?' is-suppliers':''}`} role="status" aria-label={t('در حال دریافت کالاها…')}>{[0,1].map(i=>isSupplier?<SupplierSkeleton key={i}/>:<ProductSkeleton key={i}/>)}</div>}
  {error&&<div className="mobile-infinite-status"><p>{t('خطا در دریافت محصولات')}</p><button type="button" onClick={()=>{setError(false);state.current?.load();}}>{t('تلاش مجدد ')}</button></div>}
  {!busy&&!error&&!items.length&&<p className="mobile-infinite-status">{t('محصولی یافت نشد')}</p>}
  {!busy&&!error&&items.length>0&&!more&&<p className="mobile-infinite-status">{t('mobileMarket.end')}</p>}
  <div ref={sentinel} data-testid="infinite-sentinel" aria-hidden="true" style={{height:1}}/>
  {!busy&&!error&&more&&<button type="button" className="mobile-infinite-load" onClick={()=>state.current?.load()}>{t('مشاهده بیشتر ')}</button>}
 </section>;
}
