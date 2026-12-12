"use client"

import { Suspense, useState, type FormEvent } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, MessageCircle, Sparkles } from "lucide-react"
import type { Session } from "@supabase/supabase-js"
import { idade, type Perfil } from "@/lib/conta"
import { linkWhatsApp, mensagemPersonalizada, TIPOS_PEDIDO } from "@/lib/encomenda"
import { atualizarNotificacao, notificar } from "@/lib/notificar"
import { CampoFotos, PortaoConta, enviarFotos } from "@/components/encomenda-partes"

type PerfilOk = Perfil & { username: string; nome: string; nascimento: string; cidade: string }

const campo = "mt-1 w-full rounded-xl border bg-background px-3 py-2.5 text-base font-normal"

const EXEMPLOS = ["/img/produtos/1.jpg", "/img/produtos/8.jpg", "/img/produtos/12.jpg"]

function Formulario({ session, perfil }: { session: Session; perfil: PerfilOk }) {
  const inicial = useSearchParams().get("tipo")
  const [tipo, setTipo] = useState<string>(TIPOS_PEDIDO.find(t => t === inicial) ?? TIPOS_PEDIDO[0])
  const [ideia, setIdeia] = useState("")
  const [tamanho, setTamanho] = useState("")
  const [cores, setCores] = useState("")
  const [quantidade, setQuantidade] = useState(1)
  const [prazo, setPrazo] = useState("")
  const [fotos, setFotos] = useState<File[]>([])
  const [enviando, setEnviando] = useState(false)
  const hoje = new Date().toISOString().slice(0, 10)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (enviando) return
    if (ideia.trim().length < 5) { notificar("Conte um pouco da sua ideia (pelo menos 5 letras).", "erro"); return }
    const aba = window.open("about:blank", "_blank")
    setEnviando(true)
    const aviso = notificar(fotos.length ? `Enviando ${fotos.length} foto(s) de referência…` : "Preparando seu pedido…", "carregando")
    let links: string[] = []
    try {
      links = await enviarFotos(session.user.id, fotos)
    } catch {
      setEnviando(false)
      aba?.close()
      atualizarNotificacao(aviso, "Não foi possível enviar as fotos. Tente de novo ou envie sem fotos.", "erro")
      return
    }
    const url = linkWhatsApp(mensagemPersonalizada({
      cliente: {
        nome: perfil.nome, idade: idade(perfil.nascimento), cidade: perfil.cidade,
        username: perfil.username, email: session.user.email, telefone: perfil.telefone,
      },
      tipo, ideia, tamanho, cores, quantidade, prazo, fotos: links,
    }))
    setEnviando(false)
    if (!url) { aba?.close(); atualizarNotificacao(aviso, "WhatsApp do ateliê ainda não configurado.", "erro"); return }
    atualizarNotificacao(aviso, "Abrindo o WhatsApp com seu pedido…", "sucesso")
    if (aba) { aba.opener = null; aba.location.href = url } else window.location.href = url
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Pedindo como <b className="text-foreground">{perfil.nome}</b>, {idade(perfil.nascimento)} anos, {perfil.cidade}.{" "}
        <Link href="/perfil" className="underline">Alterar</Link>
      </p>

      <fieldset>
        <legend className="text-sm font-semibold">O que você quer?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TIPOS_PEDIDO.map(t => (
            <label key={t} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition ${tipo === t ? "border-primary bg-primary text-primary-foreground" : "bg-white/70 hover:bg-white"}`}>
              <input type="radio" name="tipo" value={t} checked={tipo === t} onChange={() => setTipo(t)} className="sr-only" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm font-semibold">Conte sua ideia
        <textarea required value={ideia} maxLength={800} rows={4} onChange={e => setIdeia(e.target.value)}
          placeholder="Ex.: um gatinho cinza de olhos verdes, igual ao meu gato, para dar de presente."
          className={campo} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Tamanho <span className="font-normal text-muted-foreground">(opcional)</span>
          <input value={tamanho} maxLength={60} onChange={e => setTamanho(e.target.value)} placeholder="Ex.: uns 15 cm" className={campo} />
        </label>
        <label className="block text-sm font-semibold">Cores <span className="font-normal text-muted-foreground">(opcional)</span>
          <input value={cores} maxLength={80} onChange={e => setCores(e.target.value)} placeholder="Ex.: rosa e branco" className={campo} />
        </label>
        <label className="block text-sm font-semibold">Quantidade
          <input type="number" inputMode="numeric" min={1} max={50} value={quantidade}
            onChange={e => setQuantidade(Math.max(1, Math.min(50, Math.round(Number(e.target.value)) || 1)))} className={campo} />
        </label>
        <label className="block text-sm font-semibold">Para quando? <span className="font-normal text-muted-foreground">(opcional)</span>
          <input type="date" min={hoje} value={prazo} onChange={e => setPrazo(e.target.value)} className={campo} />
        </label>
      </div>

      <CampoFotos fotos={fotos} onChange={setFotos} disabled={enviando} />

      <button type="submit" disabled={enviando}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25d366] px-6 py-3.5 font-bold text-white disabled:opacity-60">
        <MessageCircle className="h-5 w-5" /> {enviando ? "Enviando fotos…" : "Enviar pedido pelo WhatsApp"}
      </button>
      <p className="text-center text-xs text-muted-foreground">O preço e o prazo são combinados com a Beatriz pelo WhatsApp.</p>
    </form>
  )
}

// Pedido de peça sob medida (amigurumi, chaveiro, kit...)
export function PedidoPersonalizado() {
  return (
    <main className="px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <Link href="/#servicos" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-start">
          <div className="space-y-5 lg:sticky lg:top-24">
            <p className="inline-flex items-center gap-2 rounded-full bg-[var(--pastel-rosa)] px-3 py-1 text-sm font-semibold"><Sparkles className="h-4 w-4" /> Feito do seu jeito</p>
            <h1 className="text-3xl font-bold leading-tight sm:text-5xl">Pedido personalizado</h1>
            <p className="text-lg text-muted-foreground">
              Conte sua ideia, mande fotos de referência e a Beatriz responde pelo WhatsApp com o valor e o prazo.
            </p>
            <div className="grid grid-cols-3 gap-2">
              {EXEMPLOS.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" loading="lazy"
                  className={`aspect-square w-full rounded-2xl object-cover shadow-sm ${i === 1 ? "translate-y-3" : ""}`} />
              ))}
            </div>
          </div>

          <section className="rounded-[2rem] border border-white/70 bg-white/80 p-5 shadow-[0_20px_50px_-30px_rgb(120_80_160/0.35)] backdrop-blur sm:p-8">
            <h2 className="mb-4 text-xl font-bold">Seu pedido</h2>
            <PortaoConta voltar="/encomenda-personalizada">
              {ctx => (
                <Suspense fallback={null}>
                  <Formulario {...ctx} />
                </Suspense>
              )}
            </PortaoConta>
          </section>
        </div>
      </div>
    </main>
  )
}
