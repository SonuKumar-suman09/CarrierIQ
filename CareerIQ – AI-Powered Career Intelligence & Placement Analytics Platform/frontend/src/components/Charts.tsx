import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  DoughnutController,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

import type { DashboardOverview } from '@/api/client';
import { EmptyState } from '@/components/AsyncStates';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend, DoughnutController, Filler);

type ChartsProps = {
  metrics?: DashboardOverview | null;
};

export function Charts({ metrics }: ChartsProps) {
  if (!metrics) {
    return <EmptyState title="No chart data" message="Charts will update automatically when analytics are available." />;
  }

  const skillData = {
    labels: metrics.top_skills.map((item) => item.name),
    datasets: [
      {
        label: 'Students',
        data: metrics.top_skills.map((item) => item.value),
        backgroundColor: ['#22b8a2', '#3fd9c1', '#ff8c57', '#5b8def', '#a78bfa'],
        borderRadius: 18,
      },
    ],
  };

  const companyData = {
    labels: metrics.top_companies.map((item) => item.name),
    datasets: [
      {
        label: 'Eligibility',
        data: metrics.top_companies.map((item) => item.value),
        borderColor: '#22b8a2',
        backgroundColor: 'rgba(34, 184, 162, 0.18)',
        tension: 0.35,
        fill: true,
      },
    ],
  };

  const readinessData = {
    labels: metrics.placement_trend.map((item) => item.month),
    datasets: [
      {
        label: 'Readiness trend',
        data: metrics.placement_trend.map((item) => item.placement_percentage),
        borderColor: '#ff8c57',
        backgroundColor: 'rgba(255, 140, 87, 0.2)',
        tension: 0.35,
      },
    ],
  };

  const packageData = {
    labels: metrics.package_distribution.map((item) => item.bucket),
    datasets: [
      {
        label: 'Companies',
        data: metrics.package_distribution.map((item) => item.count),
        backgroundColor: ['#22b8a2', '#3fd9c1', '#ff8c57', '#5b8def'],
        borderWidth: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148,163,184,0.12)' } },
      y: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148,163,184,0.12)' }, suggestedMax: 100 },
    },
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/60 p-5">
        <h3 className="mb-4 text-lg font-medium text-white">Skill distribution</h3>
        <div className="h-72 sm:h-80">
        <Bar
          data={skillData}
          options={chartOptions}
        />
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/60 p-5">
        <h3 className="mb-4 text-lg font-medium text-white">Company readiness</h3>
        <div className="h-72 sm:h-80">
        <Line
          data={companyData}
          options={chartOptions}
        />
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/60 p-5">
        <h3 className="mb-4 text-lg font-medium text-white">Placement trend</h3>
        <div className="h-72 sm:h-80">
        <Line
          data={readinessData}
          options={chartOptions}
        />
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/60 p-5">
        <h3 className="mb-4 text-lg font-medium text-white">Package distribution</h3>
        <div className="h-72 sm:h-80">
        <Doughnut
          data={packageData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
          }}
        />
        </div>
      </div>
    </div>
  );
}
