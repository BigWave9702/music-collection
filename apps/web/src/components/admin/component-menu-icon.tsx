export function ComponentMenuIcon({ kind }: { kind: string }) {
  const table = kind === 'orders-table';
  const input = kind === 'input';
  const button = kind === 'buttons';
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {table ? (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18M9 9v11M15 9v11" />
        </>
      ) : input ? (
        <>
          <rect x="3" y="6" width="18" height="12" rx="3" />
          <path d="M8 9v6m-2-6h4m-4 6h4" />
        </>
      ) : button ? (
        <>
          <rect x="3" y="7" width="18" height="10" rx="5" />
          <path d="M9 12h6" />
        </>
      ) : (
        <>
          <rect x="5" y="3" width="14" height="18" rx="3" />
          <path d="M9 8h6M9 12h6M9 16h4" />
        </>
      )}
    </svg>
  );
}
