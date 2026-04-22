type IconButtonProps = {
    label: string;
    href: string;
    children: React.ReactNode;
};

export default function IconButton({ label, href, children }: IconButtonProps) {
    return (
        <a
            href={href}
            aria-label={label}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-white/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-400/30 hover:text-white hover:shadow-[0_18px_40px_rgba(99,102,241,0.15)]"
        >
            {children}
        </a>
    );
}