import {useEffect,useState} from 'react';
import axios from 'axios';
import {useShop} from '../contexts/ShopContext';
import {API} from '../config/api';
import {authHeaders} from '../utils/helpers/storage';
export default function useListingCapacity(){
 const {user}=useShop();const [plan,setPlan]=useState(null),[loading,setLoading]=useState(true);const id=user?.seller_plan?.plan_id?._id||user?.seller_plan?.plan_id;
 useEffect(()=>{let alive=true;setLoading(true);if(!id){setPlan(null);setLoading(false);return;}axios.get(`${API}/plan/${id}`,authHeaders()).then(r=>{if(alive)setPlan(r.data.body);}).catch(()=>{if(alive)setPlan(null);}).finally(()=>{if(alive)setLoading(false);});return()=>{alive=false;};},[id]);
 const start=new Date(user?.seller_plan?.start_at).getTime();const expired=plan?.duration_days!=null&&(!Number.isFinite(start)||Date.now()>=start+plan.duration_days*86400000);const planActive=Boolean(plan&&plan.status==='ACTIVE'&&!expired);
 return {loading,plan,planActive,isAdmin:['admin','root'].includes(user?.role),reason:expired?'expired':!id?'no-plan':null};
}
