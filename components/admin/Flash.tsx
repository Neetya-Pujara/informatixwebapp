import { Notice } from '@/components/Notice';

export type SP = { saved?: string; error?: string; [k: string]: string | undefined };

export function Flash({ sp }: { sp: SP }) {
  if (sp.error) return <div className="mb-6"><Notice kind="error">{sp.error}</Notice></div>;
  if (sp.saved) return <div className="mb-6"><Notice kind="success">Saved.</Notice></div>;
  return null;
}

export function AdminHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl font-bold">{title}</h1>
        {intro && <p className="mt-1 max-w-2xl text-dusty">{intro}</p>}
      </div>
      {children}
    </div>
  );
}
