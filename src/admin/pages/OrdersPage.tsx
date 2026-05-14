import React from 'react';
import AdminTable from '../components/AdminTable';
import { orders } from '../data/mockData';

const OrdersPage: React.FC = () => {
  const columns = [
    { header: 'Order ID', accessor: 'id' },
    { header: 'Restaurant', accessor: 'restaurantName' },
    { header: 'Customer', accessor: 'customerName' },
    { header: 'Amount', accessor: (item: any) => `$${item.amount.toFixed(2)}` },
    { header: 'Status', accessor: 'orderStatus' },
  ];
  return (
    <div className="space-y-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
      <AdminTable columns={columns} data={orders} />
    </div>
  );
};

export default OrdersPage;
