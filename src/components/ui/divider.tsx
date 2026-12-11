export interface DividerProps {
  label?: string;
  className?: string;
}

export function Divider({ label, className = "" }: DividerProps) {
  if (!label) {
    return <hr className={`border-0 border-t border-white/10 ${className}`.trim()} />;
  }

  return (
    <div className={`relative my-8 ${className}`.trim()}>
      <div className="absolute inset-0 flex items-center" aria-hidden="true">
        <div className="w-full border-t border-white/10" />
      </div>
      <div className="relative flex justify-center text-xs font-semibold uppercase tracking-wider">
        <span className="bg-[#0f0f11] px-3 text-white/40">{label}</span>
      </div>
    </div>
  );
}
