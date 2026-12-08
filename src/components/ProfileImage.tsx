import { useState } from 'react'
import { profile } from '../data/profile'
import { cn } from '../lib/utils'

interface ProfileImageProps {
  variant: 'cutout' | 'circle'
  className?: string
  /** Hero image loads eagerly; below-fold uses stay lazy. */
  eager?: boolean
}

/**
 * Profile photo (spec §9): transparent cutout for the hero, circle crop
 * for About/avatar slots. WebP with PNG/JPG fallback via <picture>,
 * explicit width/height (no CLS), async decoding, blur-up fade on load,
 * and a premium HR monogram fallback if the file ever fails.
 */
export function ProfileImage({ variant, className, eager = false }: ProfileImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const { profileImage } = profile

  if (failed) {
    return (
      <div
        className={cn(
          'glass grid place-items-center font-display text-accent',
          variant === 'circle' ? 'rounded-full' : 'rounded-3xl',
          className,
        )}
        role="img"
        aria-label={profileImage.alt}
      >
        <span className="text-4xl">HR</span>
      </div>
    )
  }

  if (variant === 'circle') {
    return (
      <picture className={cn('block overflow-hidden rounded-full', className)}>
        <source srcSet={profileImage.photoWebp} type="image/webp" />
        <img
          src={profileImage.photo}
          alt={profileImage.alt}
          width={profileImage.photoWidth}
          height={profileImage.photoHeight}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            'h-full w-full object-cover transition-opacity duration-500',
            loaded ? 'opacity-100' : 'opacity-0',
          )}
        />
      </picture>
    )
  }

  return (
    <picture className={cn('block', className)}>
      <source srcSet={profileImage.cutoutWebp} type="image/webp" />
      <img
        src={profileImage.cutout}
        alt={profileImage.alt}
        width={profileImage.cutoutWidth}
        height={profileImage.cutoutHeight}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          'h-full w-full object-contain transition-opacity duration-500',
          loaded ? 'opacity-100' : 'opacity-0',
        )}
      />
    </picture>
  )
}
