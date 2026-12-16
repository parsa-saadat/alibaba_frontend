import { t as translateText } from '../../i18n/runtime.js';
import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import ProductScrollerComponent from '../product/ProductScrollerComponent';
import { useShop } from '../../contexts/ShopContext';
import { hasDiscount, ratingOf } from '../../utils/helpers/format';
import { readList } from '../../utils/helpers/storage';

function NewProductsComponent({ products = [], loading = false }) {
  const { user, favorites } = useShop();

  const personalised = useMemo(()=>[...products].sort((a,b)=>String(b._id).localeCompare(String(a._id))).slice(0,14),[products]);

  return (
    <ProductScrollerComponent
      partone={user ? translateText("پیشنهاد ویژه") : translateText("پرفروش‌ترین")}
      parttwo={user ? translateText("برای شما") : translateText("محصولات")}
      icon={Sparkles}
      subtitle={user ? translateText("بر اساس علاقه‌مندی‌ها، برندهای محبوب و بازدیدهای شما") : undefined}
      products={personalised}
      loading={loading}
      moreTo="/products"
    />
  );
}

export default NewProductsComponent;