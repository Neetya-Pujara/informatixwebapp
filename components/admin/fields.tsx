import { cx } from '@/lib/utils';

type Base = { name: string; label: string; help?: string; required?: boolean; className?: string; id?: string };

export function Text({ name, label, help, required, className, defaultValue, type = 'text', placeholder, maxLength, id = name }:
  Base & { defaultValue?: string | number | null; type?: string; placeholder?: string; maxLength?: number }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}{required && ' *'}</label>
      <input id={id} name={name} type={type} required={required} defaultValue={defaultValue ?? ''}
        placeholder={placeholder} maxLength={maxLength} className="input" />
      {help && <p className="help">{help}</p>}
    </div>
  );
}

export function TextArea({ name, label, help, required, className, defaultValue, rows = 4, id = name }:
  Base & { defaultValue?: string | null; rows?: number }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}{required && ' *'}</label>
      <textarea id={id} name={name} rows={rows} required={required} defaultValue={defaultValue ?? ''} className="input" />
      {help && <p className="help">{help}</p>}
    </div>
  );
}

export function Select({ name, label, help, required, className, defaultValue, options }:
  Base & { defaultValue?: string; options: { value: string; label: string }[] }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">{label}{required && ' *'}</label>
      <select id={name} name={name} required={required} defaultValue={defaultValue} className="input">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {help && <p className="help">{help}</p>}
    </div>
  );
}

export function Check({ name, label, defaultChecked, className }: { name: string; label: string; defaultChecked?: boolean; className?: string }) {
  return (
    <label className={cx('flex cursor-pointer items-center gap-3 font-bold', className)}>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-5 w-5 accent-pink" />
      {label}
    </label>
  );
}

export function FormCard({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="card-flat space-y-5">
      {title && <h2 className="font-display text-xl font-bold">{title}</h2>}
      {children}
    </div>
  );
}
