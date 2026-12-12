import type { Metadata } from "next"
import { PedidoPersonalizado } from "@/components/pedido-personalizado"

export const metadata: Metadata = {
  title: "Pedido personalizado · Amiart",
  description: "Peça um amigurumi, chaveiro ou kit feito do seu jeito no ateliê Amiart.",
}

export default function Page() {
  return <PedidoPersonalizado />
}
