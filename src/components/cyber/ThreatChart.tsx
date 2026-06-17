import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { h: "14h", brute: 2, phishing: 1, network: 3 },
  { h: "15h", brute: 1, phishing: 2, network: 1 },
  { h: "16h", brute: 4, phishing: 3, network: 2 },
  { h: "17h", brute: 3, phishing: 1, network: 4 },
  { h: "18h", brute: 5, phishing: 2, network: 2 },
  { h: "19h", brute: 6, phishing: 4, network: 3 },
  { h: "20h", brute: 4, phishing: 3, network: 5 },
  { h: "21h", brute: 7, phishing: 2, network: 6 },
  { h: "22h", brute: 9, phishing: 5, network: 4 },
  { h: "23h", brute: 11, phishing: 6, network: 7 },
  { h: "00h", brute: 8, phishing: 4, network: 9 },
  { h: "01h", brute: 13, phishing: 7, network: 8 },
  { h: "02h", brute: 15, phishing: 9, network: 11 },
];

export function ThreatChart({ active = true }: { active?: boolean }) {
  if (!active) {
    return (
      <div className="flex h-[140px] items-center justify-center rounded-md border border-dashed border-border bg-background/30 px-4 text-center">
        <div>
          <p className="font-mono text-xs text-muted-foreground">
            Aucune activite detectee pour le moment.
          </p>
          <p className="mt-1 text-xs text-muted-foreground/60">
            Generez un incident pour alimenter le tableau de bord.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={140}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="gBrute" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#e8622a" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#e8622a" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gPhish" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f5c842" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#f5c842" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gNet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis
          dataKey="h"
          tick={{ fill: "#555b6e", fontSize: 10, fontFamily: "monospace" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#555b6e", fontSize: 10, fontFamily: "monospace" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "#1c1f2a",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 6,
            fontSize: 11,
            fontFamily: "monospace",
          }}
          labelStyle={{ color: "#8b909e" }}
          itemStyle={{ color: "#e8e9ec" }}
        />
        <Area
          type="monotone"
          dataKey="brute"
          name="Brute Force"
          stroke="#e8622a"
          strokeWidth={2}
          fill="url(#gBrute)"
          dot={false}
        />
        <Area
          type="monotone"
          dataKey="phishing"
          name="Phishing"
          stroke="#f5c842"
          strokeWidth={1.5}
          fill="url(#gPhish)"
          dot={false}
        />
        <Area
          type="monotone"
          dataKey="network"
          name="Reseau"
          stroke="#60a5fa"
          strokeWidth={1.5}
          fill="url(#gNet)"
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
