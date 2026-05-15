import Layout from '@/components/Layout';
import {
  Brain, Sparkles, FlaskConical, FileText, Globe, Swords,
  TrendingUp, ArrowRight, CheckCircle, XCircle, Clock, Zap
} from 'lucide-react';
import { Link } from 'react-router';

const scenarios = [
  {
    id: 'supervised',
    number: 'S1',
    name: 'Supervised Fine-Tuning',
    description: 'Full labeled dataset training establishes the performance ceiling. Encoders achieve F1 > 0.97 with 18k+ labeled emails.',
    icon: Brain,
    color: 'from-blue-500 to-cyan-400',
    borderColor: 'border-blue-500/20 hover:border-blue-500/40',
    encoderF1: 0.9812,
    decoderF1: 0.941,
    encoderMs: 13.57,
    decoderMs: 75,
    winner: 'encoder',
    keyInsight: 'Encoders dominate when labeled data is available. DistilBERT achieves 99% of BERT performance at 60% speed.',
    details: [
      'Dataset: 18,137 emails (ealvaradob/phishing-dataset)',
      'Split: 70/15/15 stratified',
      'Epochs: 3, LR: 2e-5, Batch: 16',
      'DistilBERT: 8.4ms/sample (fastest)',
    ],
  },
  {
    id: 'zero_shot',
    number: 'S2',
    name: 'Zero-Shot Classification',
    description: 'No labeled training data. Decoder LLMs achieve F1=0.61 vs near-zero for encoders with random heads.',
    icon: Sparkles,
    color: 'from-violet-500 to-purple-400',
    borderColor: 'border-violet-500/20 hover:border-violet-500/40',
    encoderF1: 0.4476,
    decoderF1: 0.6078,
    encoderMs: 13.57,
    decoderMs: 75,
    winner: 'decoder',
    keyInsight: 'Decoders work without any labels. Encoders fail completely with random initialization (F1 ~0.12-0.45).',
    details: [
      'Tested on 7 corpora (2,100 samples)',
      'Decoder uses structured prompt',
      'Encoder uses random classification head',
      'Qwen overall accuracy: 51.3%',
    ],
  },
  {
    id: 'few_shot',
    number: 'S3',
    name: 'Few-Shot In-Context Learning',
    description: 'k examples in prompt without weight updates. Decoder achieves F1=0.87 at k=20 vs encoder F1=0.66.',
    icon: FlaskConical,
    color: 'from-emerald-500 to-green-400',
    borderColor: 'border-emerald-500/20 hover:border-emerald-500/40',
    encoderF1: 0.6603,
    decoderF1: 0.8735,
    encoderMs: 13.57,
    decoderMs: 75,
    winner: 'decoder',
    keyInsight: 'At 20-shot, decoder outperforms all encoders by 21+ percentage points. Encoders plateau after k=5.',
    details: [
      'Dataset: 200 emails (100 each class)',
      'k values: 5, 10, 20',
      'Averaged across 5 random seeds',
      'Decoder improves consistently with k',
    ],
  },
  {
    id: 'cot',
    number: 'S4',
    name: 'Chain-of-Thought Fine-Tuning',
    description: 'Explanation-augmented training. Decoder generates human-readable rationales while maintaining F1=0.93.',
    icon: FileText,
    color: 'from-amber-500 to-orange-400',
    borderColor: 'border-amber-500/20 hover:border-amber-500/40',
    encoderF1: 0.9851,
    decoderF1: 0.9275,
    encoderMs: 14.10,
    decoderMs: 75,
    winner: 'encoder',
    keyInsight: 'CoT enables explainability at a 5.8pp F1 cost vs best encoder. Only architecture generating written rationales.',
    details: [
      'Label-only FT vs CoT rationale-augmented FT',
      'LoRA: r=8, alpha=16',
      'Generates detection explanations',
      'Dataset: SpamAssassin corpus',
    ],
  },
  {
    id: 'cross_corpus',
    number: 'S5',
    name: 'Cross-Corpus Domain Generalisation',
    description: 'Train on one corpus, test on another. Decoder shows consistent 2.7-3.1pp F1 advantage on domain transfer.',
    icon: Globe,
    color: 'from-cyan-500 to-teal-400',
    borderColor: 'border-cyan-500/20 hover:border-cyan-500/40',
    encoderF1: 0.9579,
    decoderF1: 0.9847,
    encoderMs: 14.10,
    decoderMs: 75,
    winner: 'decoder',
    keyInsight: 'Broader pre-training produces more general semantic representations less dependent on corpus-specific patterns.',
    details: [
      'CEAS-08 to TREC-07 transfer',
      'Enron to Ling-Spam transfer',
      'Class-weighted loss + threshold tuning',
      '100 target-domain examples mixed in',
    ],
  },
  {
    id: 'adversarial',
    number: 'S6',
    name: 'Adversarial Robustness',
    description: 'Test resistance to 4 email obfuscation techniques. Decoder improves under attack (+2.7pp), encoders degrade.',
    icon: Swords,
    color: 'from-red-500 to-rose-400',
    borderColor: 'border-red-500/20 hover:border-red-500/40',
    encoderF1: 0.9702,
    decoderF1: 0.7461,
    encoderMs: 14.10,
    decoderMs: 75,
    winner: 'encoder',
    keyInsight: 'Encoders show modest degradation (-1.1 to -2.7pp). Decoder counterintuitively improves, possibly due to semantic reasoning.',
    details: [
      'Synonym substitution (15%)',
      'Character noise (3%)',
      'Whitespace injection (5%)',
      'Homoglyph substitution (8%)',
    ],
  },
];

