import RecentlyViewed from '../product/RecentlyViewedComponent';
import MobileInfiniteProducts from './MobileInfiniteProducts';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LayoutGrid, Store, Headphones, ChevronDown } from 'lucide-react';
import { t } from '../../i18n/runtime.js';
import BrandLogo from '../common/BrandLogoComponent';
import ProductSearchBox from '../common/ProductSearchBox';
import StorageImage from '../common/StorageImageComponent';
import { productImages, finalPrice, formatPrice } from '../../utils/helpers/format';

export default function MobileMarketplace({ products=[], categories=[], loading=false }) {
 const [phone,setPhone]=useState(()=>matchMedia('(max-width:767px)').matches);
 useEffect(()=>{const media=matchMedia('(max-width:767px)');const update=()=>setPhone(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
 const [mode,setMode]=useState('products');
 const [selected,setSelected]=useState('');
 const [expanded,setExpanded]=useState(false);
 const selectedCategory=categories.find(c=>String(c._id)===selected);
 const matches=p=>!selected||[p.category_id,p.category,...(Array.isArray(p.categories)?p.categories:[])].some(v=>String(v?._id??v?.id??v??'')===selected);
 const visible=products.filter(matches);
 const groups=selected?[{category:selectedCategory,items:visible}]:categories.map(category=>({category,items:products.filter(p=>[p.category_id,p.category,...(Array.isArray(p.categories)?p.categories:[])].some(v=>String(v?._id??v?.id??v??'')===String(category._id)))})).filter(g=>g.items.length).slice(0,1);
 if(!groups.length&&!selected)groups.push({category:null,items:visible});
 const destination=c=>c?`/products?category_id=${encodeURIComponent(c._id)}`:'/products';
 return <section className="mobile-marketplace" data-testid="mobile-marketplace">
  <nav role="tablist" className="mobile-marketplace-tabs" aria-label={t('mobileMarket.browse')}>
   {['products','suppliers','discounted'].map(value=><button type="button" role="tab" aria-selected={mode===value} key={value} className={mode===value?'is-selected':''} onClick={()=>setMode(value)}>{t('mobileMarket.'+value)}</button>)}
  </nav>
  <div className="mobile-marketplace-categories">
   <div role="tablist" aria-label={t('دسته‌بندی')}>
    <button type="button" role="tab" aria-selected={!selected} className={!selected?'is-selected':''} onClick={()=>setSelected('')}>{t('mobileMarket.all')}</button>
    {categories.map(c=><button type="button" role="tab" key={c._id} aria-selected={selected===String(c._id)} className={selected===String(c._id)?'is-selected':''} onClick={()=>setSelected(String(c._id))}>{c.name}</button>)}
   </div>
   <button type="button" className="mobile-marketplace-expand" aria-label={t('دسته‌بندی')} aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}><ChevronDown size={18} style={{transform:expanded?'rotate(180deg)':undefined}} /></button>
  </div>
  {expanded&&<div className="mobile-marketplace-category-panel">{categories.length?categories.map(c=><button type="button" key={c._id} onClick={()=>{setSelected(String(c._id));setExpanded(false)}}>{c.name}</button>):<span>{t('محصولی یافت نشد')}</span>}</div>}
  <nav className="mobile-marketplace-services" aria-label={t('mobileMarket.shortcuts')}>
   {[[LayoutGrid,'mobileMarket.categories','/products'],[Store,'تأمین‌کنندگان','/products?tab=suppliers'],[Headphones,'account.support','/contact']].map(([Icon,label,to])=><Link to={to} key={to}><Icon size={25}/><span>{t(label)}</span></Link>)}
  </nav>
  <div className="mobile-marketplace-content" aria-live="polite" hidden={mode!=='products'}>
   {loading?<div className="mobile-marketplace-section"><div className="skeleton h-5 w-1/2"/><div className="mobile-marketplace-products">{[0,1,2].map(i=><div key={i}><div className="skeleton aspect-square"/><div className="skeleton h-3 mt-2"/></div>)}</div></div>:groups.map(({category,items},index)=><section className="mobile-marketplace-section" key={category?._id||index}>
    <Link className="mobile-marketplace-section-title" to={destination(category)}><h2>{category?.name||t('پیشنهاد برای شما')}</h2><ArrowLeft className="logical-icon" size={22}/></Link>
    <p className="mobile-marketplace-section-description">{t('mobileMarket.explore')}</p>
    {items.length?<div className="mobile-marketplace-products mobile-category-carousel" tabIndex={0} role="region" aria-label={category?.name||t('دسته‌بندی')}>{items.map(p=><Link to={`/product/${p._id}`} key={p._id} className="mobile-marketplace-product"><div className="mobile-marketplace-image"><StorageImage file={productImages(p)[0]} alt={p.name} compact className="w-full h-full object-contain"/></div><strong>{formatPrice(finalPrice(p),p.price?.currency)}</strong><span>{p.name}</span></Link>)}</div>:<p className="mobile-marketplace-empty">{t('محصولی یافت نشد')}</p>}
   </section>)}
   {!loading&&<Link className="mobile-marketplace-view-all" to={destination(selectedCategory)}>{t('مشاهده همه ') }<ArrowLeft className="logical-icon" size={17}/></Link>}
  </div>
  {phone&&<RecentlyViewed compact/>}
  {phone&&<MobileInfiniteProducts categoryId={selected} mode={mode} categories={categories} products={products} onCategoryChange={setSelected} onModeChange={setMode}/>}
 </section>;
}
