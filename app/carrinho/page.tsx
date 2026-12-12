import { CarrinhoItens } from "@/components/carrinho-itens"

export default function CarrinhoPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-5 py-10">
      <h1 className="text-3xl font-bold">Seu carrinho</h1>
      <CarrinhoItens />
    </main>
  )
}
