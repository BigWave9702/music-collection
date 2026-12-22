import Link from 'next/link';
import styles from './breadcrumb.module.css';

export type BreadcrumbItem = { label: string; href?: string };
export function Breadcrumb({
  items,
  className = '',
  ellipsisLabel = 'Các cấp điều hướng khác',
}: {
  items: BreadcrumbItem[];
  className?: string;
  ellipsisLabel?: string;
}) {
  if (items.length === 0) return null;
  const hidden = items.length > 4 ? items.slice(1, -2) : [];
  const visible: (BreadcrumbItem | null)[] = hidden.length
    ? [items[0], null, ...items.slice(-2)]
    : items;
  return (
    <nav className={`${styles.breadcrumb} ${className}`} aria-label="Breadcrumb">
      <ol className={styles.list}>
        {visible.map((item, index) => {
          const current = index === visible.length - 1;
          return (
            <li className={styles.item} key={item ? `${item.label}-${index}` : 'ellipsis'}>
              {index > 0 && (
                <span className={styles.separator} aria-hidden="true">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </span>
              )}
              {!item ? (
                <details className={styles.ellipsis}>
                  <summary aria-label={ellipsisLabel}>···</summary>
                  <div className={styles.hiddenItems}>
                    {hidden.map((entry, hiddenIndex) =>
                      entry.href ? (
                        <Link key={`${entry.label}-${hiddenIndex}`} href={entry.href}>
                          {entry.label}
                        </Link>
                      ) : (
                        <span key={`${entry.label}-${hiddenIndex}`}>{entry.label}</span>
                      ),
                    )}
                  </div>
                </details>
              ) : current ? (
                <span className={styles.current} aria-current="page">
                  {item.label}
                </span>
              ) : item.href ? (
                <Link className={styles.link} href={item.href}>
                  {item.label}
                </Link>
              ) : (
                <span className={styles.label}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
