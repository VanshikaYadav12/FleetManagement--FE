import * as React from "react"
import { CalendarRangeIcon } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type DateRangePickerProps = {
  value?: DateRange
  onChange: (range: DateRange | undefined) => void
  className?: string
}

function formatDate(value: Date) {
  return value.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export function DateRangePicker({ value, onChange, className }: DateRangePickerProps) {
  const label = React.useMemo(() => {
    if (value?.from && value?.to) {
      return `${formatDate(value.from)} - ${formatDate(value.to)}`
    }

    if (value?.from) {
      return formatDate(value.from)
    }

    return "Pick a date range"
  }, [value])

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-10 w-full justify-start gap-2 border-gray-200 bg-white text-left font-normal",
            !value?.from && "text-muted-foreground",
            className
          )}
        >
          <CalendarRangeIcon className="h-4 w-4" />
          <span className="truncate">{label}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <Calendar
          mode="range"
          numberOfMonths={2}
          selected={value}
          onSelect={onChange}
          defaultMonth={value?.from}
        />
      </PopoverContent>
    </Popover>
  )
}