export default function Scenarios() {
  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-10">
            <h1 className="text-3xl font-bold text-white mb-2">
              Experimental Scenarios
            </h1>
            <p className="text-white/40 max-w-2xl">
              Six scenarios spanning the operational conditions under which phishing detection models are deployed.
              Each evaluates encoder and decoder architectures under identical conditions.
            </p>
          </div>

          {/* Scenario Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {scenarios.map((s) => {
              const Icon = s.icon;
              const WinnerIcon = s.winner === 'encoder' ? Brain : Sparkles;
              return (
                <div
                  key={s.id}
                  className={`glass rounded-2xl p-6 border ${s.borderColor} transition-all duration-300 group hover:scale-[1.02]`}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-mono text-white/30 font-semibold tracking-wider">
                      {s.number}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-white mb-2">{s.name}</h3>
                  <p className="text-sm text-white/40 mb-5 leading-relaxed">{s.description}</p>

                  {/* F1 Comparison */}
                  <div className="space-y-3 mb-5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-white/40 flex items-center gap-1.5">
                          <Brain className="w-3 h-3" /> Encoder
                        </span>
                        <span className="text-xs font-mono text-white/60">{(s.encoderF1 * 100).toFixed(1)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all"
                          style={{ width: `${s.encoderF1 * 100}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-white/40 flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3" /> Decoder
                        </span>
                        <span className="text-xs font-mono text-white/60">{(s.decoderF1 * 100).toFixed(1)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all"
                          style={{ width: `${s.decoderF1 * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Winner Badge */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.03] mb-4">
                    <WinnerIcon className={`w-3.5 h-3.5 ${s.winner === 'encoder' ? 'text-blue-400' : 'text-amber-400'}`} />
                    <span className="text-xs text-white/50">
                      Winner: <span className="font-semibold text-white/70 capitalize">{s.winner}</span>
                    </span>
                  </div>

                  {/* Key Insight */}
                  <p className="text-xs text-white/30 leading-relaxed mb-4">{s.keyInsight}</p>

                  {/* Details */}
                  <div className="space-y-1.5 mb-5">
                    {s.details.map((d, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-white/30">
                        <div className="w-1 h-1 rounded-full bg-white/20" />
                        {d}
                      </div>
                    ))}
                  </div>

                  {/* CTA */}
                  <Link
                    to="/predict"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white/[0.05] text-sm text-white/60 hover:text-white hover:bg-white/10 transition-all"
                  >
                    Test This Scenario
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Summary Table */}
          <div className="mt-12 glass rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-white/10">
              <h2 className="text-xl font-semibold text-white">Results Summary</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Scenario</th>
                    <th className="text-center px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Encoder F1</th>
                    <th className="text-center px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Decoder F1</th>
                    <th className="text-center px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Winner</th>
                    <th className="text-center px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Speed</th>
                  </tr>
                </thead>
                <tbody>
                  {scenarios.map((s) => (
                    <tr key={s.id} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <s.icon className="w-4 h-4 text-white/30" />
                          <div>
                            <div className="text-sm font-medium text-white">{s.name}</div>
                            <div className="text-xs text-white/30">{s.number}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-mono text-blue-400">{(s.encoderF1 * 100).toFixed(1)}%</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-mono text-amber-400">{(s.decoderF1 * 100).toFixed(1)}%</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                          s.winner === 'encoder'
                            ? 'bg-blue-500/10 text-blue-400'
                            : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {s.winner === 'encoder' ? <Brain className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                          {s.winner}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-3">
                          <span className="text-xs font-mono text-white/40">{s.encoderMs}ms</span>
                          <span className="text-white/10">/</span>
                          <span className="text-xs font-mono text-white/40">{s.decoderMs}ms</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
