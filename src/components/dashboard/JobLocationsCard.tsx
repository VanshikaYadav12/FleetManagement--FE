import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin } from "lucide-react";

export function JobLocationsCard() {
  return (
    <Card className="shadow-sm border-gray-100 rounded-xl h-[420px] flex flex-col">
      <CardHeader className="pb-0 pt-5 px-6">
        <CardTitle className="text-[15px] font-semibold text-gray-800">Job Locations</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-6 flex flex-col">
        <div className="w-full flex-1 bg-[#F4F5F7] rounded-lg flex flex-col items-center justify-center text-center">
          <MapPin className="w-6 h-6 text-[#0EA5E9] mb-3" />
          <h4 className="text-[13px] font-semibold text-gray-500 tracking-wide">Map with job locations</h4>
          <p className="text-[11px] text-gray-400 mt-1">Interactive map showing active jobs</p>
        </div>
      </CardContent>
    </Card>
  );
}
