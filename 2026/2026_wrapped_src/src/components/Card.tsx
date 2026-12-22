import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface Props {
  title: string
  subtitle?: string
  span?: 6 | 12
  children: ReactNode
}

// A dashboard card that fades in when scrolled into view.
export function Card({ title, subtitle, span = 6, children }: Props) {
  return (
    <motion.section
      className={`card span-${span}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4 }}
    >
      <h2>{title}</h2>
      {subtitle && <p className="sub">{subtitle}</p>}
      {children}
    </motion.section>
  )
}
