"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "../../../lib/api";

const schema = yup.object({
  email: yup.string().email("E-mail inválido").required("Informe seu e-mail"),
  password: yup.string().required("Informe sua senha"),
});

export default function LoginForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (data) => {
    try {
      const res = await api.post("/auth/signin", data);
      localStorage.setItem("token", res.data.accessToken);

      const me = await api.get("/auth/me");
      if (me.data.role === "CLIENTE") router.push("/agendamento");
      else router.push("/admin");
    } catch {
      alert("E-mail ou senha incorretos");
    }
  };

  return (
    <section className="relative flex flex-col items-center justify-start min-h-svh bg-[#10100f] text-stone-100 overflow-hidden px-6 pb-10">
      {/* Status Bar / top background */}
      <div className="w-full h-10 bg-black text-white"></div>

      {/* Logo */}
      <img
        src="/imagens/logo.png"
        alt="Logo Barbearia"
        className="w-16 md:w-20 mt-6 mb-6 object-contain"
      />

      {/* Título */}
      <h1 className="text-3xl md:text-4xl font-bold text-stone-100 text-center mb-8">
        O que vai ser hoje?
      </h1>
      <p className="text-stone-300 text-center mb-8">
        Faça login para agendar um horário
      </p>

      {/* Formulário */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col w-full max-w-md space-y-4"
      >
        {/* Email */}
        <input
          type="email"
          placeholder="Nome ou e-mail"
          aria-label="E-mail"
          {...register("email")}
          className="w-full h-14 px-4 border border-stone-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-300"
        />
        {errors.email && <p className="text-red-300 text-sm">{errors.email.message}</p>}

        {/* Senha */}
        <input
          type="password"
          placeholder="Senha"
          aria-label="Senha"
          {...register("password")}
          className="w-full h-14 px-4 border border-stone-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-300"
        />
        {errors.password && <p className="text-red-300 text-sm">{errors.password.message}</p>}

        {/* Botão login */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-14 bg-[#eab77a] text-[#17130e] rounded-2xl font-semibold hover:bg-[#f2c894] transition"
        >
          Entrar
        </button>

        {/* Link para cadastro */}
        <p className="text-center text-stone-400 text-sm mt-2">
          Não tem uma conta?{" "}
          <Link href="/signup"
            className="text-[#eab77a] font-semibold cursor-pointer hover:underline"
          >
            Cadastre-se
          </Link>
        </p>
      </form>

     
    </section>
  );
}
