// Top of every screen: 2px rule, label column (3/12), content (9/12).
export function PageHead({ label, aside, title, lede, children }) {
  return (
    <header className="grid gap-x-6 gap-y-3 border-t-2 border-foreground pt-3 md:mb-6 md:grid-cols-12">
      <div className="md:col-span-3">
        {label && <p className="label">{label}</p>}
        {aside}
      </div>
      <div className="min-w-0 md:col-span-9">
        <h2 className="display">{title}</h2>
        {lede && <p className="lede mt-2">{lede}</p>}
        {children}
      </div>
    </header>
  );
}
