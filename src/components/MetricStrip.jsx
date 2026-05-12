import { Activity, AlertTriangle, CircleCheckBig, Layers3 } from "lucide-react";
import { formatMetric } from "../utils/formatters";

function MetricStrip({ summary, visibleCount }) {
  const metrics = [
    {
      label: "Visible Tickets",
      value: visibleCount,
      note: `${summary.totalTasks} total`,
      Icon: Layers3,
    },
    {
      label: "In Flight",
      value: summary.inFlight,
      note: `${summary.openStoryPoints} open points`,
      Icon: Activity,
    },
    {
      label: "Blocked",
      value: summary.blocked,
      note: "Requires intervention",
      Icon: AlertTriangle,
    },
    {
      label: "Average Cycle",
      value: formatMetric(summary.averageCycleDays, "d"),
      note: `${summary.shipped} shipped`,
      Icon: CircleCheckBig,
    },
  ];

  return (
    <section className="metric-strip" aria-label="Delivery metrics">
      {metrics.map(({ Icon, label, note, value }) => (
        <article className="metric-tile" key={label}>
          <div className="metric-tile__icon">
            <Icon size={18} />
          </div>
          <div>
            <p className="metric-tile__label">{label}</p>
            <div className="metric-tile__value">{value}</div>
            <p className="metric-tile__note">{note}</p>
          </div>
        </article>
      ))}
    </section>
  );
}

export default MetricStrip;
