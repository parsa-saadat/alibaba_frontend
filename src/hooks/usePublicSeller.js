import {useEffect,useState} from 'react';
import {getId} from '../utils/helpers/response';
import {fetchPublicUser,SELLER_IDENTITY_EVENT} from '../services/sellerApi';

// Detail views always request a fresh identity. Cached list probes remain shared.
// A sequence guard prevents an older response overwriting a just-saved logo.
export default function usePublicSeller(reference){
 const id=getId(reference);
 const [state,setState]=useState({id:'',seller:null,loading:false,error:false});
 useEffect(()=>{
  if(!id)return undefined;
  let alive=true,sequence=0;
  const refresh=async()=>{
   const current=++sequence;
   setState(previous=>({id,seller:previous.id===id?previous.seller:null,loading:true,error:false}));
   try{
    const seller=await fetchPublicUser(id,{force:true});
    if(!seller?._id)throw new Error('Seller not found');
    if(alive&&current===sequence)setState({id,seller,loading:false,error:false});
   }catch{
    if(alive&&current===sequence)setState({id,seller:null,loading:false,error:true});
   }
  };
  const onVisible=()=>{if(document.visibilityState==='visible')refresh();};
  refresh();
  window.addEventListener(SELLER_IDENTITY_EVENT,refresh);
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',onVisible);
  return()=>{alive=false;sequence++;window.removeEventListener(SELLER_IDENTITY_EVENT,refresh);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',onVisible);};
 },[id]);
 return state.id===id?state:{id,seller:null,loading:!!id,error:false};
}
