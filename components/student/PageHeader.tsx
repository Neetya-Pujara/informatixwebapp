export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="h1">{title}</h1>
        {intro && <p className="lead mt-2 max-w-2xl">{intro}</p>}
      </div>
      {children}
    </div>
  );
}
