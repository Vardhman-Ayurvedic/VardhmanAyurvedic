export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  light = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: string;
  align?: "left" | "center";
  light?: boolean;
}) {
  return (
    <div className={`reveal ${align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      <p className={`eyebrow ${light ? "!text-sage" : ""}`}>{eyebrow}</p>
      <h2 className={`mt-3 font-serif text-3xl leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.75rem] ${light ? "text-ivory" : "text-forest"}`}>{title}</h2>
      {intro && <p className={`mt-4 text-base leading-relaxed sm:text-lg ${light ? "text-ivory/75" : "text-muted"}`}>{intro}</p>}
    </div>
  );
}
