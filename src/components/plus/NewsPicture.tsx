import Image, { getImageProps } from 'next/image';

/**
 * A news photo that can swap to a second crop at a breakpoint (art direction).
 * `swapSrc` is the photo shown while `media` matches; without it this is a plain fill image.
 * Cards use it to show the wide banner on phones; the article cover does the opposite.
 */
export default function NewsPicture({ src, swapSrc, media, sizes, preload, className }: {
  src: string;
  swapSrc?: string | null;
  media: string;
  sizes: string;
  preload?: boolean;
  className?: string;
}) {
  if (!swapSrc) return <Image className={className} src={src} alt="" fill sizes={sizes} preload={preload} />;
  const common = { alt: '', fill: true, sizes } as const;
  const { props: { srcSet: swapSet } } = getImageProps({ ...common, src: swapSrc });
  const { props } = getImageProps({ ...common, src, ...(preload ? ({ loading: 'eager', fetchPriority: 'high' } as const) : {}) });
  return (
    <picture>
      <source media={media} srcSet={swapSet} sizes={sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- props come from getImageProps */}
      <img {...props} className={className} />
    </picture>
  );
}
