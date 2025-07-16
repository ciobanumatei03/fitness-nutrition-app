import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function FoodsTab({ data }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Most Frequent Foods</CardTitle>
            <CardDescription>
              Foods you&apos;ve logged most often in this period
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.topFoods.slice(0, 8).map((food, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium truncate">
                    {food.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {food.count} times ({food.percentage}%)
                    </span>
                    <div className="w-16 bg-gray-200 h-2 rounded-full">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{
                          width: `${Math.min(
                            100,
                            parseFloat(food.percentage) * 2
                          )}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Meal Patterns</CardTitle>
            <CardDescription>
              Which meals you log most consistently
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.mealPatterns.map((pattern, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium capitalize">
                    {pattern.mealType}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {pattern.count} times ({pattern.percentage}%)
                    </span>
                    <div className="w-16 bg-gray-200 h-2 rounded-full">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{
                          width: `${Math.min(
                            100,
                            parseFloat(pattern.percentage)
                          )}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
