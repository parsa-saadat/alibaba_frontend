import {ShieldCheck,ShieldQuestion} from 'lucide-react';
import {t} from '../../i18n/runtime';
export default function PublicTrustBadge({trusted=false,showUntrusted=false}){const Icon=trusted?ShieldCheck:ShieldQuestion;return trusted||showUntrusted?<span className={`seller-trust-status ${trusted?'is-trusted':'is-untrusted'}`}><Icon size={18} aria-hidden="true"/><span>{t(trusted?'ad.trusted':'ad.notTrusted')}</span></span>:null;}
