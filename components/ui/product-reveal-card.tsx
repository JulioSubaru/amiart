"use client"

import { motion, useReducedMotion } from "framer-motion"
import { buttonVariants } from "@/components/ui/button"
import { MessageCircle, Heart } from "lucide-react"
import { notificar } from "@/lib/notificar"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

interface ProductRevealCardProps {
  name?: string
  price?: string
  image?: string
  imgAlt?: string
  description?: string
  features?: string[]
  href?: string
  orderHref?: string
  onFavorite?: () => void
  enableAnimations?: boolean
  className?: string
}

// Card com revelação no hover. Clicar abre a página da peça.
// Adaptado do componente original: sem avaliações e sem recursos fixos de fone.
export function ProductRevealCard({
  name = "Peça de crochê",
  price = "Preço a combinar",
  image = "",
  imgAlt,
  description = "",
  features = [],
  href,
  orderHref,
  onFavorite,
  enableAnimations = true,
  className,
}: ProductRevealCardProps) {
  const [isFavorite, setIsFavorite] = useState(false)
  const [hovered, setHovered] = useState(false)
  const router = useRouter()
  const shouldReduceMotion = useReducedMotion()
  const shouldAnimate = enableAnimations && !shouldReduceMotion
  const revealed = hovered

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsFavorite(!isFavorite)
    notificar(isFavorite ? `"${name}" saiu dos favoritos.` : `"${name}" foi para os favoritos.`, "info")
    onFavorite?.()
  }

  const containerVariants = {
    rest: { scale: 1, y: 0, filter: "blur(0px)" },
    hover: shouldAnimate
      ? {
          scale: 1.03,
          y: -8,
          filter: "blur(0px)",
          transition: { type: "spring" as const, stiffness: 300, damping: 30, mass: 0.8 },
        }
      : {},
  }

  const imageVariants = {
    rest: { scale: 1 },
    hover: { scale: shouldAnimate ? 1.1 : 1 },
  }

  const overlayVariants = {
    rest: { y: "100%", opacity: 0, filter: "blur(4px)" },
    hover: {
      y: "0%",
      opacity: 1,
      filter: "blur(0px)",
      transition: {
        type: "spring" as const,
        stiffness: 400,
        damping: 28,
        mass: 0.6,
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  }

  const contentVariants = {
    rest: { opacity: 0, y: 20, scale: 0.95 },
    hover: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: "spring" as const, stiffness: 400, damping: 25, mass: 0.5 },
    },
  }

  const buttonMotion = {
    rest: { scale: 1, y: 0 },
    hover: shouldAnimate
      ? { scale: 1.05, y: -2, transition: { type: "spring" as const, stiffness: 400, damping: 25 } }
      : {},
    tap: shouldAnimate ? { scale: 0.95 } : {},
  }

  const favoriteVariants = {
    rest: { scale: 1, rotate: 0 },
    favorite: {
      scale: [1, 1.3, 1],
      rotate: [0, 10, -10, 0],
      transition: { duration: 0.5, ease: "easeInOut" as const },
    },
  }

  return (
    <motion.div
      data-slot="product-reveal-card"
      initial="rest"
      animate={revealed ? "hover" : "rest"}
      variants={containerVariants}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={() => {
        // Clique (ou toque) na peça abre a página dela
        if (href) router.push(href)
      }}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-white/70 bg-card text-card-foreground sm:rounded-3xl",
        "cursor-pointer shadow-lg shadow-black/5 group",
        className,
      )}
    >
      {/* Imagem */}
      <div className="relative overflow-hidden">
        <motion.img
          src={image}
          alt={imgAlt ?? name}
          loading="lazy"
          decoding="async"
          width={640}
          height={640}
          className="aspect-square w-full object-cover"
          variants={imageVariants}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

        {/* Favoritar */}
        <motion.button
          type="button"
          aria-label={isFavorite ? "Remover dos favoritos" : "Favoritar"}
          onClick={handleFavorite}
          variants={favoriteVariants}
          animate={isFavorite ? "favorite" : "rest"}
          className={cn(
            "absolute top-2 right-2 rounded-full border border-white/20 p-2 backdrop-blur-sm sm:top-4 sm:right-4",
            isFavorite ? "bg-red-500 text-white" : "bg-white/20 text-white hover:bg-white/30",
          )}
        >
          <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
        </motion.button>
      </div>

      {/* Conteúdo sempre visível */}
      <div className="space-y-1 p-3 sm:space-y-2 sm:p-5">
        <h3 className="line-clamp-2 text-sm leading-tight font-bold tracking-tight sm:text-lg">{name}</h3>
        <span className="block text-sm font-bold text-primary sm:text-xl">{price}</span>
      </div>

      {/* Revelação ao passar o mouse */}
      <motion.div
        variants={overlayVariants}
        aria-hidden={!revealed}
        className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-border/50 bg-background/95 shadow-[0_-12px_30px_-18px_rgb(0_0_0/0.35)] backdrop-blur-xl"
      >
        <div className="space-y-3 p-5">
          <motion.div variants={contentVariants}>
            <h4 className="mb-2 font-semibold">Sobre a peça</h4>
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            {href && <p className="mt-2 text-xs font-semibold text-primary">Clique para ver detalhes</p>}
          </motion.div>

          {features.length > 0 && (
            <motion.div variants={contentVariants} className="grid grid-cols-2 gap-3 text-xs">
              {features.map(f => (
                <div key={f} className="rounded-lg bg-muted/50 p-2 text-center font-semibold">
                  {f}
                </div>
              ))}
            </motion.div>
          )}

          <motion.div variants={contentVariants} className="space-y-3">
            {orderHref && (
              <motion.a
                href={orderHref}
                onClick={e => {
                  e.preventDefault()
                  e.stopPropagation()
                  router.push(orderHref)
                }}
                variants={buttonMotion}
                initial="rest"
                whileHover="hover"
                whileTap="tap"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-11 w-full bg-[#25d366] font-medium text-white shadow-lg hover:bg-[#1ebe5a]",
                )}
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                Encomendar
              </motion.a>
            )}
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
