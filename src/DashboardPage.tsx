import { useEffect, useState } from 'react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { Users, TrendingUp, Activity, Award, Package, UserPlus, RefreshCw } from 'lucide-react'

import api from './api'

type DashboardMetrics = {
  role: string
  // Customer fields
  healthProgress?: { date: string; weight: number; bmi: number; bodyFat: number; muscleRate: number }[]
  latestRecord?: { weight: number; bmi: number; bodyFat: number; muscleRate: number; idealWeight: number; height: number } | null
  weightProgress?: number
  bmiStatus?: string
  totalCheckups?: number
  // Admin / associate fields
  networkSize?: number
  associates?: number
  customers?: number
  activeChallenges?: number
  totalProducts?: number
  recentJoiners?: number
  roleDistribution?: { name: string; value: number; fill: string }[]
  checkupsByMonth?: { month: string; count: number }[]
  totalUsers?: number
}

function StatCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className={`rounded-2xl border bg-white p-5 dark:bg-slate-900 ${color}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-1 text-3xl font-bold">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
        </div>
        <div className="rounded-xl p-3 opacity-80">{icon}</div>
      </div>
    </div>
  )
}

function ProgressBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-slate-500">{value} / {max}</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

const CHART_COLORS = {
  indigo: '#6366f1',
  emerald: '#10b981',
  violet: '#8b5cf6',
  amber: '#f59e0b',
  rose: '#f43f5e',
}

export default function DashboardPage({ user }: { user: { name: string; role: string; coachNo: string } }) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const h = { Authorization: `Bearer ${localStorage.getItem('token')}` }

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/dashboard/metrics')
      setMetrics(res.data)
    } catch {
      setMetrics(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-slate-400">
        <Activity className="animate-pulse" size={36} />
        <p className="text-sm">Loading your dashboard…</p>
      </div>
    </div>
  )

  if (!metrics) return <p className="text-center text-slate-500 py-12">Unable to load metrics.</p>

  // ─── Customer View ────────────────────────────────────────────────
  if (metrics.role === 'customer') {
    const lr = metrics.latestRecord
    const bmiPct = lr ? Math.min(100, Math.round((lr.bmi / 40) * 100)) : 0
    const bodyFatPct = lr ? Math.min(100, lr.bodyFat) : 0
    const muscleRatePct = lr ? Math.min(100, lr.muscleRate) : 0
    const idealWeightGap = lr ? Math.abs(lr.weight - lr.idealWeight) : 0

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user.name} 👋</h1>
            <p className="mt-1 text-sm text-slate-500">Here's your personal health overview.</p>
          </div>
          <button onClick={load} className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-900/40 dark:text-indigo-300">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {/* KPI cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={<Activity size={22} className="text-indigo-600" />} label="Total Checkups" value={metrics.totalCheckups ?? 0} sub="Health records logged" color="border-indigo-100 dark:border-indigo-900/50" />
          <StatCard icon={<TrendingUp size={22} className="text-emerald-600" />} label="BMI Status" value={metrics.bmiStatus ?? 'N/A'} sub={lr ? `BMI: ${lr.bmi}` : ''} color="border-emerald-100 dark:border-emerald-900/50" />
          <StatCard icon={<Award size={22} className="text-violet-600" />} label="Weight Progress" value={`${Math.abs(metrics.weightProgress ?? 0)}%`} sub={(metrics.weightProgress ?? 0) > 0 ? 'Weight reduced' : 'Since first checkup'} color="border-violet-100 dark:border-violet-900/50" />
          <StatCard icon={<Users size={22} className="text-amber-600" />} label="Current Weight" value={lr ? `${lr.weight} kg` : 'N/A'} sub={lr ? `Ideal: ${lr.idealWeight} kg` : ''} color="border-amber-100 dark:border-amber-900/50" />
        </div>

        {/* Progress bars */}
        {lr && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-5 font-bold">Body Composition Progress</h2>
            <div className="space-y-5">
              <ProgressBar label="BMI" value={lr.bmi} max={40} color="bg-indigo-500" />
              <ProgressBar label="Body Fat %" value={lr.bodyFat} max={40} color="bg-rose-500" />
              <ProgressBar label="Muscle Rate %" value={lr.muscleRate} max={60} color="bg-emerald-500" />
              <ProgressBar label={`Weight vs Ideal (gap: ${idealWeightGap.toFixed(1)} kg)`} value={Math.max(0, lr.idealWeight - Math.abs(lr.weight - lr.idealWeight))} max={lr.idealWeight} color="bg-amber-500" />
            </div>
          </div>
        )}

        {/* Health chart */}
        {(metrics.healthProgress?.length ?? 0) > 0 ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 font-bold">Weight & BMI Over Time</h2>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={metrics.healthProgress}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="weight" stroke={CHART_COLORS.indigo} strokeWidth={2} dot={{ r: 4 }} name="Weight (kg)" />
                  <Line type="monotone" dataKey="bmi" stroke={CHART_COLORS.emerald} strokeWidth={2} dot={{ r: 4 }} name="BMI" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 font-bold">Body Fat & Muscle Rate Over Time</h2>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={metrics.healthProgress}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="bodyFat" stroke={CHART_COLORS.rose} strokeWidth={2} dot={{ r: 4 }} name="Body Fat %" />
                  <Line type="monotone" dataKey="muscleRate" stroke={CHART_COLORS.violet} strokeWidth={2} dot={{ r: 4 }} name="Muscle Rate %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center dark:border-slate-700 dark:bg-slate-900/50">
            <Activity size={36} className="mx-auto mb-3 text-slate-400" />
            <p className="font-semibold text-slate-600 dark:text-slate-300">No health records yet</p>
            <p className="mt-1 text-sm text-slate-500">Add your first checkup using the "Personal health information" section.</p>
          </div>
        )}
      </div>
    )
  }

  // ─── Admin / Associate View ───────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Overview — Coach #{user.coachNo}</h1>
          <p className="mt-1 text-sm text-slate-500">Your network performance at a glance.</p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-900/40 dark:text-indigo-300">
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Users size={22} className="text-indigo-600" />} label="Total Downline" value={metrics.networkSize ?? 0} sub={`${metrics.associates} associates · ${metrics.customers} customers`} color="border-indigo-100 dark:border-indigo-900/50" />
        <StatCard icon={<UserPlus size={22} className="text-emerald-600" />} label="New This Month" value={metrics.recentJoiners ?? 0} sub="Joined last 30 days" color="border-emerald-100 dark:border-emerald-900/50" />
        <StatCard icon={<Award size={22} className="text-violet-600" />} label="Active Challenges" value={metrics.activeChallenges ?? 0} sub="Health challenges running" color="border-violet-100 dark:border-violet-900/50" />
        {metrics.role === 'admin'
          ? <StatCard icon={<Package size={22} className="text-amber-600" />} label="Total Products" value={metrics.totalProducts ?? 0} sub={`${metrics.totalUsers ?? 0} total users`} color="border-amber-100 dark:border-amber-900/50" />
          : <StatCard icon={<Activity size={22} className="text-amber-600" />} label="Customers" value={metrics.customers ?? 0} sub="In your downline" color="border-amber-100 dark:border-amber-900/50" />
        }
      </div>

      {/* Network progress bars */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-5 font-bold">Network Composition</h2>
        <div className="space-y-5">
          <ProgressBar label="Associates" value={metrics.associates ?? 0} max={Math.max(1, metrics.networkSize ?? 1)} color="bg-indigo-500" />
          <ProgressBar label="Customers" value={metrics.customers ?? 0} max={Math.max(1, metrics.networkSize ?? 1)} color="bg-emerald-500" />
          <ProgressBar label="Active Challenges" value={metrics.activeChallenges ?? 0} max={Math.max(1, metrics.activeChallenges ?? 1)} color="bg-violet-500" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pie: role distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 font-bold">Network Breakdown</h2>
          {(metrics.roleDistribution?.every(r => r.value === 0)) ? (
            <p className="py-8 text-center text-sm text-slate-500">No downline members yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={metrics.roleDistribution} cx="50%" cy="50%" outerRadius={90} dataKey="value" nameKey="name" label={(props: any) => `${props.name ?? ''} ${((props.percent ?? 0) * 100).toFixed(0)}%`} labelLine={false}>
                  {metrics.roleDistribution?.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Bar: checkups per month */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 font-bold">Health Checkups (Last 6 Months)</h2>
          {(metrics.checkupsByMonth?.length ?? 0) === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No checkup records for your network yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={metrics.checkupsByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill={CHART_COLORS.indigo} radius={[6, 6, 0, 0]} name="Checkups" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Admin-only: totals banner */}
      {metrics.role === 'admin' && (
        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-violet-50 p-6 dark:border-indigo-900 dark:from-indigo-950/40 dark:to-violet-950/40">
          <h2 className="mb-3 font-bold text-indigo-800 dark:text-indigo-300">Platform Summary (Admin Only)</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Total Users', value: metrics.totalUsers ?? 0 },
              { label: 'Total Products', value: metrics.totalProducts ?? 0 },
              { label: 'Network Size', value: metrics.networkSize ?? 0 },
              { label: 'Active Challenges', value: metrics.activeChallenges ?? 0 },
            ].map(item => (
              <div key={item.label} className="text-center">
                <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{item.value}</p>
                <p className="text-xs text-slate-500">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
