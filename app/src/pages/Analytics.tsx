import { useState } from 'react';
import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';
import {
  BarChart3, TrendingUp, Activity, Brain, Sparkles,
  Shield, Zap, Swords
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend, RadarChart,
  Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';

const SCENARIO_F1_DATA = [
  { scenario: 'S1: Supervised', encoder: 98.1, decoder: 94.1 },
  { scenario: 'S2: Zero-Shot', encoder: 44.8, decoder: 60.8 },
  { scenario: 'S3: Few-Shot(20)', encoder: 66.0, decoder: 87.4 },
  { scenario: 'S4: CoT FT', encoder: 98.5, decoder: 92.8 },
  { scenario: 'S5: Cross-Corpus', encoder: 95.8, decoder: 98.5 },
  { scenario: 'S6: Adversarial', encoder: 97.0, decoder: 74.6 },
];

const INFERENCE_SPEED_DATA = [
  { model: 'DistilBERT', inference: 8.4, f1: 97.2 },
  { model: 'BERT-base', inference: 13.6, f1: 98.1 },
  { model: 'RoBERTa', inference: 14.1, f1: 97.0 },
  { model: 'Qwen2.5', inference: 75.0, f1: 94.1 },
];

const ADVERSARIAL_DATA = [
  { type: 'Clean', encoder: 97.2, decoder: 71.9 },
  { type: 'Synonym', encoder: 94.7, decoder: 74.6 },
  { type: 'Homoglyph', encoder: 93.8, decoder: 73.2 },
  { type: 'Whitespace', encoder: 95.8, decoder: 75.1 },
  { type: 'Char Noise', encoder: 95.1, decoder: 74.0 },
];

const RADAR_DATA = [
  { metric: 'Supervised', encoder: 98, decoder: 94 },
  { metric: 'Zero-Shot', encoder: 45, decoder: 61 },
  { metric: 'Few-Shot', encoder: 66, decoder: 87 },
  { metric: 'CoT Explain', encoder: 0, decoder: 93 },
  { metric: 'Cross-Corpus', encoder: 96, decoder: 98 },
  { metric: 'Adversarial', encoder: 97, decoder: 75 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl p-3 border border-white/10">
      <p className="text-sm font-medium text-white mb-1">{label}</p>
      {payload.map((entry: any, idx: number) => (
        <p key={idx} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: {entry.value}%
        </p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [period, setPeriod] = useState<'all' | '7d' | '30d'>('all');
  const { data: byScenario } = trpc.analytics.byScenario.useQuery({ period });
  const { data: byModel } = trpc.analytics.byModel.useQuery({ period });
  const { data: adversarialData } = trpc.analytics.adversarial.useQuery();

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1 flex items-center gap-3">
                <BarChart3 className="w-7 h-7 text-blue-400" />
                Analytics Dashboard
              </h1>
              <p className="text-white/40">
                Comprehensive model performance analysis across all scenarios.
              </p>
            </div>
            <div className="flex gap-2">
              {(['all', '7d', '30d'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    period === p
                      ? 'bg-white/10 text-white'
                      : 'text-white/40 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {p === 'all' ? 'All Time' : p === '7d' ? '7 Days' : '30 Days'}
                </button>
              ))}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Scenarios Tested', value: '6', icon: Activity, sub: 'Full coverage' },
              { label: 'Best Encoder F1', value: '98.5%', icon: Brain, sub: 'RoBERTa (S4)' },
              { label: 'Best Decoder F1', value: '98.5%', icon: Sparkles, sub: 'Qwen (S5)' },
              { label: 'Speed Advantage', value: '9x', icon: Zap, sub: 'DistilBERT vs Qwen' },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="glass rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="w-4 h-4 text-white/30" />
                    <span className="text-xs text-white/40 uppercase tracking-wider">{stat.label}</span>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-xs text-white/30">{stat.sub}</div>
                </div>
              );
            })}
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* F1 Comparison Bar Chart */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-white/70 mb-1 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-400" />
                F1 Score by Scenario
              </h3>
              <p className="text-xs text-white/30 mb-5">Encoder (blue) vs Decoder (amber) across all 6 scenarios</p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={SCENARIO_F1_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="scenario" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} unit="%" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      wrapperStyle={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}
                      formatter={(value: string) => <span className="text-white/50">{value}</span>}
                    />
                    <Bar dataKey="encoder" name="Encoder" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="decoder" name="Decoder" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Inference Speed */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-white/70 mb-1 flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" />
                Inference Speed vs F1 Score
              </h3>
              <p className="text-xs text-white/30 mb-5">Speed-accuracy trade-off by model</p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={INFERENCE_SPEED_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="model" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      wrapperStyle={{ fontSize: '12px' }}
                      formatter={(value: string) => <span className="text-white/50">{value === 'inference' ? 'ms/sample' : 'F1 %'}</span>}
                    />
                    <Bar dataKey="inference" name="inference" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="f1" name="f1" fill="#8b5cf6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Adversarial Robustness */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-white/70 mb-1 flex items-center gap-2">
                <Swords className="w-4 h-4 text-red-400" />
                Adversarial Robustness
              </h3>
              <p className="text-xs text-white/30 mb-5">F1 score under 4 perturbation types</p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ADVERSARIAL_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="type" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                    <YAxis domain={[70, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} unit="%" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      wrapperStyle={{ fontSize: '12px' }}
                      formatter={(value: string) => <span className="text-white/50">{value}</span>}
                    />
                    <Line type="monotone" dataKey="encoder" name="Encoder" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4, fill: '#3b82f6' }} />
                    <Line type="monotone" dataKey="decoder" name="Decoder" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4, fill: '#f59e0b' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Radar Chart */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-white/70 mb-1 flex items-center gap-2">
                <Shield className="w-4 h-4 text-violet-400" />
                Capability Radar
              </h3>
              <p className="text-xs text-white/30 mb-5">Multi-dimensional architecture comparison</p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={RADAR_DATA}>
                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                    <PolarAngleAxis
                      dataKey="metric"
                      tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 100]}
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }}
                    />
                    <Radar
                      name="Encoder"
                      dataKey="encoder"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                    <Radar
                      name="Decoder"
                      dataKey="decoder"
                      stroke="#f59e0b"
                      fill="#f59e0b"
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '12px' }}
                      formatter={(value: string) => <span className="text-white/50">{value}</span>}
                    />
                    <Tooltip content={<CustomTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Key Findings */}
          <div className="mt-8 glass rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Key Research Findings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  title: 'Encoders Win Supervised',
                  text: 'When >1,000 labeled emails are available, fine-tuned encoders (BERT/RoBERTa/DistilBERT) consistently achieve F1 > 0.97, outperforming decoder LLMs by 3-4 percentage points.',
                  icon: Brain,
                  color: 'text-blue-400',
                },
                {
                  title: 'Decoders Win Low-Data',
                  text: 'In zero-shot (no labels) and few-shot (5-20 examples) settings, decoder LLMs substantially outperform encoders. At 20-shot ICL, decoder F1=0.87 vs encoder maximum F1=0.66.',
                  icon: Sparkles,
                  color: 'text-amber-400',
                },
                {
                  title: 'CoT Enables Explainability',
                  text: 'Chain-of-Thought fine-tuning allows decoder models to generate human-readable detection explanations at an F1 cost of ~5.8pp vs best encoder. This capability is unique to decoders.',
                  icon: Shield,
                  color: 'text-emerald-400',
                },
                {
                  title: 'Better Cross-Corpus Generalization',
                  text: 'Decoder models show consistent 2.7-3.1pp F1 advantage when tested on a different corpus than trained on, suggesting broader pre-training produces more robust representations.',
                  icon: TrendingUp,
                  color: 'text-cyan-400',
                },
                {
                  title: 'Adversarial Counterintuitive Result',
                  text: 'Under 4 perturbation types, encoders degrade modestly (-1.1 to -2.7pp). Counterintuitively, the decoder improves (+2.7pp), possibly due to less dependence on exact surface tokens.',
                  icon: Swords,
                  color: 'text-red-400',
                },
                {
                  title: 'Speed vs Accuracy Trade-off',
                  text: 'DistilBERT offers the best speed-accuracy trade-off: 8.4ms/sample at F1=0.972 (99% of BERT accuracy at 60% of inference cost). Ideal for high-throughput production filters.',
                  icon: Zap,
                  color: 'text-violet-400',
                },
              ].map((finding, idx) => {
                const Icon = finding.icon;
                return (
                  <div key={idx} className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`w-4 h-4 ${finding.color}`} />
                      <h4 className="text-sm font-semibold text-white">{finding.title}</h4>
                    </div>
                    <p className="text-xs text-white/40 leading-relaxed">{finding.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
