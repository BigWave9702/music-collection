'use client';
import { Input, Button } from '../ui/controls';

import Link from 'next/link';
import { useLanguage } from '../language-provider';
import styles from './overview-section.module.css';

import { overviewSections, type OverviewSection } from './overview-sections';
import { overviewMockRows } from './overview-mock-data';
import { additionalGroups } from './additional-sections';
export function OverviewSectionPage({
  section,
  basePath = '/admin-preview',
}: {
  section: OverviewSection;
  basePath?: string;
}) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const item = overviewSections[section];
  const columns = vi ? item.columns : item.columnsEn;
  const rows = overviewMockRows[section] ?? [];
  const dashboardGroup = Object.values(additionalGroups).find(
    (group) => group.pages[0][0] === section,
  );
  const applications = [
    ...(overviewMockRows['artist-applications'] ?? []),
    ...(overviewMockRows['seller-applications'] ?? []),
  ];
  const applicationStats = [
    { vi: 'Tổng hồ sơ', en: 'Total applications', value: applications.length },
    {
      vi: 'Chờ duyệt',
      en: 'Pending',
      value: applications.filter((row) => row.tone === 'warning').length,
    },
    {
      vi: 'Cần bổ sung',
      en: 'Needs information',
      value: applications.filter((row) => row.tone === 'info').length,
    },
    {
      vi: 'Đã duyệt',
      en: 'Approved',
      value: applications.filter((row) => row.tone === 'success').length,
    },
    {
      vi: 'Từ chối',
      en: 'Rejected',
      value: applications.filter((row) => row.tone === 'error').length,
    },
  ];
  return (
    <div className={styles.content}>
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>{vi ? 'Giao diện xem trước' : 'Preview'}</p>
          <h1>{vi ? item.vi : item.en}</h1>
          <p>{vi ? item.description : item.descriptionEn}</p>
        </div>
        <Link href={basePath === '/admin' ? '/admin/dashboard' : basePath}>
          {vi ? 'Về tổng quan' : 'Back to overview'}
        </Link>
      </div>
      <section className={styles.card}>
        <h2>{vi ? item.vi : item.en}</h2>
        <p className={styles.notice} role="status">
          {vi
            ? 'Dữ liệu minh họa — chưa kết nối API. Các thay đổi chưa được lưu vào hệ thống.'
            : 'Sample data — not connected to an API. Changes are not saved to the system.'}
        </p>
        {section === 'profile' && (
          <fieldset className={styles.fields} disabled>
            <label>
              {vi ? 'Họ và tên' : 'Full name'}
              <Input type="text" defaultValue="Nguyễn Minh Anh" />
            </label>
            <label>
              Email
              <Input type="email" defaultValue="admin@example.com" />
            </label>
            <label>
              {vi ? 'Vai trò' : 'Role'}
              <Input type="text" defaultValue="Admin" />
            </label>
            <Button type="button">{vi ? 'Lưu thay đổi' : 'Save changes'}</Button>
          </fieldset>
        )}
        {section === 'security' && (
          <fieldset className={styles.fields} disabled>
            <label>
              {vi ? 'Mật khẩu hiện tại' : 'Current password'}
              <Input type="password" autoComplete="current-password" />
            </label>
            <label>
              {vi ? 'Mật khẩu mới' : 'New password'}
              <Input type="password" autoComplete="new-password" />
            </label>
            <label>
              {vi ? 'Xác nhận mật khẩu mới' : 'Confirm new password'}
              <Input type="password" autoComplete="new-password" />
            </label>
            <Button type="button">{vi ? 'Đổi mật khẩu' : 'Change password'}</Button>
          </fieldset>
        )}
        {section === 'settings' && (
          <div className={styles.settings}>
            <div>
              <strong>{vi ? 'Tên nền tảng' : 'Platform name'}</strong>
              <span>MCollection</span>
            </div>
            <div>
              <strong>{vi ? 'Ngôn ngữ mặc định (mẫu)' : 'Default language (sample)'}</strong>
              <span>{vi ? 'Tiếng Việt' : 'Vietnamese'}</span>
            </div>
            <div>
              <strong>{vi ? 'Múi giờ (mẫu)' : 'Time zone (sample)'}</strong>
              <span>Asia/Ho_Chi_Minh (UTC+7)</span>
            </div>
          </div>
        )}
        {section === 'applications-dashboard' && (
          <div className={styles.stats}>
            {applicationStats.map((stat) => (
              <div className={styles.stat} key={stat.en}>
                <span>{vi ? stat.vi : stat.en}</span>
                <strong>{stat.value}</strong>
              </div>
            ))}
            <div className={styles.shortcuts}>
              <Link
                href={`${basePath}/${basePath === '/admin' ? 'profile' : 'overview'}/artist-applications`}
              >
                {vi ? 'Xem đơn nghệ sĩ' : 'View artist applications'} →
              </Link>
              <Link
                href={`${basePath}/${basePath === '/admin' ? 'profile' : 'overview'}/seller-applications`}
              >
                {vi ? 'Xem đơn người bán' : 'View seller applications'} →
              </Link>
            </div>
          </div>
        )}
        {dashboardGroup && (
          <div className={styles.stats}>
            {dashboardGroup.pages.slice(1).map(([id, labelVi, labelEn]) => (
              <div className={styles.stat} key={id}>
                <span>{vi ? labelVi : labelEn}</span>
                <strong>{overviewMockRows[id]?.length ?? 0}</strong>
                <Link href={`${basePath}/${basePath === '/admin' ? 'profile' : 'overview'}/${id}`}>
                  {vi ? 'Xem danh sách' : 'View list'} →
                </Link>
              </div>
            ))}
          </div>
        )}
        {!dashboardGroup && columns.length > 0 && (
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length ? (
                  rows.map((row, index) => (
                    <tr key={index}>
                      {(vi ? row.vi : row.en).map((cell, column) => (
                        <td key={`${column}-${cell}`}>
                          {row.statusColumn === column ? (
                            <span className={`${styles.badge} ${styles[row.tone ?? 'info']}`}>
                              {cell}
                            </span>
                          ) : (
                            cell
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columns.length} className={styles.empty}>
                      {vi ? 'Chưa có dữ liệu mẫu' : 'No sample data'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
