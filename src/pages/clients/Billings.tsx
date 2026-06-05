import { Card } from '@/components/ui/card';

export default function BillingsPage() {
  return (
    <div className="p-6 space-y-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Billings</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex flex-col items-center justify-center py-6">
            <div className="text-lg font-semibold text-gray-700 mb-1">Total Revenue</div>
            <div className="text-2xl font-bold text-green-600">₹1,20,000</div>
          </div>
        </Card>
        <Card>
          <div className="flex flex-col items-center justify-center py-6">
            <div className="text-lg font-semibold text-gray-700 mb-1">Total Pending Payments</div>
            <div className="text-2xl font-bold text-yellow-600">₹35,000</div>
          </div>
        </Card>
        <Card>
          <div className="flex flex-col items-center justify-center py-6">
            <div className="text-lg font-semibold text-gray-700 mb-1">Paid Invoices</div>
            <div className="text-2xl font-bold text-blue-600">18</div>
          </div>
        </Card>
        <Card>
          <div className="flex flex-col items-center justify-center py-6">
            <div className="text-lg font-semibold text-gray-700 mb-1">Overdue Invoices</div>
            <div className="text-2xl font-bold text-red-600">2</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
