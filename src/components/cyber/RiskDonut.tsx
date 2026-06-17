import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

type Distribution = {
  brute_force: number;
  phishing: number;
  network_anomaly: number;
};

export function RiskDonut({
  score = 0,
  distribution = { brute_force: 0, phishing: 0, network_anomaly: 0 },
}: {
  score?: number;
  distribution?: Distribution;
}) {
  const total =
    distribution.brute_force + distribution.phishing + distribution.network_anomaly;

  const data = [
    { name: "Brute Force", value: distribution.brute_force, color: "#e8622a" },
    { name: "Phishing", value: distribution.phishing, color: "#f5c842" },
    { name: "Reseau", value: distribution.network_anomaly, color: "#60a5fa" },
  ];

  const chartData = total > 0 ? data : [{ name: "Aucun incident", value: 1, color: "#2a2d36" }];

  return (
    <div className="flex items-center gap-6">
      <div className="relative flex-shrink-0">
        <ResponsiveContainer width={100} height={100}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={30}
              outerRadius={46}
              strokeWidth={0}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} opacity={total > 0 ? 0.9 : 0.45} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "#1c1f2a",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 6,
                fontSize: 11,
                fontFamily: "monospace",
              }}
              formatter={(val: number) => [total > 0 ? `${val} incident(s)` : "0 incident"]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="font-mono text-lg font-bold text-ember">{score}</span>
        </div>
      </div>
      <div className="flex flex-col gap-2 flex-1">
        {data.map((item) => {
          const percent = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                  style={{ background: item.color }}
                />
                <span className="text-xs text-muted-foreground">{item.name}</span>
              </div>
              <span
                className="font-mono text-xs font-semibold"
                style={{ color: item.color }}
              >
                {item.value} / {percent}%
              </span>
            </div>
          );
        })}
        <div className="mt-1 pt-2 border-t border-border">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Risque global
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {total === 0 ? "aucune donnee" : `${total} incident(s)`}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-warn to-ember transition-all duration-1000"
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
