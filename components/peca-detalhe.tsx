"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, MessageCircle } from "lucide-react"
import type { Session } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"
import { linkWhatsApp, mensagemEncomenda, reais } from "@/lib/encomenda"
import { idade, type Perfil } from "@/lib/conta"
import { atualizarNotificacao, notificar } from "@/lib/notificar"
import { CampoFotos, PortaoConta, enviarFotos } from "@/components/encomenda-partes"
import type { ProdutoRow } from "@/lib/produtos"

type PerfilOk = Perfil & { username: string; nome: string; nascimento: string; cidade: string }

// Página de uma peça: foto, descrição, preço e encomenda pelo WhatsApp (precisa de conta).
export function PecaDetalhe({ id }: { id: string }) {
  const [peca, setPeca] = useState<ProdutoRow | null>(null)
  const [estado, setEstado] = useState<"carregando" | "ok" | "nao_encontrada">("carregando")
  const [quantidade, setQuantidade] = useState(1)
  const [obs, setObs] = useState("")
  const [fotos, setFotos] = useState<File[]>([])
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    const num = Number(id)
    if (!supabase || !Number.isInteger(num) || num < 1) { setEstado("nao_encontrada"); return }
    supabase
      .from("produtos")
      .select("id, nome, descricao, imagem, preco_centavos, estoque")
      .eq("id", num)
      .maybeSingle()
      .then(({ data }) => {
        if (data) { setPeca(data as ProdutoRow); setEstado("ok") }
        else setEstado("nao_encontrada")
      })
  }, [id])

  // Quem veio pelo botão "Encomendar" do card cai direto na parte de encomenda
  useEffect(() => {
    if (estado === "ok" && window.location.hash === "#encomendar") {
      document.getElementById("encomendar")?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [estado])

  if (estado === "carregando") return <main className="mx-auto max-w-5xl px-5 py-16">Carregando…</main>
  if (estado === "nao_encontrada" || !peca) {
    return (
      <main className="mx-auto max-w-5xl space-y-4 px-5 py-16">
        <p>Peça não encontrada.</p>
        <Link href="/#pecas" className="underline">Ver todas as peças</Link>
      </main>
    )
  }

  const esgotada = peca.estoque === 0
  const preco = peca.preco_centavos == null ? "Preço a combinar" : reais(peca.preco_centavos)

  async function encomendar(session: Session, perfil: PerfilOk) {
    if (!peca || enviando) return
    // Abre a aba já no clique (senão o navegador bloqueia o pop-up depois do envio das fotos)
    const aba = window.open("about:blank", "_blank")
    setEnviando(true)
    const aviso = notificar(fotos.length ? `Enviando ${fotos.length} foto(s) de referência…` : "Preparando sua encomenda…", "carregando")

    let links: string[] = []
    try {
      links = await enviarFotos(session.user.id, fotos)
    } catch {
      setEnviando(false)
      aba?.close()
      atualizarNotificacao(aviso, "Não foi possível enviar as fotos. Tente de novo ou envie sem fotos.", "erro")
      return
    }

    const texto = mensagemEncomenda({
      cliente: {
        nome: perfil.nome, idade: idade(perfil.nascimento), cidade: perfil.cidade,
        username: perfil.username, email: session.user.email, telefone: perfil.telefone,
      },
      peca: peca.nome, precoCentavos: peca.preco_centavos, quantidade, obs, fotos: links,
    })
    const url = linkWhatsApp(texto)
    setEnviando(false)
    if (!url) { aba?.close(); atualizarNotificacao(aviso, "WhatsApp do ateliê ainda não configurado.", "erro"); return }
    atualizarNotificacao(aviso, "Abrindo o WhatsApp com sua encomenda…", "sucesso")
    if (aba) { aba.opener = null; aba.location.href = url } else window.location.href = url
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/#pecas" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Voltar às peças
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={peca.imagem} alt={peca.nome} className="aspect-square w-full rounded-2xl border object-cover md:sticky md:top-24" />

        <div className="space-y-5">
          <h1 className="text-3xl font-bold">{peca.nome}</h1>
          <p className="text-2xl font-bold text-primary">{esgotada ? "Esgotado" : preco}</p>
          <p className="text-muted-foreground">{peca.descricao}</p>
          <p className="text-sm text-muted-foreground">Feito à mão em crochê. Cores e detalhes podem ser combinados na encomenda.</p>

          <section id="encomendar" className="scroll-mt-24 space-y-4 rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur">
            <h2 className="text-xl font-bold">Encomendar</h2>

            {esgotada && <p className="text-sm text-muted-foreground">Peça esgotada no momento.</p>}

            {!esgotada && (
              <PortaoConta voltar={`/peca/${peca.id}`}>
                {({ session, perfil }) => (
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Encomendando como <b className="text-foreground">{perfil.nome}</b>, {idade(perfil.nascimento)} anos, {perfil.cidade}.{" "}
                      <Link href="/perfil" className="underline">Alterar</Link>
                    </p>

                    <label className="block text-sm font-semibold">Quantidade
                      <input type="number" inputMode="numeric" min={1} max={50} value={quantidade}
                        onChange={e => setQuantidade(Math.max(1, Math.min(50, Math.round(Number(e.target.value)) || 1)))}
                        className="mt-1 block w-24 rounded-lg border bg-background px-3 py-2 text-base font-normal" />
                    </label>

                    <label className="block text-sm font-semibold">Observações (cor, tamanho, prazo…)
                      <textarea value={obs} maxLength={500} rows={3} onChange={e => setObs(e.target.value)}
                        className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-base font-normal" />
                    </label>

                    <CampoFotos fotos={fotos} onChange={setFotos} disabled={enviando} />

                    <button type="button" onClick={() => encomendar(session, perfil)} disabled={enviando}
                      className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#25d366] px-6 py-3 font-bold text-white disabled:opacity-60">
                      <MessageCircle className="h-5 w-5" /> {enviando ? "Enviando fotos…" : "Encomendar pelo WhatsApp"}
                    </button>
                  </div>
                )}
              </PortaoConta>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
