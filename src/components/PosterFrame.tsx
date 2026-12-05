import Image from 'next/image'

interface PosterFrameProps {
  src: string
  alt: string
  /** Size/shape of the frame, e.g. "aspect-[2/3]" or "h-80 w-2/5" */
  className?: string
  /** Extra classes on the sharp image (hover effects…) */
  imageClassName?: string
  priority?: boolean
  sizes?: string
}

/**
 * Shows a whole poster (never cropped) inside a fixed-shape frame.
 * The empty space around it is filled with a blurred, darkened copy of the same
 * image instead of black bars, so portrait and landscape posters line up in a grid.
 * Images are served unoptimized, so the backdrop reuses the same file (no extra download).
 */
export default function PosterFrame({
  src,
  alt,
  className = 'aspect-[2/3]',
  imageClassName = '',
  priority = false,
  sizes = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw',
}: PosterFrameProps) {
  return (
    <div className={`relative overflow-hidden bg-dark-bg ${className}`}>
      <Image
        src={src}
        alt=""
        aria-hidden
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover scale-125 blur-2xl opacity-50 saturate-150"
      />
      <div className="absolute inset-0 bg-black/30" aria-hidden />
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.7)] ${imageClassName}`}
      />
    </div>
  )
}
