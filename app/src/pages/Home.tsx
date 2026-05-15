import { Link } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';
import {
  Shield, Zap, Brain, TrendingUp, ArrowRight,
  AlertTriangle, CheckCircle, Clock, Activity,
  BarChart3, FlaskConical
} from 'lucide-react';

export default function Home() {
  const { user } = useAuth();
  const { data: overview } = trpc.analytics.overview.useQuery();

  const kpis = [
    {
      label: 'Total Predictions',
      value: overview?.totalPredictions?.toString() || '0',
      icon: Activity,
      color: 'from-blue-500 to-cyan-400',
    },
    {
      label: 'Avg Confidence',
      value: overview?.avgConfidence ? `${(overview.avgConfidence * 100).toFixed(1)}%` : '0%',
      icon: TrendingUp,
      color: 'from-emerald-500 to-green-400',
    },
    {
      label: 'Phishing Rate',
      value: overview?.phishingRate ? `${(overview.phishingRate * 100).toFixed(1)}%` : '0%',
      icon: AlertTriangle,
      color: 'from-amber-500 to-orange-400',
    },
    {
      label: 'Avg Inference',
      value: overview?.avgInferenceMs ? `${Math.round(overview.avgInferenceMs)}ms` : '0ms',
      icon: Zap,
      color: 'from-violet-500 to-purple-400',
    },
  ];

  const architectures = [
    {
      title: 'Encoder (BERT-family)',
      models: ['BERT-base', 'RoBERTa', 'DistilBERT'],
      strength: 'Supervised Fine-Tuning',
      f1Score: '0.97 - 0.98',
      inference: '8-14ms',
      color: 'border-blue-500/30 hover:border-blue-400/60',
      icon: Brain,
      pros: ['F1 > 0.97 with labeled data', 'Fast inference (8ms)', 'Production-ready'],
      cons: ['Requires labeled data', 'No explanations', 'Poor zero-shot'],
    },
    {
      title: 'Decoder (Qwen2.5)',
      models: ['Qwen2.5-1.5B-Instruct'],
      strength: 'Zero/Few-Shot + CoT',
      f1Score: '0.61 - 0.93',
      inference: '~75ms',
      color: 'border-amber-500/30 hover:border-amber-400/60',
      icon: Zap,
      pros: ['Zero-shot capable', 'Generates explanations', 'Better cross-corpus'],
      cons: ['Slower inference', 'Lower supervised F1', 'Larger model size'],
    },
  ];

  const recentActivity = overview?.recentActivity || [];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-8">
            <Shield className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-white/60 font-mono tracking-wide">
              PHISHING DETECTION RESEARCH PLATFORM
            </span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white mb-6">
            Structural{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
              Clarity
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
            Exposing the mechanics of phishing detection. Encoder vs. Decoder
            transformers, analyzed in real-time across six experimental scenarios.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/predict"
              className="px-8 py-3.5 rounded-full bg-white text-black font-semibold text-sm hover:bg-white/90 transition-all flex items-center gap-2"
            >
              <Shield className="w-4 h-4" />
              Initiate Scan
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/scenarios"
              className="px-8 py-3.5 rounded-full bg-white/5 text-white font-semibold text-sm border border-white/10 hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <FlaskConical className="w-4 h-4" />
              Explore Scenarios
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="glass rounded-2xl p-6 hover:bg-white/[0.05] transition-all duration-300 group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${kpi.color} flex items-center justify-center`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <Activity className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors" />
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">{kpi.value}</div>
                  <div className="text-sm text-white/40">{kpi.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architecture Comparison */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            Architecture Comparison
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {architectures.map((arch) => {
              const Icon = arch.icon;
              return (
                <div
                  key={arch.title}
                  className={`glass rounded-2xl p-6 border ${arch.color} transition-all duration-300`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-white/70" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{arch.title}</h3>
                      <p className="text-sm text-white/40">{arch.models.join(', ')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-5">
                    <div className="text-center p-3 rounded-xl bg-white/[0.03]">
                      <div className="text-lg font-bold text-white">{arch.f1Score}</div>
                      <div className="text-xs text-white/40 mt-1">F1 Score</div>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-white/[0.03]">
                      <div className="text-lg font-bold text-white">{arch.inference}</div>
                      <div className="text-xs text-white/40 mt-1">Inference</div>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-white/[0.03]">
                      <div className="text-lg font-bold text-white">{arch.strength}</div>
                      <div className="text-xs text-white/40 mt-1">Strength</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span className="text-sm text-white/60">{arch.pros[0]}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span className="text-sm text-white/60">{arch.pros[1]}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                      <span className="text-sm text-white/60">{arch.cons[0]}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Analysis Feed */}
      <section className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-400" />
            Recent Activity
          </h2>

          <div className="glass rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Model</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Scenario</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Result</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Confidence</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivity.length > 0 ? (
                    recentActivity.map((item, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="px-6 py-3.5 text-sm font-mono text-white/70">{item.modelName}</td>
                        <td className="px-6 py-3.5">
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/5 text-white/60">
                            {item.scenario}
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`flex items-center gap-1.5 text-sm font-medium ${
                              item.classification === 'phishing'
                                ? 'text-red-400'
                                : 'text-emerald-400'
                            }`}
                          >
                            {item.classification === 'phishing' ? (
                              <AlertTriangle className="w-3.5 h-3.5" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5" />
                            )}
                            {item.classification?.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-sm font-mono text-white/70">
                          {(parseFloat(item.confidence?.toString() || '0') * 100).toFixed(1)}%
                        </td>
                        <td className="px-6 py-3.5 text-sm font-mono text-white/40">
                          {item.createdAt ? new Date(item.createdAt).toLocaleTimeString() : '--'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-white/30 text-sm">
                        No predictions yet. Run your first scan to see results here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
