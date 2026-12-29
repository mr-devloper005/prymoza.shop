'use client'

import { useState } from 'react'
import Image from 'next/image'

type Props = { src?: string; alt: string; sizes: string; className?: string; priority?: boolean }

/**
 * Fills its positioned parent. Tries the optimized image, then the original
 * file, then the placeholder, so a bad backend URL never shows a broken icon.
 */
export function EditableImage({ src, alt, sizes, className = '', priority = false }: Props) {
  const [failures, setFailures] = useState(0)
  const missing = !src || failures > 1
  return (
    <Image
      key={failures}
      src={missing ? '/placeholder.svg' : src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={missing || failures > 0}
      onError={() => setFailures((count) => Math.min(count + 1, 2))}
      className={className}
    />
  )
}
