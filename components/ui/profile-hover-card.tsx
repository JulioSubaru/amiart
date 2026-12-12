"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Check, Users, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { BjorkButton } from "@/components/ui/profile-hover-card-utils/button";

type Stat = { icon: ReactNode; value: ReactNode; label: string };

interface ProfileHoverCardProps {
  name?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  isVerified?: boolean;
  followers?: number;
  following?: number;
  /** Amiart: troca seguidores/seguindo por linhas próprias */
  stats?: Stat[];
  enableAnimations?: boolean;
  className?: string;
  onFollow?: () => void;
  isFollowing?: boolean;
  /** Amiart: texto e link do botão (abre em nova aba) */
  buttonLabel?: string;
  buttonHref?: string;
}

export function ProfileHoverCard({
  name = "Sophie Bennett",
  description = "Product Designer who focuses on simplicity & usability.",
  image = "",
  imageAlt,
  isVerified = true,
  followers = 312,
  following = 48,
  stats,
  enableAnimations = true,
  className,
  onFollow = () => {},
  isFollowing = false,
  buttonLabel,
  buttonHref,
}: ProfileHoverCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const shouldAnimate = enableAnimations && !shouldReduceMotion;

  const containerVariants: Variants = {
    rest: { scale: 1, y: 0, filter: "blur(0px)" },
    hover: shouldAnimate
      ? { scale: 1.02, y: -4, filter: "blur(0px)", transition: { type: "spring", stiffness: 400, damping: 28, mass: 0.6 } }
      : {},
  };

  const imageVariants: Variants = { rest: { scale: 1 }, hover: { scale: 1.05 } };

  const contentVariants: Variants = {
    hidden: { opacity: 0, y: 20, filter: "blur(4px)" },
    visible: {
      opacity: 1, y: 0, filter: "blur(0px)",
      transition: { type: "spring", stiffness: 400, damping: 28, mass: 0.6, staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15, scale: 0.95, filter: "blur(2px)" },
    visible: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: { type: "spring", stiffness: 400, damping: 25, mass: 0.5 } },
  };

  const letterVariants: Variants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { type: "spring", damping: 8, stiffness: 200, mass: 0.8 } },
  };

  const linhas: Stat[] = stats ?? [
    { icon: <Users className="w-4 h-4" />, value: followers, label: "followers" },
    { icon: <UserCheck className="w-4 h-4" />, value: following, label: "following" },
  ];

  return (
    <motion.div
      data-slot="profile-hover-card"
      initial="rest"
      whileHover="hover"
      variants={containerVariants}
      className={cn(
        "group relative h-96 w-80 overflow-hidden rounded-[24px] border border-[#d8d3c7] text-[#171717] shadow-[inset_0_7px_14px_rgba(255,255,255,0.18),0_18px_34px_-16px_rgba(55,47,36,0.35)] backdrop-blur-sm",
        className,
      )}
    >
      {/* Full Cover Image */}
      <motion.img
        src={image}
        alt={imageAlt ?? name}
        className="absolute inset-0 w-full h-full object-cover object-[center_15%]"
        variants={imageVariants}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />

      {/* Smooth Blur Overlay - Multiple layers for seamless fade */}
      <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/20 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-background/90 via-background/40 to-transparent backdrop-blur-[1px]" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background/85 via-background/40 to-transparent backdrop-blur-sm" />

      {/* Content */}
      <motion.div variants={contentVariants} initial="hidden" animate="visible" className="absolute bottom-0 left-0 right-0 space-y-2.5 bg-gradient-to-t from-background from-70% via-background/90 to-transparent p-5 pt-12">
        {/* Name and Verification */}
        <motion.div variants={itemVariants} className="flex items-center gap-2">
          <motion.h2 className="text-2xl font-bold text-foreground" aria-label={name}
            variants={{ visible: { transition: { staggerChildren: 0.02 } } }}>
            {name.split("").map((letter, index) => (
              <motion.span key={index} variants={letterVariants} className="inline-block" aria-hidden="true">
                {letter === " " ? " " : letter}
              </motion.span>
            ))}
          </motion.h2>
          {isVerified && (
            <motion.div
              variants={itemVariants}
              className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground"
              whileHover={{ scale: 1.1, rotate: 5, transition: { type: "spring", stiffness: 400, damping: 20 } }}
            >
              <Check className="w-2.5 h-2.5" />
            </motion.div>
          )}
        </motion.div>

        {/* Description */}
        <motion.p variants={itemVariants} className="text-foreground/80 text-sm leading-relaxed">
          {description}
        </motion.p>

        {/* Stats */}
        <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {linhas.map((s, i) => (
            <div key={i} className="flex items-center gap-1.5 text-muted-foreground">
              {s.icon}
              <span className="font-semibold text-foreground">{s.value}</span>
              <span className="text-sm">{s.label}</span>
            </div>
          ))}
        </motion.div>

        {/* Follow Button */}
        {buttonHref ? (
          <BjorkButton variants={itemVariants} href={buttonHref} target="_blank" rel="noopener noreferrer" variant="accent" size="lg" className="w-full">
            {buttonLabel ?? "Follow +"}
          </BjorkButton>
        ) : (
          <BjorkButton variants={itemVariants} onClick={onFollow} variant={isFollowing ? "outline" : "accent"} size="lg" className="w-full">
            {buttonLabel ?? (isFollowing ? "Following" : "Follow +")}
          </BjorkButton>
        )}
      </motion.div>
    </motion.div>
  );
}

export default ProfileHoverCard;
