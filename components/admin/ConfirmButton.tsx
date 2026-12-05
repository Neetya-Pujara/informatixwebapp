'use client';

/** Submit button that asks for confirmation first (for deletes). */
export function ConfirmButton({ children, message, className = 'btn-danger btn-sm' }: { children: React.ReactNode; message: string; className?: string }) {
  return (
    <button type="submit" className={className} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
