import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const recentJobs = [
  { id: 'JC-1234', client: 'John Smith', vehicle: 'MH-12-AB-1234', workshop: 'QuickFix Motors', city: 'Mumbai', status: 'Pickup Pending', date: '2026-04-05' },
  { id: 'JC-1235', client: 'Sarah Johnson', vehicle: 'DL-01-CD-5678', workshop: 'Auto Care Hub', city: 'Delhi', status: 'In Progress', date: '2026-04-04' },
  { id: 'JC-1236', client: 'Mike Williams', vehicle: 'KA-03-EF-9012', workshop: 'Pro Mechanics', city: 'Bangalore', status: 'Services In Progress', date: '2026-04-04' },
  { id: 'JC-1237', client: 'Emily Brown', vehicle: 'TN-09-GH-3456', workshop: 'Elite Service Center', city: 'Chennai', status: 'Completed', date: '2026-04-03' },
  { id: 'JC-1238', client: 'David Lee', vehicle: 'GJ-01-IJ-7890', workshop: 'City Auto Works', city: 'Ahmedabad', status: 'Ready for Delivery', date: '2026-04-03' },
];

export const getStatusBadge = (status: string) => {
  switch (status) {
    case 'Pickup Pending':
      return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 font-medium border-0 shadow-none">Pickup Pending</Badge>;
    case 'In Progress':
      return <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 font-medium border-0 shadow-none">In Progress</Badge>;
    case 'Services In Progress':
      return <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 font-medium border-0 shadow-none">Services In Progress</Badge>;
    case 'Completed':
      return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 font-medium border-0 shadow-none">Completed</Badge>;
    case 'Ready for Delivery':
      return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 font-medium border-0 shadow-none">Ready for Delivery</Badge>;
    default:
      return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 font-medium border-0 shadow-none">{status}</Badge>;
  }
};

export function RecentJobsTable() {
  return (
    <Card className="shadow-sm border-gray-100 rounded-xl">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold text-gray-800">Recent Job Cards</CardTitle>
        <button type="button" className="text-xs text-[#4f00ff] font-medium hover:underline">View All</button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-b-gray-100 hover:bg-transparent">
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">JOB CARD ID</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">CLIENT</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">VEHICLE NO.</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">WORKSHOP</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">CITY</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">STATUS</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">DATE</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentJobs.map((job) => (
              <TableRow key={job.id} className="border-b-gray-50 hover:bg-gray-50/50">
                <TableCell className="font-medium text-sm text-gray-900">{job.id}</TableCell>
                <TableCell className="text-sm text-gray-600">{job.client}</TableCell>
                <TableCell className="text-sm text-gray-600">{job.vehicle}</TableCell>
                <TableCell className="text-sm text-gray-600">{job.workshop}</TableCell>
                <TableCell className="text-sm text-gray-600">{job.city}</TableCell>
                <TableCell>{getStatusBadge(job.status)}</TableCell>
                <TableCell className="text-sm text-gray-600 text-right">{job.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
