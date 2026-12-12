import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"
import { GUIA_AMIGURUMI as guia } from "@/lib/guias"

const CORES_TAG = ["bg-[var(--pastel-rosa)]", "bg-[var(--pastel-azul)]", "bg-[var(--pastel-menta)]", "bg-[var(--pastel-lilas)]"]

// Card do guia na página inicial
export function Dicas() {
  return (
    <section id="dicas" className="px-5 py-16">
      <div className="mx-auto max-w-6xl">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary"><BookOpen className="h-4 w-4" /> Dicas e curiosidades</p>
        <h2 className="mt-1 text-3xl font-bold sm:text-4xl">Aprenda com a Amiart</h2>

        <Link href={guia.href}
          className="group mt-8 grid overflow-hidden rounded-[2rem] border border-white/70 bg-white/75 shadow-[0_20px_50px_-30px_rgb(120_80_160/0.35)] backdrop-blur transition-transform duration-300 hover:-translate-y-1 md:grid-cols-[2fr_3fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={guia.capa} alt="Amigurumi de polvo azul feito à mão" loading="lazy"
            className="aspect-[4/3] h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 md:aspect-auto" />
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
            <ul className="flex flex-wrap gap-2" aria-label="Assuntos">
              {guia.tags.map((t, i) => (
                <li key={t} className={`rounded-full px-3 py-1 text-xs font-semibold text-foreground/80 ${CORES_TAG[i % CORES_TAG.length]}`}>{t}</li>
              ))}
            </ul>
            <h3 className="text-2xl font-bold leading-tight sm:text-3xl">{guia.titulo}</h3>
            <p className="text-muted-foreground">{guia.resumo}</p>
            <span className="inline-flex items-center gap-2 font-semibold text-primary">
              Ler o guia <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      </div>
    </section>
  )
}
