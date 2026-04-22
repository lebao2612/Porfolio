type PillProps = {
  children: React.ReactNode;
};

export default function Pill({ children }: PillProps) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white/90 shadow-[0_0_0_1px_rgba(255,255,255,0.02)_inset] backdrop-blur-sm">
      {children}
    </span>
  );
}