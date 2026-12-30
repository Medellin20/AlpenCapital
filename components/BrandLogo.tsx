import Image from "next/image";

export default function BrandLogo({ name }: { name: string }) {
  return (
    <Image
      src="/alpen-capital.png"
      alt={name}
      width={208}
      height={37}
      unoptimized
      className="h-auto w-48 max-w-full rounded bg-white p-1"
    />
  );
}
