"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "../../../lib/api";

const schema = yup.object({
  name: yup.string().required("Informe seu nome"),
  phone: yup.string().required("Informe seu telefone"),
  email: yup.string().email("E-mail inválido").required("Informe seu e-mail"),
  password: yup.string().min(8, "Mínimo de 8 caracteres").required("Informe sua senha").test("bcrypt-bytes", "Senha deve ter até 72 bytes", value => !value || new TextEncoder().encode(value).length <= 72),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Senhas não coincidem")
    .required("Confirme a senha"),
});

export default function SignupForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (data) => {
    try {
      await api.post("/auth/signup", data);
      // Login automático
      const res = await api.post("/auth/signin", {
        email: data.email,
        password: data.password,
      });
      localStorage.setItem("token", res.data.accessToken);

      const me = await api.get("/auth/me");
      if (me.data.role === "CLIENTE") router.push("/agendamento");
      else router.push("/admin");
    } catch {
      alert("Erro ao criar conta");
    }
  };

  return (
    <section className="relative flex flex-col items-center justify-start min-h-svh bg-[#10100f] text-stone-100 overflow-hidden px-6 pb-10">
      {/* Status Bar / topo */}
      <div className="w-full h-10 bg-[#10100f] text-white"></div>

      {/* Logo */}
      <img
        src="/imagens/logo.png"
        alt="Logo Barbearia"
        className="w-16 md:w-20 mt-6 mb-6 object-contain"
      />

      {/* Título */}
      <h1 className="text-3xl md:text-4xl font-bold text-stone-100 text-center mb-8">
        Criar Conta
      </h1>

      {/* Formulário */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col w-full max-w-md space-y-4"
      >
        <input
          type="text"
          placeholder="Nome"
          aria-label="Nome"
          {...register("name")}
          className="w-full h-14 px-4 border border-stone-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-300"
        />
        {errors.name && <p className="text-red-300 text-sm">{errors.name.message}</p>}

        <input
          type="tel"
          placeholder="Telefone"
          aria-label="Telefone"
          {...register("phone")}
          className="w-full h-14 px-4 border border-stone-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-300"
        />
        {errors.phone && <p className="text-red-300 text-sm">{errors.phone.message}</p>}

        <input
          type="email"
          placeholder="E-mail"
          aria-label="E-mail"
          {...register("email")}
          className="w-full h-14 px-4 border border-stone-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-300"
        />
        {errors.email && <p className="text-red-300 text-sm">{errors.email.message}</p>}

        <input
          type="password"
          placeholder="Senha"
          aria-label="Senha"
          {...register("password")}
          className="w-full h-14 px-4 border border-stone-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-300"
        />
        {errors.password && <p className="text-red-300 text-sm">{errors.password.message}</p>}

        <input
          type="password"
          placeholder="Confirmar senha"
          aria-label="Confirmar senha"
          {...register("confirmPassword")}
          className="w-full h-14 px-4 border border-stone-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-300"
        />
        {errors.confirmPassword && (
          <p className="text-red-300 text-sm">{errors.confirmPassword.message}</p>
        )}

        {/* Botão Criar Conta */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-14 bg-[#eab77a] text-[#17130e] rounded-2xl font-semibold hover:bg-[#f2c894] transition"
        >
          Criar Conta
        </button>

        {/* Link para login */}
        <p className="text-center text-stone-400 text-sm mt-2">
          Já tem uma conta?{" "}
          <Link href="/signin"
            className="text-[#eab77a] font-semibold cursor-pointer hover:underline"
          >
            Faça login
          </Link>
        </p>
      </form>

     
    </section>
  );
}
