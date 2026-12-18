import Image from 'next/image';

export function BrandMark({ className }: { className?: string }) {
  return (
    <Image
      className={className}
      src="/logo-icon.svg"
      alt="MCollection"
      width={40}
      height={29}
      style={{ objectFit: 'contain' }}
    />
  );
}
