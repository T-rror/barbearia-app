// Live themes preserve the visual language of the original preview, never its demo data.
import brandTools from "./brand-demo.cjs";
export const themes=[
 {id:"urban",label:"Urbano",bg:"#141414",surface:"#222222",text:"#F5F2ED",muted:"#B5B0A8",accent:"#F3A45B",font:"sans-serif",layout:"compact"},
 {id:"classic",label:"Clássico",bg:"#F7F1E7",surface:"#FFFFFF",text:"#2A2020",muted:"#675B58",accent:"#762B3E",font:"Georgia, serif",layout:"editorial"},
 {id:"studio",label:"Studio",bg:"#F4F7FB",surface:"#FFFFFF",text:"#14243A",muted:"#52627A",accent:"#2459B5",font:"sans-serif",layout:"rounded"}
];
export const COVER_LIMIT=220000,LOGO_LIMIT=80000,GALLERY_LIMIT=100000,GALLERY_MAX=6;
const pilotGallery=['/imagens/corte1.jpg','/imagens/corte2.jpg','/imagens/corte3.jpg','/imagens/corte5.jpg'];
export function safeImage(value:unknown,limit:number){
 if(value==="/imagens/hero-full.png"&&limit===COVER_LIMIT||value==="/imagens/logo.png"&&limit===LOGO_LIMIT)return value as string;
 return typeof value==="string"&&value.length<=limit&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)?value:"";
}
export function workspaceBrand(name:string,stored?:any){
 const t=themes.find(t=>t.id===stored?.id)||themes[0];
 return {...t,name,tag:typeof stored?.tag==="string"?stored.tag:"Seu momento de cuidado começa aqui.",accent:/^#[0-9a-fA-F]{6}$/.test(stored?.accent||"")?stored.accent:t.accent,font:["sans-serif","Georgia, serif"].includes(stored?.font)?stored.font:t.font,layout:["compact","editorial","rounded"].includes(stored?.layout)?stored.layout:t.layout,photo:safeImage(stored?.photo,COVER_LIMIT),logo:safeImage(stored?.logo,LOGO_LIMIT),gallery:Array.isArray(stored?.gallery)?[...new Set<string>(stored.gallery.filter((path:unknown):path is string=>typeof path==='string'&&(pilotGallery.includes(path)||!!safeImage(path,GALLERY_LIMIT))))].slice(0,GALLERY_MAX):[]};
}
export function themeStyle(b:ReturnType<typeof workspaceBrand>){
 return {"--tenant-bg":b.bg,"--tenant-surface":b.surface,"--tenant-text":b.text,"--tenant-muted":b.muted,"--tenant-accent":b.accent,"--tenant-on":brandTools.foreground(b.accent),"--tenant-ink":brandTools.safeInk(b.accent,b.surface,b.text),"--tenant-display":b.font} as React.CSSProperties;
}
export async function prepareImage(file:File,kind:"photo"|"logo"|"gallery"):Promise<string>{
 if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>8*1024*1024)throw Error("Escolha PNG, JPG ou WebP de até 8 MB.");
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>40_000_000)throw Error("Imagem muito grande.");
  const limit=kind==="photo"?COVER_LIMIT:kind==="logo"?LOGO_LIMIT:GALLERY_LIMIT;
  for(const max of (kind==="photo"?[1440,1120,800,560]:kind==="gallery"?[1000,800,640,480,320]:[512,384,256,160])){
   const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement("canvas");
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   const ctx=canvas.getContext("2d");if(!ctx)throw Error("Não foi possível processar a imagem.");
   ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const quality of [.88,.75,.6,.45]){
    const encoded=canvas.toDataURL("image/webp",quality);
    if(safeImage(encoded,limit))return encoded;
   }
  }
  throw Error("Não foi possível reduzir a imagem. Escolha um arquivo menor.");
 }finally{URL.revokeObjectURL(url);}
}
