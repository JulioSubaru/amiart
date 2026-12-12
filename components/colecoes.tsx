import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { buscarColecoes, NOME_TIPO } from "@/lib/colecoes"

const FUNDOS = ["bg-[var(--pastel-azul)]", "bg-[var(--pastel-rosa)]", "bg-[var(--pastel-menta)]", "bg-[var(--pastel-lilas)]", "bg-[var(--pastel-pessego)]"]

// Seções organizadas pela Beatriz (peças prontas, temas, chaveiros...). Some se o SQL ainda não foi rodado.
export async function Colecoes() {
  const { colecoes, erro } = await buscarColecoes()
  if (erro || colecoes.length === 0) return null

  return (
    <section id="colecoes" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold text-primary">Coleções</p>
        <h2 className="mt-1 text-3xl font-bold sm:text-4xl">Escolha por tema</h2>
      </div>

      {/* No celular desliza para o lado; no computador vira grade */}
      <ul className="mx-auto mt-8 flex max-w-7xl snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:px-6 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-8">
        {colecoes.map((c, i) => (
          <li key={c.id} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-auto">
            <Link href={`/colecao/${c.slug}`}
              className={`group flex h-full flex-col overflow-hidden rounded-[2rem] ${FUNDOS[i % FUNDOS.length]} p-3 shadow-[0_18px_40px_-28px_rgb(120_80_160/0.5)] transition-transform duration-300 hover:-translate-y-1`}>
              <div className="grid aspect-[4/3] grid-cols-3 grid-rows-2 gap-1.5 overflow-hidden rounded-[1.5rem]">
                {c.capas.length === 0 && <div className="col-span-3 row-span-2 bg-white/60" />}
                {c.capas.map((img, j) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={img} src={img} alt="" loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      c.capas.length === 1 ? "col-span-3 row-span-2" : j === 0 ? "col-span-2 row-span-2" : c.capas.length === 2 ? "row-span-2" : ""
                    }`} />
                ))}
              </div>
              <div className="flex flex-1 flex-col gap-1 px-2 pb-2 pt-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-foreground/60">{NOME_TIPO[c.tipo]} · {c.total} {c.total === 1 ? "peça" : "peças"}</span>
                <b className="text-lg leading-tight">{c.nome}</b>
                {c.descricao && <span className="line-clamp-2 text-sm text-foreground/70">{c.descricao}</span>}
                <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-primary">
                  Ver coleção <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
