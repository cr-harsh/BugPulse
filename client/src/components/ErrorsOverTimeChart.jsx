import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// Formats a 'YYYY-MM-DD' string into a short label like "Jul 26"
const formatDateLabel = (dateStr) => {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip-label">{formatDateLabel(label)}</span>
      <span className="chart-tooltip-value">
        {payload[0].value} error{payload[0].value === 1 ? '' : 's'}
      </span>
    </div>
  );
};

const ErrorsOverTimeChart = ({ data }) => {
  const hasData = data && data.length > 0;

  if (!hasData) {
    return <p className="section-desc">No error events recorded yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="errorsGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#58a6ff" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#58a6ff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#2d333b" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="_id"
          tickFormatter={formatDateLabel}
          stroke="#6e7681"
          tick={{ fontSize: 11, fill: '#8b949e' }}
          axisLine={{ stroke: '#2d333b' }}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          stroke="#6e7681"
          tick={{ fontSize: 11, fill: '#8b949e' }}
          axisLine={false}
          tickLine={false}
          width={30}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#3d4450', strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#58a6ff"
          strokeWidth={2}
          fill="url(#errorsGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default ErrorsOverTimeChart;
