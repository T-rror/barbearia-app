"use client";
import {ImagePlus,Trash2,ArrowUp,ArrowDown,Pencil,Eye} from "lucide-react";
import {useRef,useState} from "react";
import api from "../../lib/api";
import {isLocalMode,saveLocalWorkspaceBrand} from "../../lib/local-mode";
import {themes,workspaceBrand,prepareImage,GALLERY_MAX} from "../../lib/workspace-brand";
import TenantCustomerView from "./TenantCustomerView";
export default function WorkspaceBrandEditor({initial=null,workspaceId=null,onSaved=null,onDirty=null,catalog=null,bookingEnabled=false}){
 const [brand,setBrand]=useState(()=>workspaceBrand(initial?.name||"Minha barbearia",initial?.brand)),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false),[uploading,setUploading]=useState(false),[dirty,setDirty]=useState(false);
 const generation=useRef(0),savedBrand=useRef(brand),coverInput=useRef<HTMLInputElement>(null),logoInput=useRef<HTMLInputElement>(null),galleryInput=useRef<HTMLInputElement>(null),replaceInput=useRef<HTMLInputElement>(null),replaceIndex=useRef<number|null>(null),previewRef=useRef<HTMLDivElement>(null);
 const locked=busy||uploading;
 const change=(k,v)=>{setBrand(p=>({...p,[k]:v}));setDirty(true);onDirty?.(true);setNotice("");};
 async function upload(kind:"photo"|"logo",file?:File){if(!file)return;const current=++generation.current;setUploading(true);setNotice("");try{const image=await prepareImage(file,kind);if(current===generation.current)change(kind,image);}catch(e){if(current===generation.current)setNotice(e instanceof Error?e.message:"Não foi possível ler a imagem.");}finally{if(current===generation.current)setUploading(false);}}
 async function galleryUpload(files:File[],index:number|null=null){
  if(!files.length||locked)return;
  if(index===null&&brand.gallery.length+files.length>GALLERY_MAX){setNotice("Limite de "+GALLERY_MAX+" fotos.");return;}
  setUploading(true);setNotice("");
  try{const photos=await Promise.all(files.map(file=>prepareImage(file,"gallery")));const next=[...brand.gallery];if(index===null)next.push(...photos);else next[index]=photos[0];if(new Set(next).size!==next.length)throw Error("Foto já adicionada.");change("gallery",next);}
  catch(e){setNotice(e instanceof Error?e.message:"Não foi possível carregar a foto.");}finally{setUploading(false);}
 }
 function move(i:number,delta:number){const next=[...brand.gallery],j=i+delta;if(j<0||j>=next.length)return;[next[i],next[j]]=[next[j],next[i]];change("gallery",next);}
 function cancel(){setBrand(savedBrand.current);setDirty(false);onDirty?.(false);setNotice("Alterações descartadas.");}
 async function save(){if(busy||uploading)return;setBusy(true);setNotice("");try{
 const {id,name,tag,accent,photo,logo,font,layout,gallery}=brand;
 if(name.trim().length<2||name.trim().length>50){setNotice("Informe um nome comercial válido.");return;}
 const valid={id,name:name.trim(),tag,accent,photo,logo,font,layout,gallery};
 if(isLocalMode&&workspaceId)saveLocalWorkspaceBrand(workspaceId,valid);
 else if(workspaceId)await api.patch("/workspaces/"+encodeURIComponent(workspaceId)+"/brand",valid);
 else {localStorage.setItem("studio-workspace-sample:legacy:"+id,JSON.stringify(valid));}
 const saved=workspaceBrand(valid.name,valid);savedBrand.current=saved;onSaved?.(valid);setBrand(saved);setDirty(false);onDirty?.(false);setNotice(workspaceId?"Identidade salva no seu espaço.":"Prévia salva neste navegador.");
 }catch(error){setNotice(error.response?.status===404?"Espaço não disponível.":error.response?.status===400?"Confira os dados e o tamanho das imagens.":"Não foi possível salvar a identidade.");}finally{setBusy(false);}}
 return <section className="integrated-editor" aria-label="Editor de identidade do espaço">
 <div className="integrated-editor-controls"><span className="platform-eyebrow">IDENTIDADE VISUAL</span><h2>Sua marca no perfil público</h2>
 <p>O perfil público usa o mesmo visual desta prévia. Envie suas próprias imagens.</p>
 <label>Modelo<select className="ui-field" value={brand.id} disabled={busy||uploading} onChange={e=>{const t=themes.find(b=>b.id===e.target.value);if(t){setBrand(p=>({...p,...t}));setDirty(true);onDirty?.(true);setNotice("");}}}>{themes.map(b=><option value={b.id} key={b.id}>{b.label}</option>)}</select></label>
 <label>Nome comercial<input className="ui-field" maxLength={50} disabled={locked} value={brand.name} onChange={e=>change("name",e.target.value)}/></label>
 <label>Slogan<input className="ui-field" maxLength={90} disabled={locked} value={brand.tag} onChange={e=>change("tag",e.target.value)}/></label>
 <label>Cor principal<input type="color" disabled={locked} value={brand.accent} onChange={e=>change("accent",e.target.value)}/></label>
 <section className="workspace-media-section" aria-label="Imagens da marca"><h3>Imagens da marca</h3>
 <div className="workspace-media-card"><strong>Capa da barbearia</strong>{brand.photo?<img className="workspace-cover-thumb" src={brand.photo} alt="Capa atual"/>:<p>Adicione uma capa.</p>}
 <input ref={coverInput} aria-label="Capa da barbearia" type="file" accept="image/png,image/jpeg,image/webp" hidden disabled={locked} onChange={e=>{const file=e.target.files?.[0];e.target.value="";upload("photo",file);}}/>
 <div className="workspace-media-actions"><button type="button" className="ui-secondary" disabled={locked} onClick={()=>coverInput.current?.click()}><ImagePlus size={18}/>{brand.photo?"Substituir capa":"Adicionar capa"}</button>{brand.photo&&<button type="button" className="ui-secondary workspace-danger" disabled={locked} onClick={()=>change("photo","")}><Trash2 size={18}/>Remover capa</button>}</div></div>
 <div className="workspace-media-card"><strong>Logotipo da barbearia</strong>{brand.logo?<img className="workspace-logo-thumb" src={brand.logo} alt="Logotipo atual"/>:<p>Adicione seu logotipo.</p>}
 <input ref={logoInput} aria-label="Logotipo da barbearia" type="file" accept="image/png,image/jpeg,image/webp" hidden disabled={locked} onChange={e=>{const file=e.target.files?.[0];e.target.value="";upload("logo",file);}}/>
 <div className="workspace-media-actions"><button type="button" className="ui-secondary" disabled={locked} onClick={()=>logoInput.current?.click()}><ImagePlus size={18}/>{brand.logo?"Substituir logotipo":"Adicionar logotipo"}</button>{brand.logo&&<button type="button" className="ui-secondary workspace-danger" disabled={locked} onClick={()=>change("logo","")}><Trash2 size={18}/>Remover logotipo</button>}</div></div>
 <p>PNG, JPG ou WebP · até 8 MB por arquivo. As imagens são reduzidas automaticamente.</p></section>
 <section className="workspace-media-section" aria-label="Galeria de trabalhos"><h3>Conheça nosso trabalho</h3><p>{brand.gallery.length} de {GALLERY_MAX} fotos.</p>
 <div className="workspace-gallery-editor">{brand.gallery.map((src,i)=><article className="workspace-media-card" key={src}><img src={src} alt={"Foto da galeria "+(i+1)}/><div className="workspace-gallery-actions"><button type="button" aria-label={"Mover foto "+(i+1)+" para cima"} disabled={locked||i===0} onClick={()=>move(i,-1)}><ArrowUp size={18}/></button><button type="button" aria-label={"Mover foto "+(i+1)+" para baixo"} disabled={locked||i===brand.gallery.length-1} onClick={()=>move(i,1)}><ArrowDown size={18}/></button><button type="button" aria-label={"Substituir foto "+(i+1)} disabled={locked} onClick={()=>{replaceIndex.current=i;replaceInput.current?.click();}}><Pencil size={18}/></button><button type="button" className="workspace-danger" aria-label={"Excluir foto "+(i+1)} disabled={locked} onClick={()=>change("gallery",brand.gallery.filter((_,j)=>j!==i))}><Trash2 size={18}/></button></div></article>)}</div>
 {!brand.gallery.length&&<p>Sem fotos. A galeria fica oculta no perfil público.</p>}
 <input ref={galleryInput} type="file" aria-label="Fotos da galeria" multiple accept="image/png,image/jpeg,image/webp" hidden disabled={locked} onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value="";galleryUpload(files);}}/>
 <input ref={replaceInput} type="file" aria-label="Nova foto da galeria" accept="image/png,image/jpeg,image/webp" hidden disabled={locked} onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value="";galleryUpload(files,replaceIndex.current);}}/>
 <button type="button" className="ui-secondary" disabled={locked||brand.gallery.length>=GALLERY_MAX} onClick={()=>galleryInput.current?.click()}><ImagePlus size={18}/>Adicionar fotos</button></section>
 <label>Composição<select className="ui-field" disabled={locked} value={brand.layout} onChange={e=>change("layout",e.target.value)}><option value="compact">Compacta</option><option value="editorial">Editorial</option><option value="rounded">Arredondada</option></select></label>
 <label>Fonte<select className="ui-field" disabled={locked} value={brand.font} onChange={e=>change("font",e.target.value)}><option value="sans-serif">Sem serifa</option><option value="Georgia, serif">Serifada</option></select></label>
 <div className="workspace-editor-save"><button type="button" className="ui-primary" onClick={save} disabled={busy||uploading}>{busy?"Salvando…":uploading?"Processando imagem…":"Salvar identidade"}</button>
 <div className="workspace-media-actions"><button type="button" className="ui-secondary" disabled={locked||!dirty} onClick={cancel}>Cancelar alterações</button><button type="button" className="ui-secondary" onClick={()=>previewRef.current?.scrollIntoView({block:"start",behavior:"smooth"})}><Eye size={18}/>Ver prévia</button></div>
 {notice&&<p role="status">{notice}</p>}
 {dirty&&<p role="status">Alterações ainda não salvas. Salve a identidade antes de compartilhar o perfil.</p>}
 </div><p className="text-sm">{initial?.status==="PUBLISHED"?"Salvar atualiza o perfil público imediatamente.":"Salve a identidade e publique o espaço para disponibilizar o perfil."}</p>
 </div><div ref={previewRef} className="integrated-editor-preview"><p className="platform-eyebrow mb-3">Prévia do cliente</p><div className="integrated-editor-device"><TenantCustomerView brand={brand} services={catalog?.services||initial?.services||[]} professionals={catalog?.professionals||initial?.professionals||[]} bookingEnabled={bookingEnabled} preview/></div></div>
 </section>;
}
