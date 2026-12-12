import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { GUIA_AMIGURUMI as guia } from "@/lib/guias"

export const metadata: Metadata = {
  title: `${guia.titulo} · Amiart`,
  description: guia.resumo,
}

const MATERIAIS = [
  ["Linha", "Fios de algodão ou acrílicos de espessura média são os mais fáceis para começar. Cores claras ajudam a enxergar os pontos."],
  ["Agulha de crochê", "Uma agulha um pouco mais fina que a indicada para o fio (de 2 a 3 mm para fios médios) deixa os pontos firmes e o enchimento não aparece."],
  ["Enchimento", "Fibra siliconada: leve, macia e lavável. Encha bem para a peça manter a forma."],
  ["Olhos com trava", "Olhos de segurança presos com trava por dentro da peça. Para bebês, prefira olhos bordados."],
  ["Marcador de pontos", "Um clipe ou alfinete marca o início de cada volta, já que o amigurumi é feito em espiral."],
  ["Agulha de tapeçaria e tesoura", "Para costurar as partes (braços, orelhas) e esconder as pontas dos fios."],
]

const PONTOS = [
  ["Anel mágico", "O começo de quase toda peça: um anel ajustável que fecha o centro sem deixar furo."],
  ["Ponto baixo", "O ponto principal do amigurumi. Curto e firme, forma o tecido fechado das peças."],
  ["Aumento", "Dois pontos baixos no mesmo ponto: a peça cresce em círculo."],
  ["Diminuição", "Dois pontos unidos em um: a peça fecha e ganha forma de bolinha."],
]

const DICAS = [
  "Comece com formas simples, como uma bolinha ou um polvo, antes de bichinhos com muitas partes.",
  "Conte os pontos ao fim de cada volta. Um ponto a mais ou a menos muda o formato.",
  "Trabalhe em espiral, sem fechar as voltas, e use o marcador para não se perder.",
  "Mantenha a mão relaxada: pontos muito apertados cansam e dificultam a agulha entrar.",
  "Paciência! Cada peça é feita ponto a ponto, e a prática deixa tudo mais rápido.",
]

export default function GuiaAmigurumi() {
  return (
    <main className="px-5 py-10">
      <article className="mx-auto max-w-3xl rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_20px_50px_-30px_rgb(120_80_160/0.35)] backdrop-blur sm:p-12">
        <Link href="/#dicas" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>

        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Assuntos">
          {guia.tags.map(t => (
            <li key={t} className="rounded-full bg-[var(--pastel-lilas)] px-3 py-1 text-xs font-semibold text-foreground/80">{t}</li>
          ))}
        </ul>
        <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">{guia.titulo}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{guia.resumo}</p>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={guia.capa} alt="Amigurumi de polvo azul feito à mão pela Amiart" className="mt-8 mx-auto aspect-square w-full max-w-md rounded-3xl object-cover shadow-[0_20px_40px_-25px_rgb(120_80_160/0.5)]" />

        <div className="mt-10 space-y-10 leading-relaxed [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mb-3">
          <section>
            <h2>O que é amigurumi?</h2>
            <p>
              Amigurumi é a arte japonesa de criar bonecos e bichinhos em crochê ou tricô. O nome junta duas palavras:
              <em> ami</em>, que quer dizer tecido em ponto, e <em>nuigurumi</em>, que quer dizer boneco de pelúcia. As peças são
              pequenas, fofas e cheias de personalidade: de animais e frutas a personagens de desenhos.
            </p>
          </section>

          <section>
            <h2>De onde vem</h2>
            <p>
              A técnica nasceu no Japão e ganhou o mundo com a cultura do <em>kawaii</em>, o jeito fofo de ver as coisas. Hoje os
              amigurumis são presente, decoração, brinquedo e chaveiro, e cada artesã dá o seu toque às peças.
            </p>
          </section>

          <section>
            <h2>Materiais essenciais</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {MATERIAIS.map(([nome, texto]) => (
                <li key={nome} className="rounded-2xl bg-[var(--pastel-azul)]/50 p-4">
                  <b className="block">{nome}</b>
                  <span className="text-sm text-foreground/80">{texto}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2>Os primeiros pontos</h2>
            <ol className="space-y-3">
              {PONTOS.map(([nome, texto], i) => (
                <li key={nome} className="flex gap-4 rounded-2xl bg-[var(--pastel-rosa)]/45 p-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white font-bold text-primary">{i + 1}</span>
                  <span><b>{nome}.</b> {texto}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2>Dicas para iniciantes</h2>
            <ul className="list-disc space-y-2 pl-6 marker:text-primary">
              {DICAS.map(d => <li key={d}>{d}</li>)}
            </ul>
          </section>

          <section className="rounded-3xl bg-[var(--pastel-menta)]/60 p-6 text-center">
            <h2>Prefere ganhar um pronto?</h2>
            <p>Na Amiart cada peça é feita à mão, ponto a ponto. Você também pode encomendar uma do seu jeito.</p>
            <Link href="/#pecas" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">Ver as peças</Link>
          </section>
        </div>
      </article>
    </main>
  )
}
