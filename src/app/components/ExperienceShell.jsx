import Link from "next/link";
import { ArrowLeft, Scissors } from "lucide-react";
export default function ExperienceShell({ eyebrow, title, description, children }) {
  return <main className="min-h-svh bg-[#10100f] text-[#f9f5ee]">
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
      <Link href="/" className="flex min-h-12 items-center gap-2 text-sm font-semibold"><Scissors className="h-5 w-5 text-[#eab77a]" aria-hidden="true"/>Barbearia da Neguinha</Link>
      <Link href="/" className="flex min-h-12 items-center gap-2 text-sm text-stone-300"><ArrowLeft className="h-4 w-4" aria-hidden="true"/>Início</Link>
    </header>
    <div className="mx-auto grid max-w-6xl items-start gap-8 px-5 pb-12 pt-3 sm:px-8 lg:grid-cols-[.85fr_1fr] lg:pt-10">
      <aside className="relative hidden min-h-[620px] overflow-hidden rounded-3xl bg-stone-900 lg:block">
        <img src="/imagens/hero-full.png" alt="" className="absolute inset-0 h-full w-full object-cover"/>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"/>
        <div className="absolute bottom-0 p-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#eab77a]">Estilo é identidade</p><p className="mt-3 max-w-sm text-4xl font-bold leading-tight">Seu momento. Seu corte.</p></div>
      </aside>
      <section className="rounded-3xl border border-stone-800 bg-[#1b1916] p-5 sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#eab77a]">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mb-7 mt-3 text-sm leading-relaxed text-stone-300">{description}</p>
        {children}
      </section>
    </div>
  </main>;
}
