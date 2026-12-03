"use client";
import {useRef,useState} from "react";
import api from "../../lib/api";
import {isLocalMode,saveLocalWorkspaceBrand} from "../../lib/local-mode";
import {themes,workspaceBrand,prepareImage} from "../../lib/workspace-brand";
import TenantCustomerView from "./TenantCustomerView";
export default function WorkspaceBrandEditor({initial=null,workspaceId=null,onSaved=null,onDirty=null,catalog=null,bookingEnabled=false}){
 const [brand,setBrand]=useState(()=>workspaceBrand(initial?.name||"Minha barbearia",initial?.brand)),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false),[uploading,setUploading]=useState(false),[dirty,setDirty]=useState(false);
 const generation=useRef(0);
 const change=(k,v)=>{setBrand(p=>({...p,[k]:v}));setDirty(true);onDirty?.(true);setNotice("");};
 async function upload(kind:"photo"|"logo",file?:File){if(!file)return;const current=++generation.current;setUploading(true);setNotice("");try{const image=await prepareImage(file,kind);if(current===generation.current)change(kind,image);}catch(e){if(current===generation.current)setNotice(e instanceof Error?e.message:"Não foi possível ler a imagem.");}finally{if(current===generation.current)setUploading(false);}}
 async function save(){if(busy||uploading)return;setBusy(true);setNotice("");try{
 const {id,name,tag,accent,photo,logo,font,layout}=brand;
 if(name.trim().length<2||name.trim().length>50){setNotice("Informe um nome comercial válido.");return;}
 const valid={id,name:name.trim(),tag,accent,photo,logo,font,layout};
 if(isLocalMode&&workspaceId)saveLocalWorkspaceBrand(workspaceId,valid);
 else if(workspaceId)await api.patch("/workspaces/"+encodeURIComponent(workspaceId)+"/brand",valid);
 else {localStorage.setItem("studio-workspace-sample:legacy:"+id,JSON.stringify(valid));}
 const saved={...valid,gallery:brand.gallery};onSaved?.(saved);setBrand(workspaceBrand(saved.name,saved));setDirty(false);onDirty?.(false);setNotice(workspaceId?"Identidade salva no seu espaço.":"Prévia salva neste navegador.");
 }catch(error){setNotice(error.response?.status===404?"Espaço não disponível.":error.response?.status===400?"Confira os dados e o tamanho das imagens.":"Não foi possível salvar a identidade.");}finally{setBusy(false);}}
 return <section className="integrated-editor" aria-label="Editor de identidade do espaço">
 <div className="integrated-editor-controls"><span className="platform-eyebrow">IDENTIDADE VISUAL</span><h2>Sua marca no perfil público</h2>
 <p>O perfil público usa o mesmo visual desta prévia. Envie suas próprias imagens.</p>
 <label>Modelo<select className="ui-field" value={brand.id} disabled={busy||uploading} onChange={e=>{const t=themes.find(b=>b.id===e.target.value);if(t){setBrand(p=>({...p,...t}));setDirty(true);onDirty?.(true);setNotice("");}}}>{themes.map(b=><option value={b.id} key={b.id}>{b.label}</option>)}</select></label>
 <label>Nome comercial<input className="ui-field" maxLength={50} disabled={busy} value={brand.name} onChange={e=>change("name",e.target.value)}/></label>
 <label>Slogan<input className="ui-field" maxLength={90} disabled={busy} value={brand.tag} onChange={e=>change("tag",e.target.value)}/></label>
 <label>Cor principal<input type="color" disabled={busy} value={brand.accent} onChange={e=>change("accent",e.target.value)}/></label>
 <label>Capa da barbearia<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy||uploading} onChange={e=>{const file=e.target.files?.[0];e.target.value="";upload("photo",file);}}/></label>
 {brand.photo&&<button type="button" className="ui-secondary" disabled={busy||uploading} onClick={()=>change("photo","")}>Remover capa</button>}
 <label>Logotipo da barbearia<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy||uploading} onChange={e=>{const file=e.target.files?.[0];e.target.value="";upload("logo",file);}}/></label>
 {brand.logo&&<button type="button" className="ui-secondary" disabled={busy||uploading} onClick={()=>change("logo","")}>Remover logotipo</button>}
 <p>PNG, JPG ou WebP · até 8 MB por arquivo. As imagens são reduzidas automaticamente para publicação.</p>
 <label>Composição<select className="ui-field" disabled={busy} value={brand.layout} onChange={e=>change("layout",e.target.value)}><option value="compact">Compacta</option><option value="editorial">Editorial</option><option value="rounded">Arredondada</option></select></label>
 <label>Fonte<select className="ui-field" disabled={busy} value={brand.font} onChange={e=>change("font",e.target.value)}><option value="sans-serif">Sem serifa</option><option value="Georgia, serif">Serifada</option></select></label>
 <button type="button" className="ui-primary" onClick={save} disabled={busy||uploading}>{busy?"Salvando…":uploading?"Processando imagem…":"Salvar identidade"}</button>
 {notice&&<p role="status">{notice}</p>}
 {dirty&&<p role="status">Alterações ainda não salvas. Salve a identidade antes de compartilhar o perfil.</p>}
 <p className="text-sm">{initial?.status==="PUBLISHED"?"Salvar atualiza o perfil público imediatamente.":"Salve a identidade e publique o espaço para disponibilizar o perfil."}</p>
 </div><div className="integrated-editor-preview"><p className="platform-eyebrow mb-3">Prévia do cliente</p><div className="integrated-editor-device"><TenantCustomerView brand={brand} services={catalog?.services||initial?.services||[]} professionals={catalog?.professionals||initial?.professionals||[]} bookingEnabled={bookingEnabled} preview/></div></div>
 </section>;
}
