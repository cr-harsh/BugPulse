import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Matches the severity-badge colors in global.css
const SEVERITY_COLORS = {
  low: "#3ecf8e",
  medium: "#e2b341",
  high: "#ff9a5c",
  critical: "#f0616d",
};

const SEVERITY_ORDER = ["low", "medium", "high", "critical"];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="chart-tooltip">
      <span
        className="chart-tooltip-label"
        style={{ textTransform: "capitalize" }}
      >
        {name}
      </span>
      <span className="chart-tooltip-value">
        {value} issue{value === 1 ? "" : "s"}
      </span>
    </div>
  );
};

const SeverityDistributionChart = ({ data }) => {
  // Backend returns [{ _id: 'low', count: 3 }, ...] — reshape + sort into a fixed order
  const chartData = SEVERITY_ORDER.map((severity) => {
    const match = data?.find((d) => d._id === severity);
    return { name: severity, value: match ? match.count : 0 };
  }).filter((d) => d.value > 0);

  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  if (chartData.length === 0) {
    return (
      <p className="section-desc">No issues to break down by severity yet.</p>
    );
  }

  return (
    <div className="donut-chart-wrapper">
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={58}
            outerRadius={86}
            paddingAngle={3}
          >
            {chartData.map((entry) => (
              <Cell
                key={entry.name}
                fill={SEVERITY_COLORS[entry.name]}
                stroke="#0f1117"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={30}
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span
                style={{
                  color: "#9aa3b4",
                  fontSize: "0.8rem",
                  textTransform: "capitalize",
                }}
              >
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="donut-center-label">
        <span className="donut-center-value">{total}</span>
        <span className="donut-center-caption">
          {total === 1 ? "issue" : "issues"}
        </span>
      </div>
    </div>
  );
};

export default SeverityDistributionChart;
