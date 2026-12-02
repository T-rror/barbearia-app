"use client";
import { useState } from "react";
export default function FormField({ name, label, type="text", register, error, autoComplete, hint }) {
  const [visible,setVisible]=useState(false);
  const password=type==="password";
  return <div className="space-y-2">
    <label htmlFor={name} className="block text-sm font-medium text-stone-100">{label}</label>
    {hint && <p id={name+"-hint"} className="text-xs text-stone-400">{hint}</p>}
    <div className="relative">
      <input id={name} type={password && visible?"text":type} autoComplete={autoComplete}
        aria-invalid={!!error} aria-describedby={[hint?name+"-hint":null,error?name+"-error":null].filter(Boolean).join(" ")||undefined}
        {...register(name)} className={"ui-field "+(password?"pr-24":"")}/>
      {password && <button type="button" className="absolute right-2 top-1/2 min-h-11 -translate-y-1/2 px-2 text-xs font-semibold text-[#eab77a]" aria-label={(visible?"Ocultar ":"Mostrar ")+label.toLowerCase()} onClick={()=>setVisible(v=>!v)}>{visible?"Ocultar":"Mostrar"}</button>}
    </div>
    {error && <p id={name+"-error"} className="text-sm text-red-300">{error.message}</p>}
  </div>;
}
