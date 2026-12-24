import styles from './content-skeleton.module.css';

type Kind = 'profile' | 'sessions' | 'security' | 'preferences';

export function ContentSkeleton({ kind, vi = true }: { kind: Kind; vi?: boolean }) {
  const bar = (className = '', key?: number) => (
    <span key={key} className={`${styles.bar} ${className}`} />
  );
  return (
    <div
      className={`${styles.root} ${styles[kind]}`}
      role="status"
      aria-label={vi ? 'Đang tải nội dung' : 'Loading content'}
      aria-busy="true"
    >
      <div aria-hidden="true">
        {kind === 'profile' && (
          <>
            <div className={styles.cover} />
            <div className={styles.card}>
              <div className={styles.profileHeader}>
                <div className={styles.identity}>
                  {bar(styles.avatar)}
                  <div>
                    {bar(styles.medium)}
                    {bar(styles.short)}
                  </div>
                </div>
                <div>
                  {bar(styles.heading)}
                  <div className={styles.preferenceGrid}>
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className={styles.preference}>
                        {bar(styles.toggle)}
                        {bar(styles.medium)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className={styles.profileDetails}>
                {bar(styles.heading)}
                <div className={styles.profileFields}>
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className={styles.field}>
                      {bar(styles.short)}
                      {bar(styles.input)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
        {kind === 'preferences' && (
          <>
            {bar(styles.heading)}
            <div className={styles.preferenceGrid}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className={styles.preference}>
                  {bar(styles.toggle)}
                  {bar(styles.medium)}
                </div>
              ))}
            </div>
          </>
        )}
        {kind === 'sessions' && (
          <>
            <div className={styles.filters}>{[1, 2, 3].map((i) => bar(styles.filter, i))}</div>
            <div className={styles.table}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className={styles.row}>
                  {[1, 2, 3, 4].map((j) => bar(styles.cell, j))}
                </div>
              ))}
            </div>
          </>
        )}
        {kind === 'security' && (
          <div className={styles.card}>
            {bar(styles.heading)}
            {bar(styles.medium)}
            {[1, 2, 3].map((i) => (
              <div key={i} className={styles.field}>
                {bar(styles.short)}
                {bar(styles.input)}
              </div>
            ))}
            {bar(styles.filter)}
          </div>
        )}
      </div>
    </div>
  );
}
