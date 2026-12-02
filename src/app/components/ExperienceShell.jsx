import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Scissors, CalendarDays } from "lucide-react";
export default function ExperienceShell({eyebrow,title,description,children,variant="client",brandName="Barbearia da Neguinha",homeHref="/"}) {
 const professional=variant==="professional";
 return <main className="min-h-svh bg-[#10100f] text-[#f9f5ee]">
  <header className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
   <Link href={homeHref} className="flex min-h-12 min-w-0 items-center gap-3 text-sm font-semibold"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#eab77a]/30 bg-[#eab77a]/10"><Scissors className="h-5 w-5 text-[#eab77a]" aria-hidden="true"/></span><span className="break-words">{professional?"Portal profissional":brandName}</span></Link>
   <Link href={homeHref} className="flex min-h-12 shrink-0 items-center gap-2 text-sm text-stone-300"><ArrowLeft className="h-4 w-4" aria-hidden="true"/>Início</Link>
  </header>
  <div className="mx-auto grid max-w-7xl items-start gap-5 px-5 pb-12 pt-4 sm:px-8 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1fr)] lg:gap-10 lg:pt-8">
   <aside className="relative hidden min-h-[650px] overflow-hidden rounded-[2rem] border border-white/10 bg-stone-900 lg:block">
    <Image src="/imagens/hero-full.png" alt="" fill sizes="(min-width: 1280px) 550px, (min-width: 1024px) 45vw, 1px" className="object-cover"/>
    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/10"/>
    <div className="absolute bottom-0 left-0 right-0 space-y-5 p-9"><p className="text-xs font-bold uppercase tracking-[.23em] text-[#eab77a]">{professional?"Seu negócio, sua marca":"O cuidado está nos detalhes"}</p><p className="max-w-sm text-5xl font-bold leading-[1.04] tracking-tight">{professional?"Construa sua presença digital.":"Seu momento. Seu corte."}</p><p className="max-w-sm text-sm leading-relaxed text-stone-200">{professional?"Organize seu espaço e compartilhe sua identidade com os clientes.":"Uma experiência simples, do primeiro toque ao próximo atendimento."}</p><div className="flex items-center gap-2 border-t border-white/20 pt-4 text-xs text-stone-200"><CalendarDays className="h-4 w-4" aria-hidden="true"/>{professional?"Organização profissional":"Seu tempo importa"}</div></div>
   </aside>
   <section className="min-w-0 rounded-[1.75rem] border border-stone-700/80 bg-[#1b1916] p-5 sm:p-10">
    <div className="mb-7 border-b border-white/10 pb-6"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#eab77a]">{eyebrow}</p><h1 className="mt-3 break-words text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{title}</h1><p className="mt-3 max-w-lg text-sm leading-relaxed text-stone-300">{description}</p></div>
    {children}
   </section>
  </div>
 </main>;
}