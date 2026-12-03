"use client";
import {useEffect,useState} from "react";
import {useParams,useRouter} from "next/navigation";
import Link from "next/link";
import api from "../../../lib/api";
import {isLocalMode,setActiveWorkspace} from "../../../lib/local-mode";
import {workspaceBrand} from "../../../lib/workspace-brand";
import TenantCustomerView from "../../components/TenantCustomerView";
export default function PublicBarbershop(){
 const {slug}=useParams();
 return <BarbershopProfile key={String(slug)} slug={String(slug)}/>;
}
function BarbershopProfile({slug}:{slug:string}){
 const router=useRouter();
 const [item,setItem]=useState<any>(null),[state,setState]=useState("loading"),[attempt,setAttempt]=useState(0),[hostTenant,setHostTenant]=useState(true);
 useEffect(()=>{const root=process.env.NEXT_PUBLIC_ROOT_DOMAIN||"localhost";setHostTenant(window.location.hostname===String(slug)+"."+root);},[slug]);
 useEffect(()=>{let active=true;setState("loading");setItem(null);api.get("/public/barbershops/"+encodeURIComponent(String(slug))).then(({data})=>{if(active){setItem(data);setState("ready");}}).catch(e=>{if(active)setState(e.response?.status===404?"notfound":"error");});return()=>{active=false;};},[slug,attempt]);
 const brand=workspaceBrand(item?.name||"Barbearia",item?.brand);
 const canBook=state==="ready"&&item?.bookingEnabled===true&&!hostTenant;
 function book(service=""){if(!canBook)return;if(!isLocalMode){sessionStorage.removeItem("studio-booking:"+slug);router.push("/b/"+encodeURIComponent(String(slug))+"/agendar"+(service?"?service="+encodeURIComponent(service):""));return;}setActiveWorkspace(String(slug));sessionStorage.setItem("bookingDraft",JSON.stringify({service:item.services?.find(s=>s.id===service)?.name||"",workspaceSlug:slug}));router.push("/agendamento?workspace="+encodeURIComponent(String(slug)));}
 return <main className="tenant-public tenant-public-live" data-layout={brand.layout} style={{background:brand.bg,color:brand.text}}>
  {isLocalMode&&<p className="text-center p-2 text-xs">Simulação local · dados de teste neste navegador.</p>}
  {state==="ready"?<TenantCustomerView brand={brand} services={item.services||[]} professionals={item.professionals||[]} bookingEnabled={canBook} onBook={book}/>:<div className="p-6 max-w-lg mx-auto space-y-4">
   {state==="loading"?<p role="status">Carregando perfil…</p>:state==="notfound"?<h1>Este perfil não está disponível</h1>:<><h1>Não foi possível carregar o perfil</h1><button className="ui-secondary" onClick={()=>setAttempt(n=>n+1)}>Tentar novamente</button></>}
   <Link className="ui-secondary" href="/">Voltar ao início</Link>
  </div>}
 </main>;
}
