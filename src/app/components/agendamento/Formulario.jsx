"use client";

import { useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "../../../../@/components/ui/card";

export default function Formulario({
  onSubmit,
  register,
  handleSubmit,
  errors,
  verificarHorariosDisponiveis,
  horariosDisponiveis,
}) {
  const hoje = new Date().toISOString().split("T")[0];

  useEffect(() => {
    verificarHorariosDisponiveis(hoje);
  }, []);

  return (
    <section className="relative flex flex-col items-center justify-start min-h-svh bg-[#10100f] text-stone-100 overflow-hidden px-6 pb-10">
      {/* Status Bar / topo */}
      <div className="w-full h-10 bg-black"></div>

      {/* Logo */}
      <img
        src="/imagens/logo.png"
        alt="Logo Barbearia"
        className="w-16 md:w-20 mt-6 mb-6 object-contain"
      />

      {/* Título */}
      <h1 className="text-3xl md:text-4xl font-bold text-stone-100 text-center mb-8">
        Agendar Corte
      </h1>

      {/* Formulário */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col w-full max-w-md space-y-4"
      >
        {/* Data */}
        <input
          aria-label="Data"
          {...register("date", { required: "A data é obrigatória" })}
          type="date"
          min={hoje}
          defaultValue={hoje}
          onChange={(e) => { register("date").onChange(e); verificarHorariosDisponiveis(e.target.value); }}
          className="w-full h-14 px-4 border border-stone-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-100"
        />
        {errors.date && <p className="text-red-300 text-sm">{errors.date.message}</p>}

        {/* Horário */}
        <select
          aria-label="Horário"
          {...register("time", { required: "A hora é obrigatória" })}
          className="w-full h-14 px-4 border border-stone-600 rounded-md bg-black text-stone-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="">Horários disponíveis</option>
          {horariosDisponiveis.map((hora) => (
            <option key={hora} value={hora}>
              {hora}
            </option>
          ))}
        </select>
        {horariosDisponiveis.length === 0 && (
          <p className="text-red-300 text-sm">
            Nenhum horário disponível para essa data.
          </p>
        )}
        {errors.time && <p className="text-red-300 text-sm">{errors.time.message}</p>}

        {/* Serviço */}
        <select
          aria-label="Serviço"
          {...register("service", { required: "O serviço é obrigatório" })}
          className="w-full h-14 px-4 border border-stone-600 rounded-md bg-black text-stone-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="">Selecione o serviço</option>
          <option value="corte">Corte do Jaca</option>
          <option value="corte-americano">Corte Americano</option>
          <option value="corte-simples">Corte Simples</option>
          <option value="modelado">Corte Modelado</option>
          <option value="tesoura">Tesoura</option>
          <option value="barba">Barba Simples</option>
          <option value="barba-modelada">Barba Modelada</option>
          <option value="sobrancelha">Sobrancelha</option>
          <option value="pretinho">Pretinho</option>
          <option value="reflexo">Reflexo</option>
          <option value="nevou">Nevou</option>
        </select>
        {errors.service && (
          <p className="text-red-300 text-sm">{errors.service.message}</p>
        )}

        {/* Botão Agendar */}
        <button
          type="submit"
          className="w-full h-14 bg-[#eab77a] text-[#17130e] rounded-2xl font-semibold hover:bg-[#f2c894] transition"
        >
          Agendar
        </button>

        {/* Mensagem informativa */}
        <p className="text-center text-stone-400 text-sm mt-2">
          Lembre-se de chegar{" "}
          <span className="font-semibold text-[#eab77a]">10 minutos antes</span> do horário marcado.
        </p>
      </form>

     
    </section>
  );
}
