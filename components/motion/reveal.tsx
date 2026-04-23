"use client"

import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion"
import { cn } from "@/lib/utils"

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number
  as?: "div" | "section" | "article" | "header"
}

export function Reveal({ delay = 0, className, children, ...rest }: RevealProps) {
  const reduced = useReducedMotion()
  const initial = reduced ? { opacity: 0 } : { opacity: 0, y: 18 }
  const animate = reduced ? { opacity: 1 } : { opacity: 1, y: 0 }
  return (
    <motion.div
      initial={initial}
      whileInView={animate}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(className)}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function Stagger({
  className,
  children,
  delay = 0,
  gap = 0.08,
}: {
  className?: string
  children: React.ReactNode
  delay?: number
  gap?: number
}) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: reduced ? 0 : gap, delayChildren: delay } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ className, children }: { className?: string; children: React.ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      variants={{
        hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 14 },
        visible: reduced ? { opacity: 1 } : { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
