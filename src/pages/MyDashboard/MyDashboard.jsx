import { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import DashboardHeader from './components/DashboardHeader.jsx';
import QuickActions from './components/QuickActions.jsx';
import KpiCard from './components/KpiCard.jsx';
import Card, { Legend } from './components/Card.jsx';
import { UpcomingCard, ActivityCard, AnnouncementsCard } from './components/Lists.jsx';
import AreaChart from './charts/AreaChart.jsx';
import BarChart from './charts/BarChart.jsx';
import DonutChart, { ProgressRing } from './charts/DonutChart.jsx';
import Heatmap from './charts/Heatmap.jsx';
import { buildSampleData, formatINR, formatINRCompact } from './data/sampleData.js';
import './MyDashboard.css';

const TICKET_SERIES = [
  { key: 'opened', label: 'Opened', color: 'indigo' },
  { key: 'resolved', label: 'Resolved', color: 'emerald' },
];

export default function MyDashboard() {
  const { profile } = useAuth();
  const data = useMemo(() => buildSampleData(), []);

  const totals = data.ticketsOverTime.reduce(
    (acc, d) => ({ opened: acc.opened + d.opened, resolved: acc.resolved + d.resolved }),
    { opened: 0, resolved: 0 },
  );
  const ticketsAria = `Line chart of tickets opened and resolved over the last 6 months. ${data.ticketsOverTime
    .map((d) => `${d.label}: ${d.opened} opened, ${d.resolved} resolved`)
    .join('; ')}.`;

  const spendMonths = data.travelSpend.filter((d) => d.value > 0);
  const peak = spendMonths.reduce((a, b) => (b.value > a.value ? b : a), spendMonths[0] || { label: '-', value: 0 });
  const spendAria = `Bar chart of travel spend by month in ${data.year}. ${data.travelSpend
    .map((d) => `${d.label}: ${d.value ? formatINR(d.value) : 'none'}`)
    .join('; ')}.`;

  const resTotal = data.resolutionBuckets.reduce((s, b) => s + b.value, 0);
  const resAria = `Donut chart of time to resolution for ${resTotal} tickets: ${data.resolutionBuckets
    .map((b) => `${b.label} ${b.value}`)
    .join(', ')}.`;

  const heatDays = data.heatmap.flat().filter((d) => d.count != null);
  const heatTotal = heatDays.reduce((s, d) => s + d.count, 0);
  const activeDays = heatDays.filter((d) => d.count > 0).length;

  const { done, total } = data.formsCompleted;

  return (
    <div className="md-root">
      <div className="md-container">
        <DashboardHeader name={profile?.name} />
        <div className="md-demo-note" role="note">
          Demonstration dashboard · all figures and activity below are invented sample data, not live employee records.
        </div>

        <QuickActions />

        <section className="md-kpis" aria-label="Key figures">
          {data.kpis.map(({ key, ...k }) => (
            <KpiCard key={key} {...k} />
          ))}
        </section>

        <div className="md-grid">
          <Card
            id="md-tickets"
            className="md-span-8"
            title="My tickets over time"
            subtitle={`Last 6 months: ${totals.opened} opened, ${totals.resolved} resolved`}
            actionTo="/tickets"
            actionLabel="My tickets"
          >
            <Legend items={TICKET_SERIES} />
            <AreaChart data={data.ticketsOverTime} series={TICKET_SERIES} ariaLabel={ticketsAria} />
          </Card>

          <Card id="md-resolution" className="md-span-4" title="Time to resolution" subtitle={`Average ${data.avgResolutionDays} days, ${resTotal} tickets`}>
            <div className="md-donut-block">
              <DonutChart
                segments={data.resolutionBuckets}
                centerValue={`${data.avgResolutionDays}d`}
                centerLabel="average"
                ariaLabel={resAria}
              />
              <Legend items={data.resolutionBuckets} />
            </div>
          </Card>

          <Card
            id="md-travel"
            className="md-span-8"
            title="Travel spend this year"
            subtitle={`${formatINRCompact(data.travelTotal)} across ${spendMonths.length} months, highest in ${peak.label}`}
            actionTo="/travel-requests"
            actionLabel="My trips"
          >
            <BarChart data={data.travelSpend} color="sky" format={formatINRCompact} ariaLabel={spendAria} />
          </Card>

          <Card id="md-forms" className="md-span-4" title="Forms completed" subtitle="Assigned to you this year" actionTo="/my-forms" actionLabel="Open forms">
            <div className="md-donut-block">
              <ProgressRing
                value={done}
                max={total}
                size={140}
                color="indigo"
                label={`${done} of ${total}`}
                ariaLabel={`Progress ring: ${done} of ${total} assigned forms completed, ${Math.round((done / total) * 100)} percent.`}
              />
              <dl className="md-stats">
                <div><dt>Completed</dt><dd>{done}</dd></div>
                <div><dt>Pending</dt><dd>{total - done}</dd></div>
                <div><dt>On time</dt><dd>94%</dd></div>
              </dl>
            </div>
          </Card>

          <Card id="md-heat" className="md-span-5" title="Weekly activity" subtitle={`${heatTotal} actions on ${activeDays} days, last 12 weeks`}>
            <Heatmap
              weeks={data.heatmap}
              ariaLabel={`Heatmap of daily portal activity over the last 12 weeks: ${heatTotal} actions on ${activeDays} active days, mostly on weekdays.`}
            />
          </Card>

          <div className="md-span-7">
            <UpcomingCard items={data.upcoming} />
          </div>

          <div className="md-span-7">
            <ActivityCard items={data.activity} />
          </div>

          <div className="md-span-5">
            <AnnouncementsCard items={data.announcements} />
          </div>
        </div>
      </div>
    </div>
  );
}
