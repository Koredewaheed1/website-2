import { useState } from 'react';
import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';
import {
  History, AlertTriangle, CheckCircle, Trash2, Eye,
  Brain, Sparkles, Shield, Filter, Clock, ChevronDown,
  BarChart3, ArrowRight
} from 'lucide-react';
import { Link } from 'react-router';

export default function HistoryPage() {
  const [scenarioFilter, setScenarioFilter] = useState<string>('');
  const [modelFilter, setModelFilter] = useState<string>('');
  const [page, setPage] = useState(0);

  const { data, isLoading, refetch } = trpc.prediction.list.useQuery({
    limit: 20,
    offset: page * 20,
    scenario: scenarioFilter || undefined,
    modelType: modelFilter || undefined,
  });

  const deleteMutation = trpc.prediction.delete.useMutation({
    onSuccess: () => refetch(),
  });

  const predictions = data?.items || [];
  const total = data?.total || 0;

  const scenarios = ['supervised', 'zero_shot', 'few_shot', 'cot', 'cross_corpus', 'adversarial'];
  const modelTypes = ['encoder', 'decoder'];

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1 flex items-center gap-3">
                <History className="w-7 h-7 text-blue-400" />
                Prediction History
              </h1>
              <p className="text-white/40">
                {total} predictions recorded across all scenarios.
              </p>
            </div>
            <Link
              to="/predict"
              className="px-5 py-2.5 rounded-xl bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 transition-all flex items-center gap-2 self-start"
            >
              <Shield className="w-4 h-4" />
              New Prediction
            </Link>
          </div>

          {/* Filters */}
          <div className="glass rounded-2xl p-4 mb-6 flex flex-wrap items-center gap-3">
            <Filter className="w-4 h-4 text-white/30" />
            <select
              value={scenarioFilter}
              onChange={(e) => { setScenarioFilter(e.target.value); setPage(0); }}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/40"
            >
              <option value="">All Scenarios</option>
              {scenarios.map((s) => (
                <option key={s} value={s} className="bg-[#121212]">{s}</option>
              ))}
            </select>
            <select
              value={modelFilter}
              onChange={(e) => { setModelFilter(e.target.value); setPage(0); }}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/40"
            >
              <option value="">All Architectures</option>
              {modelTypes.map((m) => (
                <option key={m} value={m} className="bg-[#121212]">{m}</option>
              ))}
            </select>
            {(scenarioFilter || modelFilter) && (
              <button
                onClick={() => { setScenarioFilter(''); setModelFilter(''); setPage(0); }}
                className="text-xs text-white/40 hover:text-white transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Predictions Table */}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Result</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Email Preview</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Scenario</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Model</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Confidence</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">F1</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider">Time</th>
                    <th className="text-left px-6 py-4 text-xs font-mono text-white/40 uppercase tracking-wider"></th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-white/30">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
                          Loading predictions...
                        </div>
                      </td>
                    </tr>
                  ) : predictions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <History className="w-8 h-8 text-white/10" />
                          <p className="text-white/30 text-sm">No predictions found.</p>
                          <Link to="/predict" className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1">
                            Run your first prediction <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    predictions.map((pred) => (
                      <tr
                        key={pred.id}
                        className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                            pred.classification === 'phishing'
                              ? 'bg-red-500/10 text-red-400'
                              : 'bg-emerald-500/10 text-emerald-400'
                          }`}>
                            {pred.classification === 'phishing' ? (
                              <AlertTriangle className="w-3 h-3" />
                            ) : (
                              <CheckCircle className="w-3 h-3" />
                            )}
                            {pred.classification?.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-white/60 max-w-xs truncate">
                            {pred.emailText}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 rounded-lg bg-white/5 text-xs text-white/50 font-mono">
                            {pred.scenario}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            {pred.modelType === 'encoder' ? (
                              <Brain className="w-3.5 h-3.5 text-blue-400" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            )}
                            <span className="text-sm text-white/60">{pred.modelName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-mono text-white/70">
                            {(parseFloat(pred.confidence?.toString() || '0') * 100).toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-mono text-white/50">
                            {pred.f1Score ? (parseFloat(pred.f1Score.toString()) * 100).toFixed(1) + '%' : 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs font-mono text-white/30 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {pred.inferenceMs}ms
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => pred.id && deleteMutation.mutate({ id: pred.id })}
                            className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {total > 20 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-white/10">
                <button
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  className="text-sm text-white/40 hover:text-white disabled:opacity-30 transition-colors"
                >
                  Previous
                </button>
                <span className="text-sm text-white/30">
                  Page {page + 1} of {Math.ceil(total / 20)}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={(page + 1) * 20 >= total}
                  className="text-sm text-white/40 hover:text-white disabled:opacity-30 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
