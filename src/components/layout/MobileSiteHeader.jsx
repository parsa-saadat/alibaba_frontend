import React from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { t } from '../../i18n/runtime.js';
import BrandLogo from '../common/BrandLogoComponent';
import ProductSearchBox from '../common/ProductSearchBox';

export default function MobileSiteHeader({ onMenu, expanded=false }) {
 return <div className="mobile-marketplace-top mobile-site-header">
  <button type="button" className="mobile-site-menu" onClick={onMenu} aria-expanded={expanded} aria-label={t('باز کردن منو')}><Menu size={19}/></button>
  <Link to="/" className="mobile-marketplace-logo" aria-label={t('ژئوکالا — صفحه اصلی')}><BrandLogo variant="full" size="sm" tone="auto" /></Link>
  <ProductSearchBox compact variant="hero" />
 </div>;
}
