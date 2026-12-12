import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeft, Sparkles } from "lucide-react"
import { Vitrine } from "@/components/vitrine"
import { buscarColecaoOuReserva, NOME_TIPO } from "@/lib/colecoes"

async function Carregar({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { colecao, produtos, erro } = await buscarColecaoOuReserva(slug)

  if (!colecao) {
    return (
      <div className="mx-4 my-8 max-w-3xl space-y-4 rounded-[2rem] bg-white/75 p-8 text-center sm:mx-auto">
        <p>{erro ? "Não foi possível carregar esta seção agora." : "Seção não encontrada."}</p>
        <Link href="/#pecas" className="font-semibold text-primary underline">Ver todas as peças</Link>
      </div>
    )
  }

  return (
    <>
      <Vitrine produtos={produtos} erro={false} titulo={colecao.nome} linha={NOME_TIPO[colecao.tipo]}
        descricao={colecao.descricao || undefined} sectionId="colecao" />
      <div className="mx-auto max-w-3xl px-4 pb-16">
        <Link href="/encomenda-personalizada"
          className="flex items-center gap-4 rounded-[2rem] border border-white/70 bg-white/75 p-5 shadow-sm backdrop-blur transition hover:-translate-y-0.5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[var(--pastel-rosa)]"><Sparkles className="h-5 w-5" /></span>
          <span>
            <b className="block">Não achou o que queria?</b>
            <span className="text-sm text-muted-foreground">Peça um amigurumi personalizado, do seu jeito.</span>
          </span>
        </Link>
      </div>
    </>
  )
}

export default function ColecaoPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Link href="/#colecoes" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Todas as coleções
        </Link>
      </div>
      <Suspense fallback={<p className="px-4 py-16 text-center">Carregando…</p>}>
        <Carregar params={params} />
      </Suspense>
    </main>
  )
}
