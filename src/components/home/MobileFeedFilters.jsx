import React, { useEffect, useRef, useState } from 'react';
import { X, SlidersHorizontal } from 'lucide-react';
import { t } from '../../i18n/runtime.js';
import { FiltersPanel } from '../../pages/main/ShopPage';
import { buildCategoryTree } from '../../utils/helpers/categories';
export default function MobileFeedFilters({ open, onClose, value, onApply, categories=[], products=[], mode }) {
 const ref=useRef(null);const [expanded,setExpanded]=useState({});
 useEffect(()=>{if(!open)return;const previous=document.activeElement,overflow=document.body.style.overflow;ref.current?.showModal();document.body.style.overflow='hidden';return()=>{ref.current?.close();document.body.style.overflow=overflow;previous?.focus();};},[open]);
 if(!open)return null;
 const reset=()=>onApply(Object.fromEntries(Object.keys(value).map(key=>[key,''])));
 const brands=[...new Set(products.map(p=>p.brand).filter(v=>typeof v==='string'&&v))];
 return <dialog className="mobile-feed-filter-dialog shop-feed-filter-dialog" ref={ref} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===ref.current)onClose();}} aria-label={t('فیلترها ')}>
  <header><h2><SlidersHorizontal size={17}/>{t('فیلترها ')}</h2><div><button type="button" onClick={reset}>{t('پاک کردن ')}</button><button type="button" aria-label={t('بستن')} onClick={onClose}><X size={20}/></button></div></header>
  <div className="mobile-feed-shop-panel"><FiltersPanel filters={value} setFilter={onApply} categoryTree={buildCategoryTree(categories)} brands={brands} expanded={expanded} onToggleCat={id=>setExpanded(old=>({...old,[id]:!old[id]}))} sort={value.sort} onSort={sort=>onApply({sort})} scope="home-mobile" mode={mode==='suppliers'?'suppliers':'products'}/></div>
  <footer><button type="button" className="btn-primary" onClick={onClose}>{t('مشاهده ')}</button></footer>
 </dialog>;
}
