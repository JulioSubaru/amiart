"use client"

import * as React from "react"
import { motion, type HTMLMotionProps } from "framer-motion"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// Botão do cartão de perfil (o prompt não trouxe este arquivo; feito a partir do botão shadcn).
// Vira link quando recebe href.
const bjorkVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        accent: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline: "border border-input bg-background/80 hover:bg-muted",
      },
      size: { default: "h-10 px-4", lg: "h-11 px-6" },
    },
    defaultVariants: { variant: "accent", size: "default" },
  },
)

type Props = VariantProps<typeof bjorkVariants> & { className?: string } & (
  | ({ href: string } & HTMLMotionProps<"a">)
  | ({ href?: undefined } & HTMLMotionProps<"button">)
)

export function BjorkButton({ variant, size, className, ...props }: Props) {
  const classes = cn(bjorkVariants({ variant, size }), className)
  const toque = { whileTap: { scale: 0.97 } }
  if (props.href !== undefined) return <motion.a {...toque} {...(props as HTMLMotionProps<"a">)} className={classes} />
  return <motion.button type="button" {...toque} {...(props as HTMLMotionProps<"button">)} className={classes} />
}
