import {
  PieChart, Pie, BarChart, Bar, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function ChartCard({
  title,
  type,
  data,
  currency,
  colors,
  renderDetails
}: {
  title: string;
  type: "pie" | "bar";
  data: any[];
  currency: string;
  colors: string[];
  renderDetails: () => React.ReactNode;
}) {
  return (
    <Card className="mb-6 border-none shadow-lg">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>

      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
        <div>
          {type === "pie" && (
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={index} fill={colors[index % colors.length]} />
                ))}
              </Pie>

              <Tooltip
                formatter={(value: number) => `${value.toFixed(2)}${currency}`}
              />
            </PieChart>
          )}

          {type === "bar" && (
            <BarChart data={data}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value: number) => `${value.toFixed(2)}${currency}`}
              />
              <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={index} fill={colors[index % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          )}
          </div>
        </ResponsiveContainer>

        <div className="mt-4 space-y-2">
          {renderDetails()}
        </div>
      </CardContent>
    </Card>
  );
}
