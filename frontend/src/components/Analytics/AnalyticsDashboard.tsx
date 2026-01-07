import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Calendar, Loader2 } from 'lucide-react';
import { analyticsApi } from '../../services/api';
import type { AnalyticsData, DailyHeatmapData } from '../../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const EMOTION_COLORS: Record<string, string> = {
  happy: '#FFD59A',
  sad: '#B8C5E6',
  angry: '#FFB5B5',
  relaxed: '#B8E6C4',
  anxious: '#D4B8E6',
  excited: '#FFCBA8',
  melancholic: '#C4C4D8',
  motivated: '#A8E6CF',
  peaceful: '#C5E8F0',
  stressed: '#FFB8B8',
  nostalgic: '#FFE4B5',
  focused: '#B8D4E6',
  sleepy: '#9DB5E6',
  curious: '#F0B27A',
  romantic: '#F78FB3',
  celebratory: '#FFD700',
  grateful: '#A8E6CF',
  creative: '#C39BD3',
  lonely: '#85929E',
  energetic: '#F9E79F',
  bored: '#BDC3C7',
  hopeful: '#82E0AA',
};

export function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [heatmap, setHeatmap] = useState<DailyHeatmapData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [analyticsData, heatmapData] = await Promise.all([
        analyticsApi.monthly(6),
        analyticsApi.heatmap(30),
      ]);
      setAnalytics(analyticsData);
      setHeatmap(heatmapData);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-accent-lavender" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-20">
        <BarChart3 className="w-16 h-16 text-accent-lavender/40 mx-auto mb-4" />
        <h3 className="text-xl font-medium text-elegant-slate">No data yet</h3>
        <p className="text-elegant-silver mt-2">
          Start tracking your emotions to see analytics!
        </p>
      </div>
    );
  }

  // Prepare pie chart data
  const pieData = Object.entries(analytics.emotion_totals || {}).map(([emotion, count]) => ({
    name: emotion,
    value: count,
    color: EMOTION_COLORS[emotion] || '#D4B8E6',
  }));

  // Prepare bar chart data
  const barData = analytics.monthly_data?.map((month) => ({
    month: month.month_name,
    total: month.total,
    dominant: month.dominant_emotion,
  })) || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-lavender to-accent-mauve mb-4 shadow-elegant"
        >
          <BarChart3 className="w-8 h-8 text-white" />
        </motion.div>
        <h1 className="text-3xl font-display font-semibold text-elegant-charcoal">Emotion Analytics</h1>
        <p className="text-elegant-silver mt-2">Track your emotional patterns over time</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-xl border border-accent-lavender/15 rounded-xl p-6 shadow-soft"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-pastel-lavender/50">
              <Calendar className="w-6 h-6 text-accent-lavender" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-elegant-charcoal">{analytics.total_entries}</p>
              <p className="text-sm text-elegant-silver">Total Entries</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-xl border border-accent-lavender/15 rounded-xl p-6 shadow-soft"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-pastel-sage/50">
              <TrendingUp className="w-6 h-6 text-accent-sage" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-elegant-charcoal capitalize">
                {analytics.most_common_emotion}
              </p>
              <p className="text-sm text-elegant-silver">Most Common</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/80 backdrop-blur-xl border border-accent-lavender/15 rounded-xl p-6 shadow-soft"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-pastel-rose/50">
              <BarChart3 className="w-6 h-6 text-accent-rose" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-elegant-charcoal">
                {Object.keys(analytics.emotion_totals || {}).length}
              </p>
              <p className="text-sm text-elegant-silver">Unique Emotions</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/80 backdrop-blur-xl border border-accent-lavender/15 rounded-xl p-6 shadow-soft"
        >
          <h3 className="text-lg font-medium text-elegant-charcoal mb-4">Monthly Entries</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E4E0" />
                <XAxis dataKey="month" stroke="#8B8B8B" fontSize={12} />
                <YAxis stroke="#8B8B8B" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(200, 180, 220, 0.2)',
                    borderRadius: '12px',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
                  }}
                />
                <Bar dataKey="total" fill="#9B8FC2" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Emotion Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/80 backdrop-blur-xl border border-accent-lavender/15 rounded-xl p-6 shadow-soft"
        >
          <h3 className="text-lg font-medium text-elegant-charcoal mb-4">Emotion Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(200, 180, 220, 0.2)',
                    borderRadius: '12px',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {pieData.slice(0, 6).map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs text-elegant-silver capitalize">{item.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
