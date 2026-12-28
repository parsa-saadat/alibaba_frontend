import {Video} from 'lucide-react';
import {API} from '../../config/api';
import {getId} from '../../utils/helpers/response';
import {t,formatNumber} from '../../i18n/runtime';
export default function ProductVideos({videos=[]}){
 if(!videos.length)return null;
 return <section className="card rounded-2xl p-4 mt-4 space-y-4" data-testid="product-videos"><h2 className="font-black text-sm flex items-center gap-2"><Video size={18}/>{t('video.title')}</h2>{videos.map((file,index)=>{const id=getId(file);return <div key={id}><video className="product-video-player" controls playsInline preload="metadata" src={`${API}/product-videos/${encodeURIComponent(id)}/content`} aria-label={t('video.number',{v0:formatNumber(index+1)})}>{t('video.fallback')}</video></div>})}</section>;
}
