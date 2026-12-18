'use client';
import { Badge, Card, DataTable, type Column } from '../ui';

type Order = {
  id: string;
  customer: string;
  status: 'Pending' | 'Completed' | 'Shipped' | 'Cancelled' | 'Processing';
  date: string;
  amount: number;
  address: string;
};
const orders: Order[] = [
  {
    id: 'ORD-001',
    customer: 'John Doe',
    status: 'Pending',
    date: '2025-06-10',
    amount: 80.5,
    address: 'New York, NY',
  },
  {
    id: 'ORD-002',
    customer: 'Jane Smith',
    status: 'Completed',
    date: '2025-06-09',
    amount: 814,
    address: 'Los Angeles, CA',
  },
  {
    id: 'ORD-003',
    customer: 'Bob Johnson',
    status: 'Shipped',
    date: '2025-06-08',
    amount: 407.3,
    address: 'Chicago, IL',
  },
  {
    id: 'ORD-004',
    customer: 'Georgeanna Ramero',
    status: 'Cancelled',
    date: '2025-06-08',
    amount: 1127.1,
    address: 'Saint Albans, NY',
  },
  {
    id: 'ORD-005',
    customer: 'Dalton Paden',
    status: 'Processing',
    date: '2025-06-06',
    amount: 311,
    address: 'Cerritos, CA',
  },
  {
    id: 'ORD-006',
    customer: 'Cami Macha',
    status: 'Pending',
    date: '2025-06-05',
    amount: 213,
    address: 'Farrell, PA',
  },
];
const tone = {
  Pending: 'warning',
  Completed: 'success',
  Shipped: 'info',
  Cancelled: 'error',
  Processing: 'secondary',
} as const;
const columns: Column<Order>[] = [
  { key: 'id', header: 'Order ID', render: (row) => row.id, sortValue: (row) => row.id },
  {
    key: 'customer',
    header: 'Customer',
    render: (row) => row.customer,
    sortValue: (row) => row.customer,
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <Badge tone={tone[row.status]}>{row.status}</Badge>,
    sortValue: (row) => row.status,
  },
  { key: 'date', header: 'Date', render: (row) => row.date, sortValue: (row) => row.date },
  {
    key: 'amount',
    header: 'Amount',
    render: (row) => `$${row.amount.toFixed(2)}`,
    sortValue: (row) => row.amount,
  },
  { key: 'address', header: 'Address', render: (row) => row.address },
];
export function OrdersExample() {
  return (
    <Card title="Orders Table">
      <p style={{ color: '#9baabe', marginBottom: 20 }}>
        Dữ liệu minh họa, chưa kết nối đơn hàng thực tế.
      </p>
      <DataTable
        columns={columns}
        rows={orders}
        rowKey={(row) => row.id}
        searchText={(row) => `${row.id} ${row.customer} ${row.status} ${row.address}`}
      />
    </Card>
  );
}
