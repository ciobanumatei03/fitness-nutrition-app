import { CalendarDays } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function NoDataState() {
  return (
    <Card>
      <CardContent className="text-center py-12">
        <div className="text-muted-foreground">
          <CalendarDays className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No Data Available</h3>
          <p>No nutrition data found for the selected period.</p>
          <p className="text-sm mt-2">
            Try selecting a different time period or start logging your meals.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
