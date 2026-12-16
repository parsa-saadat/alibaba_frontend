import {useCallback,useEffect,useRef,useState} from 'react';
import axios from 'axios';
import {API} from '../config/api';
import {getBody,getList} from '../utils/helpers/response';

// Each query owns its page, abort controller and IDs; stale responses never append.
export default function useInfiniteCatalog(query='',enabled=true,limit=20){
 const [state,setState]=useState({items:[],loading:enabled,error:false,more:enabled,total:0});
 const current=useRef(null);
 const load=useCallback(()=>current.current?.load(),[]);
 useEffect(()=>{
  const run={page:1,busy:false,dead:false,more:enabled,ids:new Set(),controller:null};current.current=run;
  setState({items:[],loading:enabled,error:false,more:enabled,total:0});
  run.load=async()=>{
   if(run.dead||run.busy||!run.more)return;
   run.busy=true;const controller=new AbortController();run.controller=controller;
   setState(old=>({...old,loading:true,error:false}));
   try{
    const params=new URLSearchParams(query);params.set('page',String(run.page));params.set('limit',String(limit));
    const response=await axios.get(`${API}/product?${params}`,{signal:controller.signal,timeout:15000});
    if(run.dead)return;
    if(response.data?.success===false)throw Error('Catalog unavailable');
    const rows=getList(response),body=getBody(response);
    const fresh=rows.filter(p=>{const id=String(p._id||p.id||'');if(!id||run.ids.has(id))return false;run.ids.add(id);return true;});
    const pages=Number(body?.totalPages),total=Number(body?.total??body?.count);
    run.more=rows.length>0&&fresh.length>0&&(Number.isFinite(pages)?run.page<pages:Number.isFinite(total)?run.ids.size<total:rows.length===limit);
    run.page+=1;
    setState(old=>({items:[...old.items,...fresh],loading:false,error:false,more:run.more,total:Number.isFinite(total)?total:run.ids.size}));
   }catch(error){if(!run.dead&&!controller.signal.aborted)setState(old=>({...old,loading:false,error:true}));}
   finally{run.busy=false;}
  };
  if(enabled)run.load();
  return()=>{run.dead=true;run.controller?.abort();};
 },[query,enabled,limit]);
 return {...state,load};
}
