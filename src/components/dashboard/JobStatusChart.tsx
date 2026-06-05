import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const pieData = [
  { name: 'In Progress', value: 55, color: '#F97316' }, // Orange
  { name: 'In Inspection', value: 40, color: '#3B82F6' }, // Blue
  { name: 'Pickup Pending', value: 25, color: '#EAB308' }, // Yellow
  { name: 'Delivery Pending', value: 15, color: '#D946EF' }, // Purple
  { name: 'Completed', value: 180, color: '#10B981' }, // Green
];

// Custom legend layout items based on screenshot order
const legendItems = [
  { name: 'Pickup Pending', value: 25, color: '#EAB308' },
  { name: 'In Inspection', value: 40, color: '#3B82F6' },
  { name: 'In Progress', value: 55, color: '#F97316' },
  { name: 'Completed', value: 180, color: '#10B981' },
  { name: 'Delivery Pending', value: 15, color: '#D946EF' },
];

export function JobStatusChart() {
  return (
    <Card className="shadow-sm border-gray-100 rounded-xl h-[420px] flex flex-col">
      <CardHeader className="pb-0 pt-5 px-6">
        <CardTitle className="text-[15px] font-semibold text-gray-800">Job Status Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 items-center justify-between p-6">
        <div className="w-full flex-1 min-h-0 relative -mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={105}
                innerRadius={0}
                dataKey="value"
                stroke="none"
                labelLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
                label={({ cx, cy, midAngle, innerRadius, outerRadius, name, index }) => {
                  const RADIAN = Math.PI / 180;
                  const radius = 20 + innerRadius + (outerRadius - innerRadius);
                  const midA = midAngle || 0;
                  const x = cx + radius * Math.cos(-midA * RADIAN);
                  const y = cy + radius * Math.sin(-midA * RADIAN);
                  
                  return (
                    <text 
                      x={x} 
                      y={y} 
                      fill={pieData[index].color} 
                      textAnchor={x > cx ? 'start' : 'end'} 
                      dominantBaseline="central"
                      fontSize={13}
                      fontWeight={500}
                    >
                      {name}
                    </text>
                  );
                }}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        {/* Custom Legend exactly as screenshot */}
        <div className="w-full mt-4 flex flex-col items-center justify-center gap-3">
          <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-3">
            {legendItems.slice(0, 4).map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></div>
                <span className="text-[13px] text-gray-600 font-medium">
                  {entry.name}: {entry.value}
                </span>
              </div>
            ))}
          </div>
          <div className="flex justify-center items-center gap-x-6">
            {legendItems.slice(4).map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></div>
                <span className="text-[13px] text-gray-600 font-medium">
                  {entry.name}: {entry.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
