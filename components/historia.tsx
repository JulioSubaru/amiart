import { FeatureSteps } from "@/components/ui/feature-section"

const historia = [
  {
    step: "Como surgiu a Amiart, 1 de 6",
    title: "Tudo começou com a mãe",
    content: "Clésia sempre soube lidar com artesanato: crochê, tricô, bordados e barrados. Com agulha e linha por perto, algo novo sempre surgia.",
    image: "/img/historia/amiart_01.webp",
  },
  {
    step: "Como surgiu a Amiart, 2 de 6",
    title: "Um brinquedo seguro",
    content: "Em 2018, grávida do quarto filho, ela fez o primeiro amigurumi para o pequeno Nicollas, um brinquedo que não machucasse.",
    image: "/img/historia/amiart_02.webp",
  },
  {
    step: "Como surgiu a Amiart, 3 de 6",
    title: "Nasce a Amiart",
    content: "Encantada, criou a Amiart para divulgar os trabalhos e vender peças personalizadas. Foi uma renda extra durante a pandemia.",
    image: "/img/historia/amiart_03.webp",
  },
  {
    step: "Como surgiu a Amiart, 4 de 6",
    title: "Uma pausa",
    content: "A página passou por mudanças e, por um tempo, ficou em pausa.",
    image: "/img/historia/amiart_04.webp",
  },
  {
    step: "Como surgiu a Amiart, 5 de 6",
    title: "Beatriz assume a produção",
    content: "Herdando o gosto pelo artesanato, Beatriz cuida da produção e das vendas de amigurumis, além da administração da página.",
    image: "/img/historia/amiart_05.webp",
  },
  {
    step: "Como surgiu a Amiart, 6 de 6",
    title: "Sejam bem-vindos!",
    content: "Siga a Amiart para acompanhar as produções, os produtos, a história e as novidades.",
    image: "/img/historia/amiart_06.webp",
  },
]

export function Historia() {
  return <FeatureSteps features={historia} title="Nossa história" autoPlayInterval={5000} />
}
