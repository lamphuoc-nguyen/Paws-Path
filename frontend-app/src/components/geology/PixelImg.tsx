import type { ImgHTMLAttributes } from 'react';

import { usePixelated } from '../../hooks/usePixelated';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src: string;
  /** Pixel grid (size x size) the picture is redrawn on. */
  grid: number;
};

/** A picture redrawn as pixel art, so plants, animals and ores match the pixel-art scenery. */
export default function PixelImg({ src, grid, style, alt = '', ...rest }: Props) {
  const pixelSrc = usePixelated(src, grid);
  return <img {...rest} src={pixelSrc} alt={alt} style={{ ...style, imageRendering: pixelSrc === src ? undefined : 'pixelated' }} />;
}
