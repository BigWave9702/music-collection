import { additionalMockRows } from './additional-sections';
import type { OverviewSection } from './overview-sections';

type MockRow = {
  vi: string[];
  en: string[];
  statusColumn?: number;
  tone?: 'warning' | 'success' | 'info' | 'error';
};
export const overviewMockRows: Partial<Record<OverviewSection, MockRow[]>> = {
  ...additionalMockRows,
  'artist-applications': [
    {
      vi: ['ART-001', 'Nguyễn Minh Anh', 'Mây Lam', 'Chờ duyệt', '17/12/2026'],
      en: ['ART-001', 'Nguyễn Minh Anh', 'Mây Lam', 'Pending', '17/12/2026'],
      statusColumn: 3,
      tone: 'warning',
    },
    {
      vi: ['ART-002', 'Trần Hoàng Nam', 'Nam Echo', 'Cần bổ sung', '16/12/2026'],
      en: ['ART-002', 'Trần Hoàng Nam', 'Nam Echo', 'Needs information', '16/12/2026'],
      statusColumn: 3,
      tone: 'info',
    },
    {
      vi: ['ART-003', 'Lê Gia Linh', 'Linh Lofi', 'Đã duyệt', '14/12/2026'],
      en: ['ART-003', 'Lê Gia Linh', 'Linh Lofi', 'Approved', '14/12/2026'],
      statusColumn: 3,
      tone: 'success',
    },
  ],
  'seller-applications': [
    {
      vi: ['SEL-001', 'Phạm Thu Hà', 'Vinyl Corner', 'Chờ duyệt', '17/12/2026'],
      en: ['SEL-001', 'Phạm Thu Hà', 'Vinyl Corner', 'Pending', '17/12/2026'],
      statusColumn: 3,
      tone: 'warning',
    },
    {
      vi: ['SEL-002', 'Đỗ Quốc Bảo', 'The Record Room', 'Đã duyệt', '15/12/2026'],
      en: ['SEL-002', 'Đỗ Quốc Bảo', 'The Record Room', 'Approved', '15/12/2026'],
      statusColumn: 3,
      tone: 'success',
    },
    {
      vi: ['SEL-003', 'Vũ Thanh Thảo', 'CD House', 'Từ chối', '12/12/2026'],
      en: ['SEL-003', 'Vũ Thanh Thảo', 'CD House', 'Rejected', '12/12/2026'],
      statusColumn: 3,
      tone: 'error',
    },
  ],
  reports: [
    {
      vi: ['RP-001', 'Tin bán CD không đúng mô tả', 'Tin bán', 'Chờ xử lý', '17/12/2026'],
      en: ['RP-001', 'CD listing does not match description', 'Listing', 'Pending', '17/12/2026'],
      statusColumn: 3,
      tone: 'warning',
    },
    {
      vi: [
        'RP-002',
        'Đánh giá có nội dung không phù hợp',
        'Đánh giá',
        'Đang xem xét',
        '16/12/2026',
      ],
      en: ['RP-002', 'Inappropriate review', 'Review', 'In review', '16/12/2026'],
      statusColumn: 3,
      tone: 'info',
    },
    {
      vi: ['RP-003', 'Hồ sơ nghệ sĩ bị trùng', 'Nghệ sĩ', 'Đã xử lý', '14/12/2026'],
      en: ['RP-003', 'Duplicate artist profile', 'Artist', 'Resolved', '14/12/2026'],
      statusColumn: 3,
      tone: 'success',
    },
    {
      vi: ['RP-004', 'Ảnh tin bán không phù hợp', 'Tin bán', 'Đã từ chối', '12/12/2026'],
      en: ['RP-004', 'Inappropriate listing image', 'Listing', 'Dismissed', '12/12/2026'],
      statusColumn: 3,
      tone: 'error',
    },
  ],
  moderation: [
    {
      vi: ['Bản phát hành Midnight Echoes', 'Release', 'Chờ xem xét', '17/12/2026'],
      en: ['Midnight Echoes release', 'Release', 'Pending review', '17/12/2026'],
      statusColumn: 2,
      tone: 'warning',
    },
    {
      vi: ['Áo tour 2026', 'Merchandise', 'Đang xem xét', '16/12/2026'],
      en: ['2026 tour shirt', 'Merchandise', 'In review', '16/12/2026'],
      statusColumn: 2,
      tone: 'info',
    },
    {
      vi: ['Đánh giá CD phiên bản giới hạn', 'Đánh giá', 'Đã xử lý', '14/12/2026'],
      en: ['Limited edition CD review', 'Review', 'Resolved', '14/12/2026'],
      statusColumn: 2,
      tone: 'success',
    },
  ],
  audit: [
    {
      vi: ['17/12/2026 14:30', 'Admin mẫu', 'Cập nhật nghệ sĩ', 'Artist #ART-014'],
      en: ['17/12/2026 14:30', 'Sample admin', 'Updated artist', 'Artist #ART-014'],
    },
    {
      vi: ['16/12/2026 09:15', 'Admin mẫu', 'Duyệt hồ sơ', 'Application #APP-021'],
      en: ['16/12/2026 09:15', 'Sample admin', 'Approved application', 'Application #APP-021'],
    },
    {
      vi: ['15/12/2026 16:42', 'Admin mẫu', 'Xử lý báo cáo', 'Report #RP-003'],
      en: ['15/12/2026 16:42', 'Sample admin', 'Resolved report', 'Report #RP-003'],
    },
  ],
  notifications: [
    {
      vi: ['Có báo cáo vi phạm mới', 'Chưa đọc', '17/12/2026 14:30'],
      en: ['New violation report', 'Unread', '17/12/2026 14:30'],
      statusColumn: 1,
      tone: 'info',
    },
    {
      vi: ['Hồ sơ nghệ sĩ đang chờ duyệt', 'Chưa đọc', '16/12/2026 09:15'],
      en: ['Artist application awaiting review', 'Unread', '16/12/2026 09:15'],
      statusColumn: 1,
      tone: 'info',
    },
    {
      vi: ['Báo cáo RP-003 đã được xử lý', 'Đã đọc', '15/12/2026 16:42'],
      en: ['Report RP-003 was resolved', 'Read', '15/12/2026 16:42'],
      statusColumn: 1,
      tone: 'success',
    },
  ],
  sessions: [
    {
      vi: ['Chrome trên Windows', 'Web', '17/12/2026 14:30', 'Phiên hiện tại'],
      en: ['Chrome on Windows', 'Web', '17/12/2026 14:30', 'Current session'],
      statusColumn: 3,
      tone: 'success',
    },
    {
      vi: ['Safari trên macOS', 'Web', '15/12/2026 10:20', 'Đang hoạt động'],
      en: ['Safari on macOS', 'Web', '15/12/2026 10:20', 'Active'],
      statusColumn: 3,
      tone: 'info',
    },
    {
      vi: ['Chrome trên Android', 'Web', '10/12/2026 19:45', 'Đã thu hồi'],
      en: ['Chrome on Android', 'Web', '10/12/2026 19:45', 'Revoked'],
      statusColumn: 3,
      tone: 'error',
    },
  ],
};
