"use client"

import { motion, useReducedMotion } from "framer-motion"
import { Heart } from "lucide-react"
import { INSTAGRAM_BEATRIZ } from "@/lib/equipe"

const HISTORIA = [
  { quando: "Antes de tudo", texto: "Clésia sempre teve o artesanato por perto: crochê, tricô, bordados e barrados. Com agulha e linha na mão, algo novo sempre surgia." },
  { quando: "2018", texto: "Grávida do quarto filho, ela fez o primeiro amigurumi para o pequeno Nicollas: um brinquedo macio, que não machucasse." },
  { quando: "Nasce a Amiart", texto: "Encantada com o resultado, criou a Amiart para mostrar e vender peças personalizadas. Na pandemia, virou uma renda extra para a família." },
  { quando: "Uma pausa", texto: "A página passou por mudanças e ficou parada por um tempo." },
  { quando: "Hoje", texto: "Beatriz herdou o gosto pelo artesanato e assumiu a produção, as encomendas e a página. A Amiart voltou a crescer, ponto a ponto." },
]

// Agradecimento à Clésia, que começou a Amiart, e à Beatriz, que continua a história.
export function Homenagem() {
  const reduzir = useReducedMotion()
  const surgir = (atraso = 0) =>
    reduzir
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-80px" },
          transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const, delay: atraso },
        }

  return (
    <section id="homenagem" aria-labelledby="homenagem-titulo" className="relative overflow-hidden rounded-t-[2.5rem] bg-[oklch(0.975_0.02_60)] px-5 py-20 shadow-[0_-20px_50px_-30px_rgb(120_80_120/0.25)] sm:rounded-t-[4rem] sm:py-28">
      {/* Fio de lã decorativo atravessando a seção */}
      <svg aria-hidden="true" viewBox="0 0 1200 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-10 h-40 w-full text-[oklch(0.8_0.07_355)]">
        <path d="M-20 120 C 180 20, 320 200, 520 110 S 860 10, 1000 120 S 1180 160, 1220 80" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 10" />
      </svg>

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        {/* Foto em forma de polaroid, com fita e legenda */}
        <motion.figure {...surgir()} className="relative mx-auto w-full max-w-md">
          <div aria-hidden="true" className="absolute -inset-4 -rotate-6 rounded-[28px] bg-[var(--pastel-rosa)]" />
          <div className="relative rotate-2 rounded-[6px] bg-white p-3 pb-16 shadow-[0_30px_60px_-30px_rgb(40_30_20/0.45)] transition-transform duration-500 hover:rotate-0 sm:p-4 sm:pb-20">
            <span aria-hidden="true" className="absolute -top-4 left-1/2 h-8 w-28 -translate-x-1/2 -rotate-3 rounded-sm bg-amber-200/80 shadow-sm" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/equipe/beatriz-e-clesia.webp" alt="Clésia e a filha Beatriz, sorrindo juntas" width={1400} height={1050}
              loading="lazy" className="aspect-[4/3] w-full rounded-[3px] object-cover" />
            <figcaption className="absolute inset-x-0 bottom-4 text-center sm:bottom-6">
              <span className="block text-2xl font-semibold italic text-foreground/80 [font-family:'Segoe_Script','Bradley_Hand','Brush_Script_MT',cursive]">
                Clésia &amp; Beatriz
              </span>
              <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">mãe e filha · Amiart</span>
            </figcaption>
          </div>
          <Heart aria-hidden="true" className="absolute -bottom-5 -right-3 h-12 w-12 rotate-12 fill-rose-400 text-rose-400 drop-shadow" />
        </motion.figure>

        {/* História */}
        <div>
          <motion.p {...surgir(0.05)} className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Agradecimento</motion.p>
          <motion.h2 {...surgir(0.1)} id="homenagem-titulo" className="mt-2 text-4xl font-bold leading-tight sm:text-5xl">
            Feito por mãe e filha
          </motion.h2>
          <motion.p {...surgir(0.15)} className="mt-4 text-lg text-muted-foreground">
            A Amiart nasceu das mãos da Clésia e hoje segue nas mãos da Beatriz. Esta é a nossa forma de agradecer a quem começou tudo.
          </motion.p>

          <ol className="mt-10 space-y-6 border-l-2 border-dashed border-primary/30 pl-7">
            {HISTORIA.map((passo, i) => (
              <motion.li key={passo.quando} {...surgir(0.1 + i * 0.07)} className="relative">
                <span aria-hidden="true" className="absolute -left-[37px] top-1 h-4 w-4 rounded-full border-4 border-[oklch(0.975_0.02_60)] bg-primary" />
                <h3 className="font-bold">{passo.quando}</h3>
                <p className="mt-1 text-muted-foreground">{passo.texto}</p>
              </motion.li>
            ))}
          </ol>

          <motion.blockquote {...surgir(0.2)} className="mt-10 rounded-2xl border bg-white/70 p-6 shadow-sm">
            <p className="text-lg leading-relaxed">
              Obrigado, Clésia, por cada ponto ensinado. Cada peça da Amiart carrega um pouco da sua história.
            </p>
            <a href={INSTAGRAM_BEATRIZ} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline">
              Acompanhe a Beatriz no Instagram: @ha_bibiis
            </a>
          </motion.blockquote>
        </div>
      </div>
    </section>
  )
}
