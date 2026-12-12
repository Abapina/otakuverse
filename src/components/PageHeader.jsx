export default function PageHeader({ eyebrow, title, description, icon: Icon, children }) {
  return (
    <header className="relative overflow-hidden border-b border-line/60">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" aria-hidden />
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        {eyebrow && (
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary-bright">
            {Icon && <Icon className="h-4 w-4" aria-hidden />}
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-3xl text-4xl font-bold sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-base text-muted sm:text-lg">{description}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </header>
  );
}
