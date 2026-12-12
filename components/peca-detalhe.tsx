"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ImageIcon, Lock, MessageCircle } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { linkWhatsApp, mensagemEncomenda, reais } from "@/lib/encomenda"
import { idade, perfilCompleto, useConta } from "@/lib/conta"
import { atualizarNotificacao, notificar } from "@/lib/notificar"
import { FormPerfil } from "@/components/form-perfil"
import {
  FileInput, FileInputDropzone, FileInputDropzoneIcon, FileInputItem, FileInputItemRemove,
  FileInputList, FileInputTrigger, formatFileSize,
} from "@/components/ui/keyframery-file-input"
import type { ProdutoRow } from "@/lib/produtos"

const MAX_FOTOS = 5
const MAX_TAMANHO = 5 * 1024 * 1024
const VALIDADE_LINK = 60 * 60 * 24 * 30 // 30 dias

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif" }

// Página de uma peça: foto, descrição, preço e encomenda pelo WhatsApp (precisa de conta).
export function PecaDetalhe({ id }: { id: string }) {
  const conta = useConta()
  const [peca, setPeca] = useState<ProdutoRow | null>(null)
  const [estado, setEstado] = useState<"carregando" | "ok" | "nao_encontrada">("carregando")
  const [quantidade, setQuantidade] = useState(1)
  const [obs, setObs] = useState("")
  const [fotos, setFotos] = useState<File[]>([])
  const [avisoFotos, setAvisoFotos] = useState("")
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
  const voltar = encodeURIComponent(`/peca/${peca.id}`)

  async function encomendar() {
    if (!supabase || conta.estado !== "logado" || !perfilCompleto(conta.perfil) || !peca || enviando) return
    const perfil = conta.perfil
    const uid = conta.session.user.id

    // Abre a aba já no clique (senão o navegador bloqueia o pop-up depois do envio das fotos)
    const aba = window.open("about:blank", "_blank")
    setEnviando(true)
    const aviso = notificar(fotos.length ? `Enviando ${fotos.length} foto(s) de referência…` : "Preparando sua encomenda…", "carregando")

    const links: string[] = []
    try {
      for (const foto of fotos) {
        const caminho = `${uid}/${crypto.randomUUID()}.${EXT[foto.type] ?? "jpg"}`
        const { error } = await supabase.storage.from("referencias").upload(caminho, foto, { contentType: foto.type, upsert: false })
        if (error) throw error
        const { data, error: e2 } = await supabase.storage.from("referencias").createSignedUrl(caminho, VALIDADE_LINK)
        if (e2 || !data) throw e2
        links.push(data.signedUrl)
      }
    } catch {
      setEnviando(false)
      aba?.close()
      atualizarNotificacao(aviso, "Não foi possível enviar as fotos. Tente de novo ou envie sem fotos.", "erro")
      return
    }

    const texto = mensagemEncomenda({
      cliente: {
        nome: perfil.nome, idade: idade(perfil.nascimento), cidade: perfil.cidade,
        username: perfil.username, email: conta.session.user.email, telefone: perfil.telefone,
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

          <section id="encomendar" className="scroll-mt-24 space-y-4 rounded-2xl border bg-card p-5">
            <h2 className="text-xl font-bold">Encomendar</h2>

            {esgotada && <p className="text-sm text-muted-foreground">Peça esgotada no momento.</p>}

            {!esgotada && conta.estado === "carregando" && <p role="status" className="text-sm">Verificando sua conta…</p>}

            {!esgotada && conta.estado === "deslogado" && (
              <div className="space-y-3">
                <p className="flex items-start gap-2 text-sm">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  Para encomendar, crie sua conta. Assim a mensagem já chega ao ateliê com seu nome, idade e cidade.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/cadastro?voltar=${voltar}`} className="rounded-full bg-primary px-5 py-2.5 font-bold text-primary-foreground">Criar conta</Link>
                  <Link href={`/entrar?voltar=${voltar}`} className="rounded-full border-2 border-primary px-5 py-2 font-bold">Já tenho conta</Link>
                </div>
              </div>
            )}

            {!esgotada && conta.estado === "logado" && !conta.perfil?.username && (
              <div className="space-y-3">
                <p className="text-sm">Falta terminar seu cadastro (escolher o usuário).</p>
                <Link href={`/cadastro?voltar=${voltar}`} className="inline-block rounded-full bg-primary px-5 py-2.5 font-bold text-primary-foreground">Continuar cadastro</Link>
              </div>
            )}

            {!esgotada && conta.estado === "logado" && conta.perfil?.username && !perfilCompleto(conta.perfil) && (
              <div className="space-y-3">
                <p className="text-sm">Complete seus dados uma vez para encomendar:</p>
                <FormPerfil inicial={conta.perfil} textoBotao="Salvar e continuar" />
              </div>
            )}

            {!esgotada && conta.estado === "logado" && perfilCompleto(conta.perfil) && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Encomendando como <b className="text-foreground">{conta.perfil.nome}</b>, {idade(conta.perfil.nascimento)} anos, {conta.perfil.cidade}.{" "}
                  <Link href="/perfil" className="underline">Alterar</Link>
                </p>

                <label className="block text-sm font-semibold">Quantidade
                  <input type="number" min={1} max={50} value={quantidade}
                    onChange={e => setQuantidade(Math.max(1, Math.min(50, Math.round(Number(e.target.value)) || 1)))}
                    className="mt-1 block w-24 rounded-lg border bg-background px-3 py-2 font-normal" />
                </label>

                <label className="block text-sm font-semibold">Observações (cor, tamanho, prazo…)
                  <textarea value={obs} maxLength={500} rows={3} onChange={e => setObs(e.target.value)}
                    className="mt-1 w-full rounded-lg border bg-background px-3 py-2 font-normal" />
                </label>

                <div>
                  <p className="mb-2 text-sm font-semibold">Fotos de referência <span className="font-normal text-muted-foreground">(opcional)</span></p>
                  <FileInput
                    name="referencias"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    maxFiles={MAX_FOTOS}
                    maxSize={MAX_TAMANHO}
                    disabled={enviando}
                    onValueChange={value => {
                      const novas = value.length - fotos.length
                      setFotos(value)
                      setAvisoFotos("")
                      if (novas > 0) notificar(novas === 1 ? "Foto adicionada." : `${novas} fotos adicionadas.`)
                      else if (novas < 0) notificar("Foto removida.", "info")
                    }}
                    onReject={rejected => {
                      const motivos = rejected.flatMap(r => r.reasons as string[])
                      const msg = motivos.includes("too-many-files")
                        ? `No máximo ${MAX_FOTOS} fotos. Remova uma para adicionar outra.`
                        : "Use fotos JPG, PNG, WEBP ou HEIC de até 5 MB."
                      setAvisoFotos(msg)
                      notificar(msg, "erro")
                    }}
                  >
                    <FileInputDropzone>
                      {zone => (
                        <>
                          <FileInputDropzoneIcon />
                          <p className="font-medium text-foreground">
                            {zone.dragReject ? "Só fotos" : zone.dragAccept ? "Solte para adicionar" : "Arraste fotos aqui"}
                          </p>
                          <p role="status" className="mb-3 text-[12px] text-muted-foreground">
                            {avisoFotos || `JPG, PNG, WEBP ou HEIC · até ${MAX_FOTOS} fotos de 5 MB`}
                          </p>
                          <FileInputTrigger>Escolher fotos</FileInputTrigger>
                        </>
                      )}
                    </FileInputDropzone>
                    <FileInputList aria-label="Fotos de referência">
                      <FileInputItem>
                        {({ file }) => (
                          <>
                            <span className="grid size-8 shrink-0 place-items-center rounded-[7px] bg-muted text-muted-foreground">
                              <ImageIcon className="size-4" />
                            </span>
                            <span className="flex min-w-0 flex-col gap-0.5">
                              <span className="truncate font-medium">{file.name}</span>
                              <span className="text-[11px] leading-3 text-muted-foreground tabular-nums">{formatFileSize(file.size)}</span>
                            </span>
                            <FileInputItemRemove aria-label={`Remover ${file.name}`} />
                          </>
                        )}
                      </FileInputItem>
                    </FileInputList>
                  </FileInput>
                  <p className="mt-2 text-xs text-muted-foreground">As fotos vão como link na mensagem e ficam disponíveis para o ateliê por 30 dias.</p>
                </div>

                <button type="button" onClick={encomendar} disabled={enviando}
                  className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#25d366] px-6 py-3 font-bold text-white disabled:opacity-60">
                  <MessageCircle className="h-5 w-5" /> {enviando ? "Enviando fotos…" : "Encomendar pelo WhatsApp"}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
