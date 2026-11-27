export default function EmptyState({ title, description, action, actionLabel, onAction }) {
  return (
    <div className="rounded-xl border border-dashed border-border-strong bg-card px-6 py-12 text-center">
      <h3 className="text-base font-medium text-ink">{title}</h3>
      {description && <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p>}
      {action ? (
        <div className="mt-4">{action}</div>
      ) : (
        actionLabel &&
        onAction && (
          <div className="mt-4">
            <button
              type="button"
              onClick={onAction}
              className="inline-flex h-9 items-center rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
            >
              {actionLabel}
            </button>
          </div>
        )
      )}
    </div>
  );
}
