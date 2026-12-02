// White-label demo only. Never read remote URLs or arbitrary CSS from storage.
const HEX=/^#[0-9a-fA-F]{6}$/;
const photos=["/imagens/corte1.jpg","/imagens/corte2.jpg","/imagens/corte3.jpg"];
const fonts=["sans-serif","Georgia, serif"];
const layouts=["compact","editorial","rounded"];
function luminance(h){
 if(typeof h!=="string"||!HEX.test(h))return null;
 const v=h.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return v[0]*.2126+v[1]*.7152+v[2]*.0722;
}
function contrast(a,b){const l=luminance(a),r=luminance(b);return l===null||r===null?0:(Math.max(l,r)+.05)/(Math.min(l,r)+.05);}
function foreground(accent){return contrast(accent,"#000000")>=contrast(accent,"#FFFFFF")?"#000000":"#FFFFFF";}
function readDraft(raw,base){
 try{
  const v=JSON.parse(raw);
  if(!v||v.id!==base.id||typeof v.name!=="string"||!v.name.trim()||v.name.length>50||typeof v.tag!=="string"||v.tag.length>90||!HEX.test(v.accent)||!photos.includes(v.photo)||!fonts.includes(v.font)||!layouts.includes(v.layout))return null;
  return {...base,name:v.name.trim(),tag:v.tag,accent:v.accent,on:foreground(v.accent),photo:v.photo,font:v.font,layout:v.layout};
 }catch{return null;}
}
// Brand colors are decorative unless their contrast is adequate for the role.
function safeInk(accent,surface,text){return contrast(accent,surface)>=4.5?accent:text;}
function safeButton(accent,on){return contrast(accent,on)>=4.5?on:foreground(accent);}
module.exports={contrast,foreground,readDraft,safeInk,safeButton};
