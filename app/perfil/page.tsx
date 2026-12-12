"use client"

import Link from "next/link"
import { FormPerfil } from "@/components/form-perfil"
import { useConta } from "@/lib/conta"

export default function PerfilPage() {
  const conta = useConta()
  return (
    <main className="mx-4 my-8 max-w-md rounded-3xl border border-white/70 bg-white/85 p-6 shadow-[0_20px_50px_-30px_rgb(120_80_160/0.35)] backdrop-blur sm:mx-auto">
      {conta.estado === "carregando" && <p role="status">Carregando…</p>}
      {conta.estado === "deslogado" && (
        <div className="space-y-3">
          <h1 className="text-2xl font-bold">Meus dados</h1>
          <p>Entre na sua conta para ver seus dados.</p>
          <Link href="/entrar?voltar=/perfil" className="inline-block rounded-full bg-primary px-5 py-2 font-bold text-primary-foreground">Entrar</Link>
        </div>
      )}
      {conta.estado === "logado" && !conta.perfil?.username && (
        <div className="space-y-3">
          <h1 className="text-2xl font-bold">Meus dados</h1>
          <p>Falta escolher seu usuário.</p>
          <Link href="/cadastro?voltar=/perfil" className="inline-block rounded-full bg-primary px-5 py-2 font-bold text-primary-foreground">Continuar cadastro</Link>
        </div>
      )}
      {conta.estado === "logado" && conta.perfil?.username && (
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">Meus dados</h1>
          <p className="text-sm text-muted-foreground">@{conta.perfil.username} · {conta.session.user.email}</p>
          <FormPerfil inicial={conta.perfil} />
        </div>
      )}
    </main>
  )
}
