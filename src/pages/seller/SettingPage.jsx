import PlanOverview from '../../components/panel/PlanOverview';
import SellerCompanyEditor from '../../components/panel/SellerCompanyEditor';
import SellerLogoEditor from '../../components/panel/SellerLogoEditor';
import { t as translateText } from '../../i18n/runtime.js';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Settings,
  Store,
} from 'lucide-react';
import { useShop } from '../../contexts/ShopContext';
import { authHeaders } from '../../utils/helpers/storage';
import { Loading } from '../../components/common/ScroolToTopComponent';
import { isTrustedSeller } from '../../utils/helpers/user';
import PanelPageHeader from '../../components/panel/PanelPageHeaderComponent';

const API = import.meta.env.VITE_APP_API_URL || import.meta.env.VITE_API_URL || '/api';

function SettingPage() {
  const { user, refreshUser } = useShop();
  const [loading, setLoading] = useState(true);
  const [seller, setSeller] = useState(null);
  /* جزئیات پلن فعال — شناسه‌ی خام پلن هیچ‌جا به کاربر نشان داده نمی‌شود */
  const [plan, setPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(false);

  /*
   * اطلاعات فروشنده از روت کاربر خوانده می‌شود (روت /seller/:id فقط برای ادمین است).
   * برای خود کاربر، GET /user/:id اطلاعات کامل (شامل فیلدهای فروشندگی) را برمی‌گرداند.
   */
  useEffect(() => {
    if (!user) return setLoading(false);
    const controller = new AbortController();

    axios
      .get(`${API}/user/${user._id}`, { ...authHeaders(), signal: controller.signal })
      .then((res) => {
        const data = res.data?.body;
        if (!data) return;
        setSeller(data);

      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [user]);

  /*
   * جزئیات پلن فعال: از روت عمومی `GET /plan/:id` خوانده می‌شود تا به جای
   * شناسه‌ی خام، نام/مدت/تاریخ/امکانات پلن نمایش داده شود.
   */
  useEffect(() => {
    const raw = seller?.seller_plan?.plan_id;
    const id = raw ? (typeof raw === 'string' ? raw : raw._id || raw.id) : '';
    if (!id) {
      setPlan(null);
      return undefined;
    }

    const controller = new AbortController();
    setPlanLoading(true);

    axios
      .get(`${API}/plan/${id}`, { ...authHeaders(), signal: controller.signal, timeout: 15000 })
      .then((res) => {
        const data = res.data?.body;
        if (data && typeof data === 'object') setPlan(data);
      })
      .catch(() => setPlan(null))
      .finally(() => {
        if (!controller.signal.aborted) setPlanLoading(false);
      });

    return () => controller.abort();
  }, [seller]);

  const isApproved = seller?.seller_approved_status === true;
  const isActive = String(seller?.seller_active_status || '').toUpperCase() === 'ACTIVE';

  if (loading) {
    return (
      <div className="py-16">
        <Loading label={translateText('در حال دریافت مشخصات فروشنده…')} />
      </div>
    );
  }

  /* کاربر فروشنده نیست */
  if (!seller?.is_seller) {
    return (
      <div className="card rounded-3xl p-8 max-w-2xl text-center">
        <Store size={32} className="mx-auto text-accent" />
        <h2 className="font-black text-lg mt-3">{translateText('هنوز فروشنده نیستید')}</h2>
        <p className="text-xs muted leading-6 mt-2">
          {translateText(
            'برای دسترسی به تنظیمات فروشندگی، ابتدا درخواست فروشنده ثبت کنید و پس از تأیید مدیر، فروشگاه خود را بسازید. ',
          )}
        </p>
        <Link to="/account" className="btn-primary inline-flex mt-4">
          {translateText('ثبت درخواست فروشندگی ')}
        </Link>
      </div>
    );
  }


  return (
    <div className="space-y-5 max-w-5xl">
      <PanelPageHeader
        icon={Settings}
        title={translateText('تنظیمات فروشندگی')}
        subtitle={translateText('plans.settingsSubtitle')}
      />

        <PlanOverview settings
          plan={plan}
          loading={planLoading}
          startAt={seller?.seller_plan?.start_at}
          hasPlan={Boolean(seller?.seller_plan?.plan_id)}
        />


      <SellerCompanyEditor initialName={seller?.company_name} onSaved={refreshUser}/>
      <SellerLogoEditor initialLogo={seller?.seller_logo_id} onSaved={refreshUser}/>
      <section className="card rounded-3xl p-5 space-y-4">
        {/* وضعیت فروشنده */}
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-black text-lg me-auto">{translateText('تنظیمات فروشندگی')}</h2>
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
              isApproved ? 'bg-emerald-500/15 text-emerald-400' : 'bg-orange-500/15 text-orange-400'
            }`}
          >
            {isApproved ? translateText('تأییدشده') : translateText('در انتظار تأیید')}
          </span>
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
              isActive ? 'bg-blue-500/15 text-blue-400' : 'bg-red-500/15 text-red-400'
            }`}
          >
            {isActive ? translateText('فعال') : translateText('غیرفعال')}
          </span>
          {isTrustedSeller(seller) && (
            <span className="chip !cursor-default !py-1 !px-2.5 text-[11px] flex items-center gap-1">
              <BadgeCheck size={12} className="text-accent" />
              {translateText('فروشنده مورد اعتماد ')}
            </span>
          )}
        </div>

      </section>
    </div>
  );
}

export default SettingPage;

