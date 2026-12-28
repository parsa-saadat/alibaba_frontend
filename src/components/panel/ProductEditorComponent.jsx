import ProductVideoEditor from './ProductVideoEditor';
import { editableAttributes, attributePayload, validAttributes } from '../../utils/helpers/attributes.mjs';
import MoneyInput, { usePriceEntry } from './PriceInputComponent';
import { language } from '../../i18n/runtime';
import { localizedField } from '../../i18n/content-fields';
import { cleanTranslations } from '../../i18n/translation-helpers';
import { t as translateText } from '../../i18n/runtime.js';
import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { X, Upload, Plus, ArrowRight, Save, Star, Hash, KeyRound, ChevronDown, Check } from 'lucide-react';
import MarkdownEditorComponent from './MarkdownEditorComponent';
import ErrorBoundaryComponent from '../common/ErrorBoundaryComponent';
import StorageImageComponent from '../common/StorageImageComponent';
import ImageLightboxComponent from '../common/ImageLightboxComponent';
import JalaliDateTimePicker from '../common/JalaliDateTimePicker';
import { getToken, authHeaders } from '../../utils/helpers/storage';
import { getId } from '../../utils/helpers/response';
import { measurementValue, measurementUnit, toFa, formatPrice } from '../../utils/helpers/format';
import {
  faDigits,
  gregorianYearOfJalali,
  jalaliYearOfGregorian,
  parseLocalInputValue } from
'../../utils/helpers/jalali';

const API = import.meta.env.VITE_APP_API_URL || import.meta.env.VITE_API_URL || '/api';

const EMPTY_LIST = [];
const DEFAULT_FORM = {
  key_attributes: [],
  name: '',
  store_id: '',
  category_id: '',
  brand: '',
  short_description: '',
  description: '',
  production: '',
  advertiser_name: '',
  contact_phone: '',
  images_id: [],
  videos_id: [],
  price_amount: 100,
  translations: {},
  has_discount: false,
  discount_percentage: 10,
  discount_expiry: '',
  stock: '',
  stock_status: 'IN_STOCK',
  status: 'ACTIVE',
  visibility: 'PUBLIC',
  warranty: false,
  warranty_months: '',
  tags: [],
  width_value: '',
  width_unit: 'CM',
  height_value: '',
  height_unit: 'CM',
  weight_value: '',
  weight_unit: 'G'
};

function toDateInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 16);
}

/* سال‌های شمسی برای فیلد «سال تولید»؛ بک‌اند سال میلادی می‌خواهد (۱۹۰۰ تا امسال) */
const currentJalaliYear = jalaliYearOfGregorian(new Date().getFullYear());
const JALALI_YEARS = Array.from({ length: 26 }, (_, i) => currentJalaliYear - i);

/* خلاصه‌ی خوانای تاریخ تخفیف برای زیر فیلد شمسی */
const expiryHint = (value) => {
  const date = parseLocalInputValue(value);
  if (!date) return translateText('بدون تاریخ انقضا (تخفیف همیشه فعال است)');
  const days = Math.ceil((date.getTime() - Date.now()) / 86400000);
  if (days < 0) return translateText('این تاریخ گذشته است؛ تخفیف روی سایت اعمال نمی‌شود');
  if (days === 0) return translateText('امروز منقضی می‌شود');
  return translateText('{{v0}} روز دیگر منقضی می‌شود', { v0: faDigits(days) });
};

