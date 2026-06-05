import { Database } from "lucide-react";

interface EmptyStateProps {
  message?: string;
  description?: string;
}

/** Renders when the grid has no rows after filtering. */
export function EmptyState({
  message = "No records found",
  description = "Try adjusting your search or filter criteria.",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-52 text-gray-400 gap-3 py-10">
      <Database className="h-12 w-12 opacity-30" />
      <p className="text-sm font-semibold text-gray-500">{message}</p>
      <p className="text-xs text-gray-400">{description}</p>
    </div>
  );
}
