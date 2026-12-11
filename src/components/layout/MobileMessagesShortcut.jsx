import {Link,useLocation} from 'react-router-dom';
import {MessageSquare} from 'lucide-react';
import {useShop} from '../../contexts/ShopContext';
import {useChat} from '../../contexts/ChatContext';
import {t,formatNumber} from '../../i18n/runtime';
export default function MobileMessagesShortcut(){
 const {user}=useShop();const {unread}=useChat();const {pathname}=useLocation();
 if(/messages|\/auth|\/admin|\/dashboard/.test(pathname))return null;
 const seller=(pathname==='/seller'||pathname.startsWith('/seller/'))||user?.is_seller||user?.role==='seller';
 const to=seller?'/seller/messages':'/account/messages';const count=seller?unread.seller_total:unread.buyer_total;
 return <Link to={to} className="mobile-messages-shortcut" aria-label={t('chat.messages')} title={t('chat.messages')}><MessageSquare size={20}/><span>{t('chat.messages')}</span>{count>0&&<b>{formatNumber(count)}</b>}</Link>;
}
