import { Suspense } from "react"
import { PecaDetalhe } from "@/components/peca-detalhe"

// O id vem da URL (/peca/3). Lido dentro de Suspense por causa do Cache Components.
async function Carregar({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <PecaDetalhe id={id} />
}

export default function PecaPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="mx-auto max-w-5xl px-5 py-16">Carregando…</main>}>
      <Carregar params={params} />
    </Suspense>
  )
}
