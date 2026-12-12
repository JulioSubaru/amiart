"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { CheckCircle2, Info, Loader2, XCircle, X } from "lucide-react"
import { EVENTO_NOTIFICACAO, type Notificacao } from "@/lib/notificar"

const ICONES = {
  sucesso: <CheckCircle2 className="h-5 w-5 text-green-600" />,
  erro: <XCircle className="h-5 w-5 text-red-600" />,
  info: <Info className="h-5 w-5 text-primary" />,
  carregando: <Loader2 className="h-5 w-5 animate-spin text-primary" />,
}

// Pilha de notificações no canto da tela. Fecha sozinha (menos as de "carregando").
export function Notificacoes() {
  const [lista, setLista] = useState<Notificacao[]>([])

  useEffect(() => {
    const timers = new Map<number, ReturnType<typeof setTimeout>>()
    const fechar = (id: number) => {
      setLista(l => l.filter(n => n.id !== id))
      clearTimeout(timers.get(id))
      timers.delete(id)
    }
    const receber = (e: Event) => {
      const n = (e as CustomEvent<Notificacao>).detail
      setLista(l => {
        const existe = l.some(x => x.id === n.id)
        const nova = existe ? l.map(x => (x.id === n.id ? n : x)) : [...l, n]
        return nova.slice(-4)
      })
      clearTimeout(timers.get(n.id))
      if (n.tipo !== "carregando") timers.set(n.id, setTimeout(() => fechar(n.id), n.duracao))
    }
    window.addEventListener(EVENTO_NOTIFICACAO, receber)
    return () => {
      window.removeEventListener(EVENTO_NOTIFICACAO, receber)
      timers.forEach(clearTimeout)
    }
  }, [])

  const fechar = (id: number) => setLista(l => l.filter(n => n.id !== id))

  return (
    <div aria-live="polite" role="status"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end">
      <AnimatePresence initial={false}>
        {lista.map(n => (
          <motion.div key={n.id} layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border bg-card p-3 pr-2 text-sm shadow-lg shadow-black/10">
            <span className="mt-0.5 shrink-0">{ICONES[n.tipo]}</span>
            <p className="flex-1 leading-snug">{n.texto}</p>
            <button type="button" aria-label="Fechar aviso" onClick={() => fechar(n.id)}
              className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
