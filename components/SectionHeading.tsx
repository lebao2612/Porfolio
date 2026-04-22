type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  align?: "left" | "center";
  eyebrowClassName?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  align = "left",
  eyebrowClassName,
}: SectionHeadingProps) {
  const centerClass = align === "center" ? "mx-auto text-center" : "";

  return (
    <div className={`mb-10 max-w-2xl ${centerClass}`}>
      {eyebrow ? (
        <p
          className={`mb-4 text-sm font-medium uppercase tracking-[0.35em] text-indigo-300/80 ${eyebrowClassName ?? ""}`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      <div className={`mt-4 h-1 w-16 rounded-full bg-indigo-400 ${align === "center" ? "mx-auto" : ""}`} />
    </div>
  );
}