import Image from "next/image";

// Decorative wherever it appears. The adjacent link or heading supplies the name.
export default function Badge({ size = 60, className = "" }: { size?: number; className?: string }) {
  return <Image src="/brand/badge-160.png" alt="" width={size} height={size} className={className} />;
}
