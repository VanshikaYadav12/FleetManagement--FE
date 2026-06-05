import { Download } from 'lucide-react';

const STATIC_LISTINGS = [
  {
    invoiceNumber: 'INV-2024-003',
    fleetName: 'Zomato Delivery Fleet NCR',
    workshopName: 'AutoFix Workshop',
    vehicleNumber: 'MH66UU9999',
    serviceType: 'Engine Oil Change',
    invoiceDate: '2024-05-01',
    dueDate: '2024-05-10',
    paymentStatus: 'Paid',
    taxAmount: 1200,
    discountApplied: 500,
    finalAmount: 13500,
    pdfUrl: '#',
  },
  {
    invoiceNumber: 'INV-2024-004',
    fleetName: 'Swiggy Fleet',
    workshopName: 'Speedy Motors',
    vehicleNumber: 'MH12AB1234',
    serviceType: 'Tyre Replacement',
    invoiceDate: '2024-05-03',
    dueDate: '2024-05-12',
    paymentStatus: 'Pending',
    taxAmount: 800,
    discountApplied: 0,
    finalAmount: 9800,
    pdfUrl: '#',
  },
];

export default function ReportsPage() {
  return (
    <div className="p-6 space-y-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Reports</h1>
      <div className="mt-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Listings</h2>
        <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
          <table className="w-full text-sm min-w-275">
            <thead>
              <tr className="border-b border-gray-100 bg-[#F8F9FA]">
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Invoice Number</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Fleet Name</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Workshop Name</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Vehicle Number</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Service Type</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Invoice Date</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Due Date</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Payment Status</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tax Amount</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Discount Applied</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Final Amount</th>
                <th className="text-center px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Download PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {STATIC_LISTINGS.map((row) => (
                <tr key={row.invoiceNumber} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-6 py-4 font-mono text-gray-900">{row.invoiceNumber}</td>
                  <td className="px-6 py-4 text-gray-700">{row.fleetName}</td>
                  <td className="px-6 py-4 text-gray-700">{row.workshopName}</td>
                  <td className="px-6 py-4 font-mono text-gray-800">{row.vehicleNumber}</td>
                  <td className="px-6 py-4 text-gray-700">{row.serviceType}</td>
                  <td className="px-6 py-4 text-gray-600">{row.invoiceDate}</td>
                  <td className="px-6 py-4 text-gray-600">{row.dueDate}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : row.paymentStatus === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>{row.paymentStatus}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-700">₹{row.taxAmount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-gray-700">₹{row.discountApplied.toLocaleString()}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">₹{row.finalAmount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-center">
                    <a href={row.pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium transition">
                      <Download className="h-4 w-4" /> PDF
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
