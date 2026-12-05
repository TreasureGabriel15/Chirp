import { Bird } from "lucide-react";
import { BRAND } from "@/lib/brand";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-brand-ink"><Bird size={20} strokeWidth={2.4} /></span>
      <span className="font-display text-2xl font-bold tracking-tight">{BRAND.name}</span>
    </div>
  );
}
