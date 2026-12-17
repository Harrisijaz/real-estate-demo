"use client";

import { Bar, BarChart, LabelList, Rectangle, ResponsiveContainer, Tooltip, XAxis, YAxis, type BarShapeProps } from "recharts";
import { SOURCE_COLORS } from "@/components/ui/badge";
import { SOURCES, type Lead, type Source } from "@/lib/types";

type Row = { source: Source; count: number; share: number };

function ChartTooltip({ active, payload }: { active?: boolean; payload?: readonly { payload?: Row }[] }) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-[13px] shadow-lift">
      <span className="font-medium">{row.source}</span>
      <span className="block text-muted">
        {row.count} {row.count === 1 ? "lead" : "leads"}, {row.share}% of total
      </span>
    </div>
  );
}

function SourceBar(props: BarShapeProps) {
  const row = props.payload as Row;
  return <Rectangle {...props} radius={[0, 4, 4, 0]} fill={SOURCE_COLORS[row.source]} />;
}

export function SourceChart({ leads }: { leads: Lead[] }) {
  const rows: Row[] = SOURCES.map((source) => {
    const count = leads.filter((l) => l.source === source).length;
    return { source, count, share: leads.length ? Math.round((count / leads.length) * 100) : 0 };
  });
  const summary = rows.map((r) => `${r.source} ${r.count}`).join(", ");

  return (
    <div role="img" aria-label={`Leads by source: ${summary}`} className="h-36">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 300, height: 144 }}>
        <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 32, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <XAxis type="number" hide domain={[0, "dataMax"]} />
          <YAxis
            type="category"
            dataKey="source"
            axisLine={false}
            tickLine={false}
            width={82}
            tick={{ fill: "var(--muted)", fontSize: 13 }}
          />
          <Tooltip cursor={{ fill: "var(--surface-2)" }} content={ChartTooltip} />
          <Bar dataKey="count" barSize={16} shape={SourceBar} animationDuration={600}>
            <LabelList dataKey="count" position="right" offset={8} fill="var(--fg)" fontSize={13} fontWeight={600} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
