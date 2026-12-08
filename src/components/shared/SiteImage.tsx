import Image, { type ImageProps } from "next/image";
import { safeImage } from "@/lib/image-utils";

type Props = Omit<ImageProps, "src"> & { src: string | undefined | null };

/** next/image wrapper that resolves admin-managed URLs safely (legacy paths fall back to a placeholder). */
export function SiteImage({ src, alt, ...rest }: Props) {
  const resolved = safeImage(src);
  if (!resolved) return null;
  return <Image src={resolved} alt={alt} unoptimized={resolved.endsWith(".svg") || resolved.endsWith(".gif")} {...rest} />;
}
