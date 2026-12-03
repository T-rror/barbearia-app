"use client";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Clock3, Scissors } from "lucide-react";
import ExperienceShell from "../ExperienceShell";
import { isLocalMode } from "../../../lib/local-mode";
const services=[["corte","Corte do Jaca"],["corte-americano","Corte Americano"],["corte-simples","Corte Simples"],["modelado","Corte Modelado"],["tesoura","Tesoura"],["barba","Barba Simples"],["barba-modelada","Barba Modelada"],["sobrancelha","Sobrancelha"],["pretinho","Pretinho"],["reflexo","Reflexo"],["nevou","Nevou"]];
const displayDate=v=>v?.split("-").reverse().join("/");
export default function Formulario({services:catalog=[],professionals=[],onSubmit,setValue,register,handleSubmit,errors,verificarHorariosDisponiveis,horariosDisponiveis,isSubmitting,state,notice,receipt,selection,today}){
 const options=catalog.length?catalog.map(s=>[s.name,s.name,s.durationMinutes,s.priceCents]):services.map(s=>[s[0],s[1],null,null]);
 const selected=options.find(s=>s[0]===(receipt?.service||selection.service));
 const name=selected?.[1];
 if(receipt)return <ExperienceShell eyebrow={isLocalMode?"Simulação concluída":"Reserva enviada"} title={isLocalMode?"Reserva simulada criada.":"Agendamento realizado!"} description={isLocalMode?"Esta reserva existe apenas neste navegador. Nenhuma barbearia recebeu a confirmação.":"Seu horário foi registrado. Chegue 10 minutos antes."}>
   <div role="status" className="space-y-4 rounded-2xl border border-stone-700 bg-[#10100f] p-5">
     <CheckCircle2 className="h-10 w-10 text-[#eab77a]" aria-hidden="true"/>
     <p className="text-xl font-bold">{name}</p><p className="text-stone-300">{displayDate(receipt.date)} · {receipt.time}</p>
   </div><Link href="/meus-agendamentos" className="ui-primary mt-6">Meus agendamentos</Link><Link href="/" className="ui-secondary mt-3">Voltar ao início</Link>
 </ExperienceShell>;
 return <ExperienceShell eyebrow="Sua reserva" title="Agendar corte" description="Escolha o serviço, a data e um horário disponível. Revise antes de confirmar.">
   <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6"><div className="booking-steps"><span data-active={!selection.service}>01 Serviço</span><span data-active={!!selection.service&&!selection.time}>02 Horário</span><span data-active={!!selection.time}>03 Revisão</span></div>
     <div className="space-y-2"><label htmlFor="service" className="flex items-center gap-2 text-sm font-semibold"><Scissors className="h-4 w-4 text-[#eab77a]" aria-hidden="true"/>Serviço</label>
       <select id="service" className="ui-field" {...register("service",{required:"O serviço é obrigatório"})} aria-invalid={!!errors.service}><option value="">Selecione o serviço</option>{options.map(([id,label,duration,price])=><option key={id} value={id}>{label}{duration?` · ${duration} min`:""}{price!=null?` · ${(price/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}`:""}</option>)}</select><div className="booking-services" aria-label="Opções rápidas">{options.slice(0,6).map(([id,label])=><button type="button" key={id} aria-pressed={selection.service===id} onClick={()=>setValue("service",id,{shouldValidate:true})}><Scissors size={18} aria-hidden="true"/>{label}</button>)}</div>{errors.service&&<p className="text-sm text-red-300">{errors.service.message}</p>}
     </div>
     {isLocalMode&&professionals.length>0&&<div className="space-y-2"><label htmlFor="professional" className="text-sm font-semibold">Profissional</label><select id="professional" className="ui-field" {...register("professional",{onChange:e=>verificarHorariosDisponiveis(selection.date,undefined,e.target.value)})}><option value="">Qualquer profissional</option>{professionals.map(person=><option key={person.id} value={person.name}>{person.name}</option>)}</select></div>}
     <div className="space-y-2"><label htmlFor="date" className="flex items-center gap-2 text-sm font-semibold"><CalendarDays className="h-4 w-4 text-[#eab77a]" aria-hidden="true"/>Data</label>
       <input id="date" type="date" min={today} className="ui-field" {...register("date",{required:"A data é obrigatória",validate:v=>v>=today||"Escolha uma data a partir de hoje"})} onChange={e=>{register("date").onChange(e);verificarHorariosDisponiveis(e.target.value);}} aria-invalid={!!errors.date}/>{errors.date&&<p className="text-sm text-red-300">{errors.date.message}</p>}
     </div>
     <div className="space-y-2"><label htmlFor="time" className="flex items-center gap-2 text-sm font-semibold"><Clock3 className="h-4 w-4 text-[#eab77a]" aria-hidden="true"/>Horário</label>
       <select id="time" className="ui-field" {...register("time",{required:"A hora é obrigatória"})} disabled={state!=="ready"||!horariosDisponiveis.length} aria-invalid={!!errors.time}><option value="">Horários disponíveis</option>{horariosDisponiveis.map(h=><option key={h} value={h}>{h}</option>)}</select>
       {state==="ready"&&horariosDisponiveis.length>0&&<div className="booking-slots" aria-label="Seleção rápida de reserva">{horariosDisponiveis.map(h=><button key={h} type="button" aria-pressed={selection.time===h} onClick={()=>setValue("time",h,{shouldValidate:true})}>{h}</button>)}</div>}
       {state==="loading"&&<p role="status" className="text-sm text-stone-300">Consultando horários…</p>}
       {state==="error"&&<div role="alert" className="space-y-2 text-sm text-red-300"><p>Não foi possível consultar os horários.</p><button type="button" className="ui-secondary text-sm" onClick={()=>verificarHorariosDisponiveis(selection.date)}>Tentar novamente</button></div>}
       {state==="ready"&&!horariosDisponiveis.length&&<p role="status" className="text-sm text-stone-300">Nenhum horário disponível. Escolha outra data.</p>}
       {errors.time&&<p className="text-sm text-red-300">{errors.time.message}</p>}
     </div>
     <div className="rounded-2xl border border-stone-700 bg-[#10100f] p-4"><p className="text-xs font-bold uppercase tracking-widest text-[#eab77a]">Resumo da reserva</p><p className="mt-2 font-semibold">{name||"Escolha um serviço"}</p>{selected?.[2]&&<p className="text-sm text-stone-300">{selected[2]} minutos</p>}{selected?.[3]!=null&&<p className="text-sm font-semibold">{(selected[3]/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p>}<p className="mt-1 text-sm text-stone-300">{displayDate(selection.date)||"Data a definir"} · {selection.time||"Horário a definir"}</p></div>
     {notice&&<p role="alert" className="rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-200">{notice}</p>}
     <button type="submit" className="ui-primary w-full" disabled={isSubmitting||state!=="ready"||!horariosDisponiveis.length}>{isSubmitting?"Salvando…":isLocalMode?"Simular reserva":"Agendar"}</button>
     <p className="text-center text-xs text-stone-400">{isLocalMode?"Dados de teste · sem envio para a barbearia.":"Agenda de cadeira única. A escolha de profissional ainda não está disponível."}</p>
   </form>
 </ExperienceShell>;
}
