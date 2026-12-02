import Link from "next/link";
import Image from "next/image";
import { Scissors, CalendarDays, Clock3, ArrowRight } from "lucide-react";

export default function Saldacao() {
  return (
    <main className="min-h-svh bg-[#10100f] text-[#f9f5ee]">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-6 sm:px-10">
        <Link href="/" className="flex min-w-0 items-center gap-3 font-semibold tracking-tight">
          <Scissors className="h-6 w-6 text-[#eab77a]" aria-hidden="true" />
          <span className="break-words">Barbearia da Neguinha</span>
        </Link>
        <Link href="/signin" className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-white/25 px-5 py-2 text-sm font-medium hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#eab77a]">Entrar</Link>
      </header>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-5 sm:px-10 lg:grid-cols-2 lg:items-center lg:py-16">
        <div className="space-y-7">
          <p className="text-xs font-semibold uppercase tracking-[.25em] text-[#eab77a]">Seu estilo, seu tempo</p>
          <h1 className="max-w-xl text-[clamp(2.5rem,10vw,3rem)] font-bold leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">Seu estilo revela sua <span className="text-[#eab77a]">atitude.</span></h1>
          <p className="max-w-md text-lg leading-relaxed text-stone-300">Escolha seu serviço e organize seu próximo atendimento sem complicação.</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/agendamento" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#eab77a] px-6 py-3 font-bold text-[#17130e] hover:bg-[#f2c894] focus-visible:outline-2 focus-visible:outline-white">Agendar horário <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
            <Link href="/signin" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/25 px-6 py-3 font-medium hover:bg-white/10">Já tenho conta</Link><Link href="/meus-agendamentos" className="ui-secondary text-sm">Minhas reservas</Link>
          </div>
          <div className="grid gap-4 border-t border-white/15 pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3"><CalendarDays className="mt-1 h-5 w-5 shrink-0 text-[#eab77a]" aria-hidden="true"/><div><p className="font-semibold">Agendamento online</p><p className="text-sm text-stone-400">Escolha seu horário.</p></div></div>
            <div className="flex items-start gap-3"><Clock3 className="mt-1 h-5 w-5 shrink-0 text-[#eab77a]" aria-hidden="true"/><div><p className="font-semibold">Sem complicação</p><p className="text-sm text-stone-400">Acesse pelo celular.</p></div></div>
          </div>
        </div>
        <div className="relative min-h-[340px] overflow-hidden rounded-[2rem] border border-white/10 bg-stone-900 sm:min-h-[460px]">
          <Image src="/imagens/hero-full.png" alt="Ambiente da Barbearia da Neguinha" fill sizes="(max-width: 1023px) 100vw, (max-width: 1280px) 50vw, 600px" quality={75} preload className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"/>
          <div className="absolute bottom-0 flex w-full items-center gap-4 p-6"><Image src="/imagens/logo.png" alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-full bg-black/80 object-contain p-2"/><div><p className="text-sm text-stone-300">Bem-vindo à</p><p className="text-xl font-bold">Barbearia da Neguinha</p></div></div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-10"><div className="border-t border-white/10 pt-8"><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#eab77a]">O cuidado está nos detalhes</p><h2 className="mt-3 text-3xl font-bold tracking-tight">Encontre seu estilo.</h2><div className="mt-6 grid gap-3 sm:grid-cols-3">{[["Cortes","Do clássico ao contemporâneo."],["Barba","Acabamento e cuidado."],["Detalhes","Sobrancelha e outros serviços."]].map(([title,description],i)=><div key={title} className="rounded-2xl border border-stone-700 bg-[#1b1916] p-5"><p className="text-xs font-bold text-[#eab77a]">0{i+1}</p><h3 className="mt-4 text-xl font-bold">{title}</h3><p className="mt-2 text-sm text-stone-300">{description}</p></div>)}</div><p className="mt-5 text-sm text-stone-300">Consulte os serviços e horários no agendamento.</p><Link href="/catalogo" className="ui-secondary mt-4 sm:w-fit">Ver catálogo e equipe</Link></div></section><section className="mx-auto max-w-7xl px-5 pb-8 sm:px-10"><div className="rounded-2xl border border-stone-700 p-5"><h2 className="text-xl font-bold">É barbeiro?</h2><p className="mt-2 text-sm text-stone-300">Crie seu espaço profissional e compartilhe seu perfil.</p><Link href="/comece" className="ui-secondary mt-4 sm:w-fit">Portal do barbeiro</Link></div></section><footer className="mx-auto max-w-7xl border-t border-white/10 px-5 py-6 text-sm text-stone-400 sm:px-10">Barbearia da Neguinha · Agendamento online</footer>
    </main>
  );
}
