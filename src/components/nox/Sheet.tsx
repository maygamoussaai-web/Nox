import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export function Sheet({
  title,
  description,
  onClose,
  children,
  footer,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    const previous = window.__noxBack;
    window.__noxBack = () => {
      onClose();
      return true;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.__noxBack = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="veil" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 shrink-0 rounded-full bg-bone/30 md:hidden" />
        <div className="flex shrink-0 items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="sheet-title" className="font-serif text-3xl text-bone italic">
              {title}
            </h2>
            {description ? <p className="mt-1 text-sm text-mist">{description}</p> : null}
          </div>
          <button
            type="button"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-bone ring-1 ring-inset ring-bone/30"
            aria-label="Fermer"
            onClick={onClose}
          >
            <X className="size-5" strokeWidth={1.5} />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer ? <div className="sheet-foot">{footer}</div> : null}
      </div>
    </div>
  );
}
