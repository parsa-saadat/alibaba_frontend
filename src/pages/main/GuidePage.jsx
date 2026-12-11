import { t as translateText } from '../../i18n/runtime.js';
import React from 'react';
import { useParams } from 'react-router-dom';
import { BookOpen, ShoppingBag, Store } from 'lucide-react';
import LegalPageComponent from '../../components/legal/LegalPageComponent';

/*
 * راهنما — دو نسخه:
 *   /guide/buying  → راهنمای خرید
 *   /guide/selling → راهنمای فروش در ژئوکالا
 * با همان قالب صفحه‌های قوانین ساخته شده تا ظاهر یکدست باشد.
 */

const BUYING_SECTIONS = [
{
  id: 'find',
  title: translateText("پیدا کردن کالا"),
  items: [
  translateText("از منوی دسته‌بندی‌ها یا جستجوی بالای سایت کالا را پیدا کنید."),
  translateText("در صفحه‌ی هر کالا مشخصات، عکس‌ها و اطلاعات فروشنده را ببینید."),
  translateText("برای مقایسه، کالاها را به «مقایسه» اضافه کنید؛ برای بعداً، به «علاقه‌مندی‌ها».")]

},




























{
  id: 'help',
  title: translateText("نیاز به کمک دارید؟"),
  paragraphs: [
  translateText("b2b.contactIntro")]

}];


const SELLING_SECTIONS = [
{
  id: 'request',
  title: translateText("ثبت درخواست فروشندگی"),
  items: [
  translateText("وارد حساب شوید و از صفحه‌ی «پروفایل»، فرم «درخواست فروشندگی» را پر کنید."),

  translateText("بعد از ارسال، درخواست شما در انتظار بررسی مدیر قرار می‌گیرد.")]

},
{
  id: 'approval',
  title: translateText("تأیید و ورود به پنل"),
  items: [
  translateText("پنل فروشنده فقط برای فروشنده‌ی تأییدشده باز است."),
  translateText("بعد از تأیید، سایت نشست شما را خودکار به‌روز می‌کند؛ اگر پنل باز نشد، یک‌بار خارج و دوباره وارد شوید.")]

},
{
  id: 'plan',
  title: translateText("تهیه‌ی پلن"),
  paragraphs: [
  translateText("برای ساخت فروشگاه و محصول به یک پلن فعال نیاز دارید. تعداد فروشگاه و محصول مجاز، به پلن شما بستگی دارد.")],

  items: [
  translateText("از «پلن و اشتراک» در پنل، پلن مناسب را بخرید."),
  translateText("با تمام شدن اعتبار پلن، ساخت فروشگاه و محصول جدید تا تمدید متوقف می‌شود.")]

},
{
  id: 'store-product',
  title: translateText("ساخت فروشگاه و محصول"),
  items: [
  translateText("اول از بخش «فروشگاه‌ها» فروشگاه بسازید، بعد از «محصولات من» کالا اضافه کنید."),
  translateText("عکس‌های واضح، مشخصات دقیق و موجودی درست، شانس فروش را بالا می‌برد."),
  translateText("فروشگاهی که مدیریت مسدود کرده باشد (وضعیت «مسدود توسط مدیریت») را خودتان نمی‌توانید فعال کنید.")]

}];










const TABS = [
{ key: 'buying', label: translateText("راهنمای خرید"), to: '/guide/buying' },
{ key: 'selling', label: translateText("راهنمای فروش"), to: '/guide/selling' }];


const CONTENT = {
  buying: {
    icon: ShoppingBag,
    badge: translateText("برای خریداران"),
    title: translateText("راهنمای خرید از ژئوکالا"),
    subtitle: translateText("catalog.scope"),
    highlights: [],
    sections: BUYING_SECTIONS
  },
  selling: {
    icon: Store,
    badge: translateText("برای فروشندگان"),
    title: translateText("راهنمای فروش در ژئوکالا"),
    subtitle: translateText("catalog.scope"),
    highlights: [translateText("تأیید مدیر لازم است"), translateText("برای محصول، پلن فعال لازم است")],
    sections: SELLING_SECTIONS
  }
};

function GuidePage() {
  const { topic } = useParams();
  const key = topic && CONTENT[topic] ? topic : 'buying';
  const content = CONTENT[key];

  return (
    <LegalPageComponent
      crumb={translateText("راهنما")}
      tabs={TABS}
      activeTab={key}
      icon={content.icon || BookOpen}
      badge={content.badge}
      title={content.title}
      subtitle={content.subtitle}
      highlights={content.highlights}
      sections={content.sections} />);


}

export default GuidePage;