function ProductEditorComponent({
  product = null,
  stores = EMPTY_LIST,
  categories = EMPTY_LIST,
  isAdmin = false,
  onCancel,
  onSaved
}) {
  const priceEntry = usePriceEntry(product?.base_price || product?.price, product?._id || 'new');
  const [form, setForm] = useState(DEFAULT_FORM);
  const [step, setStep] = useState(0);
  const [phoneView, setPhoneView] = useState(() => matchMedia('(max-width:767px)').matches);
  useEffect(() => {const m = matchMedia('(max-width:767px)');const update = () => setPhoneView(m.matches);m.addEventListener('change', update);return () => m.removeEventListener('change', update);}, []);

  const fixedValue=(v,empty='')=>v&&typeof v==='object'&&!Array.isArray(v)?(['en','fa','ar','tr'].map(code=>v[code]).find(value=>typeof value==='string'&&value.trim())??empty):(v??empty);
  const content={locale:'en',dir:'auto',value:key=>fixedValue(form[key],key==='tags'?[]:''),update:(key,value)=>setForm(v=>({...v,[key]:value})),placeholder:()=>'',payload:()=>({...form,...Object.fromEntries(['name','brand','short_description','description','tags'].map(key=>[key,fixedValue(form[key],key==='tags'?[]:'')]))})};
  const [physicalOpen,setPhysicalOpen]=useState(false);
  const normalizedPhone=String(form.contact_phone||'').trim().replace(/[\s()\-]/g,'').replace(/^0098/,'+98').replace(/[۰-۹٠-٩]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.includes(c)?'۰۱۲۳۴۵۶۷۸۹'.indexOf(c):'٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
  const legacyContactUnchanged=(key)=>key!=='contact_phone'&&Boolean(product)&&!String(product[key]??'').trim()&&!String(form[key]??'').trim();
  const stepValid=(index)=>{
    const v=content.payload();
    if(index===0)return Boolean(v.name?.trim()&&v.name.trim().length<=200&&v.short_description?.trim()&&v.short_description.length<=500&&v.brand?.trim()&&v.brand.length<=100&&v.category_id&&(legacyContactUnchanged('advertiser_name')||v.advertiser_name?.trim()&&v.advertiser_name.length<=120)&&(legacyContactUnchanged('contact_phone')||/^(?:09\d{9}|\+989\d{9})$/.test(normalizedPhone))&&(!v.warranty||v.warranty_months!==''&&Number.isSafeInteger(Number(v.warranty_months))&&Number(v.warranty_months)>0||product?.warranty===true&&v.warranty_months===''));
    if(index===1)return typeof v.description==='string'&&v.description.trim().length>0&&v.description.length<=50000;
    if(index===2)return v.images_id.length>0&&!uploading;
    return true;
  };
  const missingBasics = () => {
    const v=content.payload();
    return [
      [!v.name?.trim() || v.name.length>200,'نام محصول '],
      [!v.short_description?.trim() || v.short_description.length>500,'توضیح کوتاه'],
      [!v.brand?.trim() || v.brand.length>100,'نام برند'],
      [!v.category_id,'انتخاب دسته‌بندی الزامی است'],
      [!legacyContactUnchanged('advertiser_name')&&(!v.advertiser_name?.trim() || v.advertiser_name.length>120),'ad.advertiserName'],
      [!legacyContactUnchanged('contact_phone')&&!/^(?:09\d{9}|\+989\d{9})$/.test(normalizedPhone),'ad.contactPhone'],
      [v.warranty && !(v.warranty_months!=='' && Number.isSafeInteger(Number(v.warranty_months)) && Number(v.warranty_months)>0) && product?.warranty!==true,'گارانتی']
    ].filter(([invalid])=>invalid).map(([,key])=>translateText(key));
  };
  const navigateStep=(target)=>{if(target>step){const invalid=Array.from({length:target},(_,i)=>i).find(i=>!stepValid(i));if(invalid!==undefined){setStep(invalid);return;}}setStep(target);window.scrollTo({top:0,behavior:'smooth'});};
  const nextStep=()=>{
    if(!stepValid(step)){
      toast.error(`${translateText('ad.invalidFields')}${step===0?': '+missingBasics().join(' · '):''}`);
      const section=document.querySelector(`.ad-wizard [data-ad-step="${step}"]`);
      section?.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    navigateStep(Math.min(3,step+1));
  };
  const [tagInput, setTagInput] = useState('');
  useEffect(() => setTagInput(''), [content.locale]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [zoomFile, setZoomFile] = useState(null);
  const [imageIdOpen, setImageIdOpen] = useState(false);
  const [imageIdInput, setImageIdInput] = useState('');
  const fileRef = useRef(null);

  const initializedProduct = useRef(null);
  useEffect(() => {
    const identity = product ? getId(product) : "new";
    if (product && initializedProduct.current === identity) return;
    initializedProduct.current = identity;
    if (!product) {
      setForm({
        ...DEFAULT_FORM,
        store_id: stores.find((s) => !s.status || s.status === 'ENABLE') ?
        getId(stores.find((s) => !s.status || s.status === 'ENABLE')) :
        '',
        category_id: categories[0] ? getId(categories[0]) : ''
      });
      return;
    }
    const pct = product.discount?.percentage || 0;
    setForm({
      key_attributes: editableAttributes(product.key_attributes),
      name: fixedValue(product.name) || '',
      store_id: getId(product.store_id) || '',
      category_id: getId(product.category_id) || '',
      brand: fixedValue(product.brand) || '',
      short_description: fixedValue(product.short_description) || product.name || '',
      description: fixedValue(product.description) || DEFAULT_FORM.description,
      production: product.production ?? '',
      advertiser_name: product.advertiser_name || '',
      contact_phone: product.contact_phone || '',
      videos_id: (product.videos_id||[]).map(getId).filter(Boolean),
      images_id: Array.isArray(product.images_id) ?
      product.images_id.map(getId).filter(Boolean) :
      [],
      price_amount: (product.base_price || product.price)?.amount ?? 100,
      translations: product.translations || {},
      has_discount: pct > 0,
      discount_percentage: pct || 10,
      discount_expiry: toDateInputValue(product.discount?.expirationDate),
      stock: product.min_order ?? '',
      stock_status: product.stock_status || 'IN_STOCK',
      status: product.status || 'ACTIVE',
      visibility: product.visibility || 'PUBLIC',
      warranty: product.warranty === true || Number(product.warranty) > 0,
      warranty_months: Number(product.warranty) > 0 && product.warranty !== true ? Number(product.warranty) : '',
      tags: Array.isArray(product.tags) ? product.tags : [],
      width_value: measurementValue(product.dimensions?.width) ?? '',
      width_unit: measurementUnit(product.dimensions?.width, 'CM').toUpperCase() || 'CM',
      height_value: measurementValue(product.dimensions?.height) ?? '',
      height_unit: measurementUnit(product.dimensions?.height, 'CM').toUpperCase() || 'CM',
      weight_value: measurementValue(product.weight) ?? '',
      weight_unit: measurementUnit(product.weight, 'G').toUpperCase() || 'G'
    });
  }, [product, stores, categories]);

  const uploadImages = async (files) => {
    if (!files?.length) return [];
    setUploading(true);
    try {
      const fd = new FormData();
      [...files].forEach((f) => fd.append('files', f));
      const res = await axios.post(`${API}/storage`, fd, {
        headers: { Authorization: getToken(), 'Content-Type': 'multipart/form-data' }
      });
      return (res.data.body || []).map((f) => f._id);
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    try {
      const ids = await uploadImages(e.target.files);
      if (ids.length) {
        setForm((prev) => ({ ...prev, images_id: [...prev.images_id, ...ids] }));
        toast.success(translateText('تصاویر آپلود شد'));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || translateText('خطا در آپلود تصویر'));
    }
    e.target.value = '';
  };

  /* جابه‌جایی تصویر به جایگاه اول = انتخاب به‌عنوان «تصویر اصلی» محصول */
  const makeMainImage = (index) => {
    if (index <= 0) return;
    setForm((prev) => {
      const next = [...prev.images_id];
      const [picked] = next.splice(index, 1);
      return { ...prev, images_id: [picked, ...next] };
    });
    toast.success(translateText('تصویر اصلی محصول تغییر کرد'));
  };

  /* افزودن تصویر با آیدی فایل در فضای ذخیره‌سازی (فقط مدیر) */
  const addImageById = () => {
    const ids = imageIdInput.
    split(/[\s,،\n]+/).
    map((token) => token.trim()).
    map((token) => token.split('/').filter(Boolean).pop() || '').
    filter(Boolean);

    if (!ids.length) return toast.error(translateText('آیدی تصویر را وارد کنید'));
    if (!/^[a-zA-Z0-9_-]{6,64}$/.test(ids[0])) {
      return toast.error(translateText('آیدی تصویر معتبر نیست (حداقل ۶ کاراکتر حرف/رقم)'));
    }
    const fresh = ids.filter((id) => !form.images_id.includes(id));
    if (!fresh.length) return toast.error(translateText('این تصویر از قبل در گالری هست'));
    const room = 20 - form.images_id.length;
    if (room <= 0) return toast.error(translateText('حداکثر ۲۰ تصویر مجاز است'));

    setForm((prev) => ({ ...prev, images_id: [...prev.images_id, ...fresh.slice(0, room)] }));
    setImageIdInput('');
    toast.success(
      fresh.length > 1 ? translateText('تصاویر اضافه شدند') : translateText('تصویر اضافه شد')
    );
  };

  const handleMarkdownUpload = async (file) => {
    try {
      const [id] = await uploadImages([file]);
      return id ? `${API}/storage/${id}` : '';
    } catch (err) {
      toast.error(err.response?.data?.message || translateText('خطا در آپلود تصویر'));
      return '';
    }
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    if (content.value('tags').length >= 20)
    return toast.warn(translateText('حداکثر ۲۰ برچسب مجاز است'));
    if (!content.value('tags').includes(t)) {
      content.update('tags', [...content.value('tags'), t]);
    }
    setTagInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (phoneView && step < 3) {nextStep();return;}
    const firstInvalid=[0,1,2].find(i=>!stepValid(i));if(firstInvalid!==undefined){setStep(firstInvalid);return;}
    const form = content.payload();
    if ((!legacyContactUnchanged('advertiser_name')&&!form.advertiser_name.trim()) || (!legacyContactUnchanged('contact_phone')&&!form.contact_phone.trim())) {setStep(0);return toast.error(translateText('ad.contactRequired'));}

    if (!form.name.trim()) {setStep(0);return toast.error(translateText('نام محصول الزامی است'));}
    if (!form.category_id) return toast.error(translateText('انتخاب دسته‌بندی الزامی است'));
    if (!form.brand.trim()) return toast.error(translateText('نام برند الزامی است'));
    if (!form.short_description.trim()) return toast.error(translateText('توضیح کوتاه الزامی است'));
    if (typeof form.description!=='string'||!form.description.trim()||form.description.length>50000) {
      return toast.error(
        translateText(
          'ad.descriptionRequired'
        )
      );
    }
    if (!form.images_id.length){setStep(2);return toast.error(translateText('حداقل یک تصویر برای محصول آپلود کنید'));}

    let submittedPrice;
    try {
      submittedPrice = priceEntry.payload();
    } catch (error) {
      return toast.error(error.message);
    }

    let discountPayload = null;
    if (form.has_discount) {
      const pct = Number(form.discount_percentage);
      if (!Number.isFinite(pct) || pct <= 0 || pct > 100) {
        return toast.error(translateText('درصد تخفیف باید بین ۱ تا ۱۰۰ باشد'));
      }
      if (!form.discount_expiry || new Date(form.discount_expiry) <= new Date()) {
        return toast.error(translateText('تاریخ انقضای تخفیف باید در آینده باشد'));
      }
      discountPayload = {
        percentage: pct,
        expirationDate: new Date(form.discount_expiry).toISOString()
      };
    }

    if (form.warranty && (form.warranty_months !== '' || product?.warranty !== true) && (!Number.isSafeInteger(Number(form.warranty_months)) || Number(form.warranty_months) <= 0)) return toast.error(translateText('warranty.invalid'));

    if (form.stock!==''&&(!Number.isSafeInteger(Number(form.stock))||Number(form.stock)<1)){setStep(3);return toast.error(translateText('ad.invalidMinimum'));}
    const attributes = attributePayload(form.key_attributes);
    if (!validAttributes(attributes)) {
      setStep(1);
      document.querySelector('.key-attributes-editor')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return toast.error(translateText('attributes.invalid'));
    }
    const basePayload = {
      key_attributes: attributes,
      name: form.name.trim(),
      category_id: form.category_id,
      brand: form.brand.trim(),
      short_description: form.short_description.trim(),
      description: form.description,
      production: form.production === '' ? null : Number(form.production),
      ...(!legacyContactUnchanged('advertiser_name')?{advertiser_name: form.advertiser_name.trim()}:{}),
      ...(!legacyContactUnchanged('contact_phone')?{contact_phone: normalizedPhone}:{}),
      images_id: form.images_id,
      videos_id: form.videos_id,
      price: submittedPrice,

      discount: discountPayload,
      ...(form.stock!==''?{min_order:Number(form.stock)}:{}),
      warranty: form.warranty ? form.warranty_months === '' ? true : Number(form.warranty_months) : 0,
      tags: form.tags,
      ...(form.width_value!==''||form.height_value!==''?{dimensions:{width:{value:Number(form.width_value),unit:form.width_unit},height:{value:Number(form.height_value),unit:form.height_unit}}}:{}),
      ...(form.weight_value!==''?{weight:{value:Number(form.weight_value),unit:form.weight_unit}}:{})
    };

    if (!product) {

      basePayload.visibility = phoneView ? 'PUBLIC' : form.visibility;
    } else {
      if (String(form.visibility).toLowerCase() !== String(product.visibility).toLowerCase()) {
        basePayload.visibility = form.visibility;
      }
      if (String(form.status).toLowerCase() !== String(product.status).toLowerCase()) {
        basePayload.status = form.status;
      }
    }

    setSaving(true);
    try {
      const req = product ?
      axios.put(`${API}/product/${getId(product)}`, basePayload, authHeaders()) :
      axios.post(`${API}/product`, basePayload, authHeaders());
      await req;
      toast.success(
        product ? translateText('محصول با موفقیت ویرایش شد') : translateText('محصول جدید ثبت شد')
      );
      onSaved?.();
    } catch (err) {
      toast.error(err.response?.data?.message || translateText('خطا در ذخیره محصول'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate={phoneView} data-step={step} className="ad-wizard space-y-5">
      <nav className="ad-wizard-progress" aria-label={translateText('ad.steps')}>{['ad.basics', 'ad.details', 'ad.images', 'ad.finish'].map((key, i) => <button key={key} className={i < step ? 'is-complete' : ''} type="button" aria-current={step === i ? 'step' : undefined} disabled={i>step&&Array.from({length:i},(_,n)=>n).some(n=>!stepValid(n))} onClick={() => navigateStep(i)}><span className="wizard-step-marker" aria-hidden="true">{i < step ? <Check size={16}/> : i + 1}</span><span className="wizard-step-label">{translateText(key)}</span></button>)}</nav>


      <div
        className="product-editor-heading flex items-center justify-between gap-3 flex-wrap card rounded-2xl p-4"
        style={{ backgroundColor: 'var(--card)' }}>
        
        <div className="flex items-center gap-3">
          {onCancel &&
          <button
            type="button"
            onClick={onCancel}
            className="btn-ghost !p-2 icon-control"
            aria-label={translateText('بازگشت')}>
            
              <ArrowRight size={18} />
            </button>
          }
          <div>
            <h2 className="font-black text-lg">
              {product ?
              translateText('ویرایش محصول: {{v0}}', { v0: product.name }) :
              translateText('ایجاد محصول جدید')}
            </h2>
            <p className="text-xs muted">
              {isAdmin ?
              translateText('ویرایش مستقیم محصول توسط مدیر سیستم') :
              translateText('تکمیل مشخصات، تصاویر و توضیحات Markdown')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onCancel &&
          <button type="button" onClick={onCancel} className="btn-ghost !py-2 text-sm">
              {translateText('انصراف ')}
            </button>
          }
          <button
            type="submit"
            disabled={saving || uploading || form.key_attributes.length > 8} style={phoneView ? { display: 'none' } : undefined}
            className="btn-primary !py-2 text-sm flex items-center gap-1.5">
            
            <Save size={15} />{' '}
            {saving ?
            translateText('در حال ذخیره…') :
            product ?
            translateText('ذخیره تغییرات') :
            translateText('انتشار محصول')}
          </button>
        </div>
      </div>

      <div className="product-editor-columns grid lg:grid-cols-[1fr_340px] gap-5 items-start">
        <div className="space-y-5 min-w-0">
          <div className="card rounded-2xl p-5 space-y-4" data-ad-step="0">
            <h3 className="font-black text-sm">{translateText('مشخصات اصلی')}</h3>
            <label className="block text-xs muted">
              {translateText('نام محصول ')}<span className="required-star" aria-hidden="true"> *</span>
              <input
                className="input mt-1.5"
                value={content.value('name')}
                dir={content.dir}
                aria-label={`${content.locale} name`}
                lang={content.locale}
                onChange={(e) => content.update('name', e.target.value)}
                placeholder={content.placeholder('name')} />
              
            </label>
            <label className="block text-xs muted">
              {translateText('معرفی کوتاه (حداکثر ۵۰۰ کاراکتر) ')}<span className="required-star" aria-hidden="true"> *</span>
              <input
                className="input mt-1.5"
                value={content.value('short_description')}
                dir={content.dir}
                aria-label={`${content.locale} short_description`}
                lang={content.locale}
                onChange={(e) => content.update('short_description', e.target.value)}
                placeholder={content.placeholder('short_description')} />
              
            </label>
          </div>

          <div className="card rounded-2xl p-5 space-y-3" data-ad-step="1">
            <h3 className="font-black text-sm">{translateText('توضیحات کامل محصول')}<span className="required-star" aria-hidden="true"> *</span></h3>
            {/*
               اگر ویرایشگر بصری به هر دلیلی خطا بدهد، فرم نباید از کار بیفتد؛
               یک ناحیه‌ی متن خام Markdown جای آن می‌نشیند.
              */}
            <ErrorBoundaryComponent
              resetKey={(product ? getId(product) : 'new-product') + content.locale}
              fallback={
              <div className="space-y-2">
                  <p className="text-[11px] leading-6" style={{ color: '#e85d04' }}>
                    {translateText('ویرایشگر بصری باز نشد؛ متن Markdown را همین‌جا ویرایش کنید. ')}
                  </p>
                  <textarea
                  rows={12}
                  className="input font-mono text-xs leading-6"
                  value={content.value('description')}
                  dir={content.dir}
                  aria-label={`${content.locale} description`}
                  lang={content.locale}
                  onChange={(e) => content.update('description', e.target.value)}
                  placeholder={content.placeholder('description')} />
                
                </div>
              }>
              
              <MarkdownEditorComponent
                direction={content.dir}
                placeholder={content.placeholder('description')}
                value={content.value('description')}
                dir={content.dir}
                aria-label={`${content.locale} description`}
                lang={content.locale}
                onChange={(val) => content.update('description', val)}
                onUploadImage={handleMarkdownUpload} />
              
            </ErrorBoundaryComponent>
          </div>

          <div className="card rounded-2xl p-5 space-y-4" data-ad-step="2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 className="font-black text-sm">
                  <span className="required-star">* </span>{translateText('گالری تصاویر محصول (')}
                  {toFa(form.images_id.length)}
                  {translateText(' / ۲۰) ')}
                </h3>
                <p className="mt-1 text-[10px] muted">
                  {translateText(
                    'اولین تصویر، تصویر اصلی محصول است؛ با دکمه‌ی «اصلی کن» هر تصویر دیگری را جلو بیندازید. '
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {isAdmin &&
                <button
                  type="button"
                  onClick={() => setImageIdOpen((v) => !v)}
                  className="btn-ghost !py-2 text-xs flex items-center gap-1.5"
                  aria-expanded={imageIdOpen}>
                  
                    <Hash size={14} />
                    {translateText(' افزودن با آیدی ')}
                  </button>
                }
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="btn-ghost !py-2 text-xs flex items-center gap-1.5">
                  
                  <Upload size={14} />{' '}
                  {uploading ? translateText('در حال آپلود…') : translateText('آپلود تصویر')}
                </button>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleGalleryUpload} />
              
            </div>

            {/* افزودن تصویر با آیدی — فقط مدیر سیستم */}
            {isAdmin && imageIdOpen &&
            <div className="card2 rounded-xl p-3 space-y-2">
                <label className="block text-[11px] muted">
                  {translateText(
                  'آیدی فایل تصویر در فضای ذخیره‌سازی (چند آیدی را با فاصله یا کاما جدا کنید) '
                )}
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                  className="input flex-1 min-w-[200px] font-mono text-xs"
                  dir="ltr"
                  placeholder={translateText('مثلاً 65f1c0a9b2d3e4f5a6b7c8d9')}
                  value={imageIdInput}
                  onChange={(e) => setImageIdInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addImageById();
                    }
                  }} />
                
                  <button
                  type="button"
                  onClick={addImageById}
                  className="btn-primary !py-2 text-xs flex items-center gap-1.5">
                  
                    <KeyRound size={14} />
                    {translateText(' افزودن ')}
                  </button>
                </div>
                <p className="text-[10px] muted leading-5">
                  {translateText(
                  'آدرس کامل تصویر هم پذیرفته می‌شود؛ فقط بخش آخر آدرس به‌عنوان آیدی ذخیره می‌شود. '
                )}
                </p>
              </div>
            }

            <ProductVideoEditor ids={form.videos_id} onChange={videos_id=>setForm(prev=>({...prev,videos_id}))} onBusyChange={setUploading} disabled={saving||uploading} productId={getId(product)}/>
            {form.images_id.length === 0 ?
            <div className="rounded-xl border border-dashed border-theme p-8 text-center text-xs muted">
                {translateText('هنوز تصویری انتخاب نشده است. روی «آپلود تصویر» بزنید. ')}
              </div> :

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {form.images_id.map((id, idx) =>
              <div
                key={`${id}-${idx}`}
                className="relative aspect-square rounded-xl overflow-hidden border border-theme">
                
                    <StorageImageComponent
                  file={id}
                  alt={translateText('تصویر {{v0}}', { v0: idx + 1 })}
                  className="w-full h-full object-contain"
                  onZoom={(f, a) => setZoomFile({ file: f, alt: a })} />
                
                    <button
                  type="button"
                  onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    images_id: prev.images_id.filter((_, i) => i !== idx)
                  }))
                  }
                  className="absolute top-1 start-1 bg-black/75 text-white rounded-full p-1 hover:bg-red-600 icon-control"
                  aria-label={translateText('حذف تصویر')}>
                  
                      <X size={12} />
                    </button>

                    {idx === 0 ?
                <span
                  className="absolute bottom-1 end-1 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ background: 'var(--primary-color)', color: 'var(--on-primary)' }}>
                  
                        <Star size={10} />
                        {translateText(' اصلی ')}
                      </span> :

                <button
                  type="button"
                  onClick={() => makeMainImage(idx)}
                  className="absolute bottom-1 end-1 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white transition hover:bg-[var(--primary-color)] hover:!text-[#242424]"
                  aria-label={translateText('انتخاب به‌عنوان تصویر اصلی')}
                  title={translateText('انتخاب به‌عنوان تصویر اصلی')}>
                  
                        <Star size={10} />
                        {translateText(' اصلی کن ')}
                      </button>
                }
                  </div>
              )}
              </div>
            }
          </div>
        </div>

        <div className="product-editor-settings space-y-5 min-w-0">
          <div className="card rounded-2xl p-5 space-y-3" data-ad-step="0">
            <h3 className="font-black text-sm">{translateText('انتشار و دسته‌بندی')}</h3>{product&&(!product.advertiser_name||!product.contact_phone)&&<p className="text-xs muted leading-6">{translateText('ad.legacyContact')}</p>}

            <label className="block text-xs muted">{translateText('ad.advertiserName')}<span className="required-star" aria-hidden="true"> *</span><input className="input mt-1" value={form.advertiser_name} maxLength={120} aria-required={!legacyContactUnchanged('advertiser_name')} data-testid="advertiser-name" onChange={(e) => setForm({ ...form, advertiser_name: e.target.value })} /></label>
            <label className="block text-xs muted">{translateText('ad.contactPhone')}<span className="required-star" aria-hidden="true"> *</span><input className="input mt-1" type="tel" dir="ltr" aria-required={!legacyContactUnchanged('contact_phone')} aria-invalid={Boolean(form.contact_phone)&&!/^(?:09\d{9}|\+989\d{9})$/.test(normalizedPhone)} data-testid="advertiser-phone" value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} /></label>

            <label className="block text-xs muted">
              {translateText('دسته‌بندی ')}<span className="required-star" aria-hidden="true"> *</span>
              <select
                className="input mt-1"
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                required>
                
                <option value="">{translateText('انتخاب دسته‌بندی')}</option>
                {categories.map((c) =>
                <option key={getId(c)} value={getId(c)}>
                    {c.parent_id ? `— ${c.name}` : c.name}
                  </option>
                )}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs muted">
                {translateText('برند ')}<span className="required-star" aria-hidden="true"> *</span>
                <input
                  className="input mt-1"
                  placeholder={content.placeholder('brand')}
                  value={content.value('brand')}
                  dir={content.dir}
                  lang={content.locale}
                  aria-label={`${content.locale} brand`}
                  maxLength={100}
                  onChange={(e) => content.update('brand', e.target.value)} />
                
              </label>
              <label className="text-xs muted">
                {language === 'fa' ?
                translateText('سال تولید (شمسی) ') :
                translateText('سال تولید')}
                <select
                  className="input mt-1"
                  value={
                  form.production === '' ? '' : language === 'fa' ? jalaliYearOfGregorian(Number(form.production)) : Number(form.production)
                  }
                  onChange={(e) =>
                  setForm({
                    ...form,
                    production: e.target.value === '' ? '' :
                    language === 'fa' ?
                    gregorianYearOfJalali(Number(e.target.value)) :
                    Number(e.target.value)
                  })
                  }>
                  
                  <option value="">{translateText('ad.optionalYear')}</option>
                  {(language === 'fa' ? JALALI_YEARS : JALALI_YEARS.map(gregorianYearOfJalali)).map((jy) =>
                  <option key={jy} value={jy}>
                      {faDigits(jy)}
                    </option>
                  )}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(!phoneView || product) && <>
              <label className="text-xs muted">
                {translateText('نمایش ')}
                <select
                  className="input mt-1"
                  value={String(form.visibility).toUpperCase()}
                  onChange={(e) => setForm({ ...form, visibility: e.target.value })}>
                  
                  <option value="PUBLIC">{translateText('عمومی')}</option>
                  <option value="PRIVATE">{translateText('خصوصی')}</option>
                </select>
              </label>
              </>}
              {product &&
              <label className="text-xs muted">
                  {translateText('وضعیت انتشار ')}
                  <select
                  className="input mt-1"
                  value={String(form.status).toUpperCase()}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  
                    <option value="ACTIVE">{translateText('فعال')}</option>
                    <option value="INACTIVE">{translateText('غیرفعال')}</option>
                  </select>
                </label>
              }
            </div>

            <label className="flex items-center gap-2 text-sm pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={form.warranty}
                onChange={(e) => setForm({ ...form, warranty: e.target.checked })} />
              
              {translateText('دارای گارانتی ')}
            </label>
            {form.warranty && <label className="block text-xs muted">{translateText('warranty.duration')}{product?.warranty!==true&&<span className="required-star"> *</span>}
              <input className="input mt-1" type="number" min="1" step="1" required={product?.warranty !== true} aria-required={product?.warranty !== true} data-testid="warranty-months" value={form.warranty_months} onChange={(e) => setForm({ ...form, warranty_months: e.target.value })} />
            </label>}
          </div>

          <div className="card rounded-2xl p-5 space-y-3" data-ad-step="3">
            <h3 className="font-black text-sm">{translateText('ad.pricing')}</h3>
            <div className="required-price"><span className="required-star">*</span><MoneyInput price={priceEntry} /></div>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs muted">
                {translateText('ad.minOrder')}
                <input
                  className="input mt-1"
                  type="number"
                  min={1}
                  data-testid="minimum-order"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                
              </label>

            </div>

            <label className="flex items-center gap-2 text-sm pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={form.has_discount}
                onChange={(e) => setForm({ ...form, has_discount: e.target.checked })} />
              
              {translateText('اعمال تخفیف زمان‌دار ')}
            </label>

            {form.has_discount &&
            <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="text-xs muted">
                  {translateText('درصد تخفیف ')}<span className="required-star"> *</span>
                  <input
                  className="input mt-1"
                  type="number"
                  min={1}
                  max={100}
                  value={form.discount_percentage}
                  onChange={(e) => setForm({ ...form, discount_percentage: e.target.value })} />
                
                </label>
                <div className="text-xs muted">
                  {translateText('انقضای تخفیف (شمسی) ')}<span className="required-star"> *</span>
                  <JalaliDateTimePicker
                  value={form.discount_expiry}
                  onChange={(next) => setForm({ ...form, discount_expiry: next })}
                  placeholder={translateText('مثلاً ۱۴۰۵/۰۹/۰۱')} />
                
                  <span className="mt-1 block text-[10px] muted leading-5">
                    {expiryHint(form.discount_expiry)}
                  </span>
                </div>
              </div>
            }
          </div>

          <section className="card rounded-2xl optional-specifications" data-ad-step="3" data-testid="optional-dimensions">
            <button type="button" className="optional-specifications-toggle" aria-expanded={physicalOpen} aria-controls="optional-specifications-content" onClick={()=>setPhysicalOpen(v=>!v)}><span>{translateText('ابعاد، وزن و برچسب‌ها')}</span><ChevronDown size={18} aria-hidden="true" className={physicalOpen?'is-open':''}/></button>
            {physicalOpen&&<div id="optional-specifications-content" className="p-5 pt-0 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs muted">
                {translateText('عرض (')}
                {form.width_unit})
                <input
                  className="input mt-1"
                  type="number"
                  step="any"
                  value={form.width_value}
                  onChange={(e) => setForm({ ...form, width_value: e.target.value })} />
                
              </label>
              <label className="text-xs muted">
                {translateText('ارتفاع (')}
                {form.height_unit})
                <input
                  className="input mt-1"
                  type="number"
                  step="any"
                  value={form.height_value}
                  onChange={(e) => setForm({ ...form, height_value: e.target.value })} />
                
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs muted">
                {translateText('وزن ')}
                <input
                  className="input mt-1"
                  type="number"
                  step="any"
                  value={form.weight_value}
                  onChange={(e) => setForm({ ...form, weight_value: e.target.value })} />
                
              </label>
              <label className="text-xs muted">
                {translateText('واحد وزن ')}
                <select
                  className="input mt-1"
                  value={form.weight_unit}
                  onChange={(e) => setForm({ ...form, weight_unit: e.target.value })}>
                  
                  <option value="G">{translateText('گرم (G)')}</option>
                  <option value="KG">{translateText('کیلوگرم (KG)')}</option>
                </select>
              </label>
            </div>

            <div>
              <span className="text-xs muted block mb-1">{translateText('برچسب‌ها')}</span>
              <div className="flex gap-2">
                <input
                  className="input text-xs"
                  placeholder={content.placeholder('tags')}
                  dir={content.dir}
                  lang={content.locale}
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag();
                    }
                  }} />
                
                <button type="button" onClick={addTag} className="btn-ghost !px-3 icon-control">
                  <Plus size={15} />
                </button>
              </div>
              {content.value('tags').length > 0 &&
              <div className="flex flex-wrap gap-1.5 mt-2">
                  {content.value('tags').map((t) =>
                <span key={t} className="chip !py-0.5 !px-2 text-xs flex items-center gap-1">
                      {t}
                      <button className="icon-control"
                  type="button"
                  onClick={() =>
                  content.update(
                    'tags',
                    content.value('tags').filter((x) => x !== t)
                  )
                  }>
                    
                        <X size={11} />
                      </button>
                    </span>
                )}
                </div>
              }
            </div>
            </div>}
          </section>

          <section className="card rounded-2xl p-5 space-y-3 key-attributes-editor key-attributes-editor-side" data-ad-step="1">
            <h3 className="font-black text-sm flex items-center gap-2">
              <KeyRound size={16} className="text-accent" />
              {translateText('attributes.title')}
              <span className="muted text-[11px] font-normal" dir="ltr">
                {toFa(form.key_attributes.length)} / {toFa(8)}
              </span>
            </h3>

            <p className="muted text-[11px] leading-5">{translateText('attributes.hint')}</p>
            {form.key_attributes.length > 8 &&
            <p role="alert" className="text-xs text-red-500">
                {translateText('attributes.limitExceeded')}
              </p>
            }
            {form.key_attributes.map((row, index) =>
            <fieldset className="attribute-editor-row" key={index}>
                <legend>{translateText('attributes.row', { count: index + 1 })}</legend>
                <label className="attribute-input-label">{translateText('attributes.name')}
                <input
                  className="input"
                  aria-label={`${translateText('attributes.name')} ${index + 1}`}
                  placeholder={translateText('attributes.name')}
                  value={row.name[content.locale] || ''}
                  dir={content.dir} lang={content.locale}
                  maxLength={80}
                  onChange={(e) =>
                  setForm((v) => ({
                    ...v,
                    key_attributes: v.key_attributes.map((r, i) =>
                    i === index ? { ...r, name: { ...r.name, [content.locale]: e.target.value } } : r
                    )
                  }))
                  } />
                
                </label>
                <label className="attribute-input-label">{translateText('attributes.value')}
                <input
                  className="input"
                  aria-label={`${translateText('attributes.value')} ${index + 1}`}
                  placeholder={translateText('attributes.value')}
                  value={row.value[content.locale] || ''}
                  dir={content.dir} lang={content.locale}
                  maxLength={500}
                  onChange={(e) =>
                  setForm((v) => ({
                    ...v,
                    key_attributes: v.key_attributes.map((r, i) =>
                    i === index ? { ...r, value: { ...r.value, [content.locale]: e.target.value } } : r
                    )
                  }))
                  } />
                
                </label>
                <button
                type="button"
                className="review-button secondary icon icon-control"
                aria-label={translateText('attributes.remove')}
                onClick={() =>
                setForm((v) => ({
                  ...v,
                  key_attributes: v.key_attributes.filter((_, i) => i !== index)
                }))
                }>
                
                  <X size={16} />
                </button>
              </fieldset>
            )}
            <button
              type="button"
              className="review-button secondary w-full"
              disabled={form.key_attributes.length >= 8}
              onClick={() =>
              setForm((v) => ({
                ...v,
                key_attributes: [...v.key_attributes, { name: {}, value: {} }]
              }))
              }>
              
              <Plus size={16} />
              {translateText('attributes.add')}
            </button>
          </section>
        </div>
      </div>

      <ImageLightboxComponent
        file={zoomFile?.file}
        alt={zoomFile?.alt}
        onClose={() => setZoomFile(null)} />
      
      {phoneView&&step<3&&!stepValid(step)&&<p role="status" className="text-xs muted">{translateText('ad.completeStep')}{step===0 && <span className="block mt-1">{missingBasics().join(' · ')}</span>}</p>}
      <div className="ad-wizard-navigation"><button type="button" className="btn-ghost" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>{translateText('ad.previous')}</button>{step < 3 && <button type="button" className="btn-primary" disabled={uploading} onClick={nextStep}>{translateText('ad.next')}</button>}{step===3&&<button type="submit" disabled={saving||uploading} className="btn-primary" data-testid="wizard-publish">{translateText(product?'ذخیره تغییرات':'انتشار محصول')}</button>}</div>
    </form>);

}

export default ProductEditorComponent;
