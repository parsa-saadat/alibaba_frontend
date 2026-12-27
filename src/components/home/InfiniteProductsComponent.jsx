import ProductFeed from '../advertising/ProductFeed';
import useInfiniteCatalog from '../../hooks/useInfiniteCatalog';
import InfiniteCatalogStatus from '../product/InfiniteCatalogStatus';
import { t as translateText } from '../../i18n/runtime.js';
import React, { useEffect, useState } from 'react';
import ProductComponent, { ProductSkeleton } from '../product/ProductComponent';
import ProductViewSwitcher from '../product/ProductViewSwitcher';
import SectionTitle from '../common/SectionTitle';
import useProductViewMode from '../../hooks/useProductViewMode';
import useIsDesktop from '../../hooks/useIsDesktop';

const SKELETON_COUNT = 4;

function InfiniteProductsComponent() {
  const isDesktop = useIsDesktop();
  const [feedEnabled,setFeedEnabled]=useState(()=>innerWidth>=768);
  useEffect(()=>{const media=matchMedia('(min-width:768px)');const update=()=>setFeedEnabled(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
  const feed=useInfiniteCatalog('',feedEnabled,20);
  const items=feed.items,loading=feed.loading,error=feed.error;
  const [viewMode, setViewMode] = useProductViewMode('double');
  /* تکی عمودی فقط موبایل؛ در دسکتاپ دوتایی نمایش داده می‌شود */
  const effectiveViewMode = isDesktop && viewMode === 'single-vertical' ? 'double' : viewMode;

  const variant = effectiveViewMode === 'double' ? 'grid' : effectiveViewMode === 'single' ? 'wide' : 'tall';
  const visible=items;
  /* دوتایی: دسکتاپ ۴ ستون، تبلت ۳، گوشی ۲ — تکی عمودی: از ۳ تا ۱ ستون — تکی: تک‌ستونه */
  const gridClass =
    viewMode === 'single'
      ? 'grid grid-cols-1 gap-3'
      : viewMode === 'single-vertical'
        ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'
        : 'recommended-grid grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-6';

  const gridStyle = undefined;

  if(!feedEnabled)return null;
  return (
    <section className="pb-4">
      <div className="site-width max-w-[1440px] mx-auto px-4">
        <SectionTitle>{translateText('پیشنهاد برای شما')}</SectionTitle>

        <div className="mb-3 flex justify-center lg:justify-end">
          <ProductViewSwitcher value={effectiveViewMode} onChange={setViewMode} />
        </div>

        <div>
          <div className={gridClass} style={gridStyle}>
            {loading && !items.length
              ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
                  <ProductSkeleton key={`sk-${i}`} />
                ))
              : <ProductFeed products={visible} renderProduct={p=><ProductComponent product={p} variant={variant}/>}/>}
            {loading&&items.length>0&&Array.from({length:SKELETON_COUNT},(_,i)=><div key={`append-${i}`} data-testid="catalog-append-skeleton" aria-hidden="true"><ProductSkeleton/></div>)}
          </div>
        </div>

        {!loading && !error && visible.length === 0 && (
          <p className="text-center text-sm muted py-10">{translateText('محصولی یافت نشد')}</p>
        )}

        <InfiniteCatalogStatus feed={feed}/>

      </div>
    </section>
  );
}

export default InfiniteProductsComponent;
