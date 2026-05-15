import { useState } from 'react';
import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';
import {
  Shield, Send, Loader2, AlertTriangle, CheckCircle,
  Brain, Cpu, ChevronDown, Sparkles, FileText,
  ShieldAlert, Globe, Swords, FlaskConical
} from 'lucide-react';

const SCENARIOS = [
  { id: 'supervised', name: 'S1: Supervised FT', icon: Brain, desc: 'Full labeled dataset training' },
  { id: 'zero_shot', name: 'S2: Zero-Shot', icon: Sparkles, desc: 'No training data needed' },
  { id: 'few_shot', name: 'S3: Few-Shot ICL', icon: FlaskConical, desc: 'k examples in prompt' },
  { id: 'cot', name: 'S4: CoT Fine-Tuning', icon: FileText, desc: 'With explanations' },
  { id: 'cross_corpus', name: 'S5: Cross-Corpus', icon: Globe, desc: 'Domain generalization' },
  { id: 'adversarial', name: 'S6: Adversarial', icon: Swords, desc: 'Obfuscation resistance' },
];

const PERTURBATIONS = [
  { id: 'synonym', name: 'Synonym Substitution', desc: '15% word replacement' },
  { id: 'homoglyph', name: 'Homoglyph Attack', desc: 'Cyrillic lookalikes' },
  { id: 'whitespace', name: 'Whitespace Injection', desc: 'Zero-width chars' },
  { id: 'char_noise', name: 'Character Noise', desc: '3% letter swaps' },
];

const MODELS = [
  { id: 'distilbert-base-uncased', name: 'DistilBERT', type: 'encoder', inference: '8.4ms' },
  { id: 'bert-base-uncased', name: 'BERT-base', type: 'encoder', inference: '13.6ms' },
  { id: 'roberta-base', name: 'RoBERTa', type: 'encoder', inference: '14.1ms' },
  { id: 'qwen2.5-1.5b-instruct', name: 'Qwen2.5-1.5B', type: 'decoder', inference: '75ms' },
];

export default function Predict() {
  const [emailText, setEmailText] = useState('');
  const [scenario, setScenario] = useState('supervised');
  const [modelType, setModelType] = useState('encoder');
  const [modelName, setModelName] = useState('distilbert-base-uncased');
  const [perturbation, setPerturbation] = useState('synonym');
  const [kShot, setKShot] = useState(10);
  const [result, setResult] = useState<any>(null);
  const [isPhishing, setIsPhishing] = useState(false);

  const predictMutation = trpc.prediction.predict.useMutation({
    onSuccess: (data) => {
      setResult(data);
      setIsPhishing(data.classification === 'phishing');
    },
  });

  const handlePredict = () => {
    if (!emailText.trim()) return;

    const params: Record<string, any> = {};
    if (scenario === 'adversarial') {
      params.perturbation = perturbation;
    }
    if (scenario === 'few_shot') {
      params.k_shot = kShot;
    }

    predictMutation.mutate({
      emailText,
      scenario: scenario as any,
      modelType: modelType as any,
      modelName,
      parameters: params,
    });
  };

  const filteredModels = MODELS.filter((m) => m.type === modelType);

  return (
    <Layout isPhishing={isPhishing}>
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Shield className="w-7 h-7 text-blue-400" />
              Phishing Detection
            </h1>
            <p className="text-white/40">
              Enter an email and select a detection scenario to analyze.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - Configuration */}
            <div className="lg:col-span-1 space-y-4">
              {/* Scenario Selection */}
              <div className="glass rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-white/70 mb-3 flex items-center gap-2">
                  <FlaskConical className="w-4 h-4" />
                  Scenario
                </h3>
                <div className="space-y-2">
                  {SCENARIOS.map((s) => {
                    const Icon = s.icon;
                    return (
                      <button
                        key={s.id}
                        onClick={() => setScenario(s.id)}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all duration-200 ${
                          scenario === s.id
                            ? 'bg-blue-500/15 border border-blue-500/30'
                            : 'hover:bg-white/[0.03] border border-transparent'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${scenario === s.id ? 'text-blue-400' : 'text-white/30'}`} />
                        <div>
                          <div className={`text-sm font-medium ${scenario === s.id ? 'text-white' : 'text-white/50'}`}>
                            {s.name}
                          </div>
                          <div className="text-xs text-white/30">{s.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Model Selection */}
              <div className="glass rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-white/70 mb-3 flex items-center gap-2">
                  <Cpu className="w-4 h-4" />
                  Model Architecture
                </h3>

                <div className="flex gap-2 mb-4">
                  {['encoder', 'decoder'].map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        setModelType(type);
                        setModelName(MODELS.find((m) => m.type === type)?.id || '');
                      }}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                        modelType === type
                          ? 'bg-white/10 text-white'
                          : 'text-white/40 hover:text-white/60'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  {filteredModels.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setModelName(m.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-left transition-all ${
                        modelName === m.id
                          ? 'bg-white/10 text-white'
                          : 'text-white/40 hover:text-white/60 hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="text-sm">{m.name}</span>
                      <span className="text-xs font-mono text-white/30">{m.inference}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Perturbation (for adversarial) */}
              {scenario === 'adversarial' && (
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-sm font-semibold text-white/70 mb-3 flex items-center gap-2">
                    <Swords className="w-4 h-4" />
                    Perturbation Type
                  </h3>
                  <div className="space-y-1.5">
                    {PERTURBATIONS.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setPerturbation(p.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-left transition-all ${
                          perturbation === p.id
                            ? 'bg-red-500/10 text-white border border-red-500/20'
                            : 'text-white/40 hover:text-white/60 hover:bg-white/[0.03]'
                        }`}
                      >
                        <span className="text-sm">{p.name}</span>
                        <span className="text-xs text-white/30">{p.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Few-shot config */}
              {scenario === 'few_shot' && (
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-sm font-semibold text-white/70 mb-3">k-Shot Examples</h3>
                  <div className="flex gap-2">
                    {[5, 10, 20].map((k) => (
                      <button
                        key={k}
                        onClick={() => setKShot(k)}
                        className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          kShot === k
                            ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                            : 'text-white/40 hover:text-white/60 border border-transparent'
                        }`}
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Panel - Input & Results */}
            <div className="lg:col-span-2 space-y-4">
              {/* Email Input */}
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-white/70 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Email Content
                  </h3>
                  <span className="text-xs text-white/30 font-mono">{emailText.length} chars</span>
                </div>
                <textarea
                  value={emailText}
                  onChange={(e) => setEmailText(e.target.value)}
                  placeholder="Paste email content here... (Subject + Body)"
                  className="w-full h-56 bg-white/[0.03] border border-white/10 rounded-xl p-4 text-sm text-white placeholder:text-white/20 resize-none focus:outline-none focus:border-blue-500/40 transition-colors font-mono leading-relaxed"
                />
                <div className="flex items-center justify-between mt-4">
                  <div className="flex gap-2">
                    {scenario === 'cot' && (
                      <span className="px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-400 text-xs font-medium border border-amber-500/20">
                        <Sparkles className="w-3 h-3 inline mr-1" />
                        Explanation will be generated
                      </span>
                    )}
                  </div>
                  <button
                    onClick={handlePredict}
                    disabled={!emailText.trim() || predictMutation.isPending}
                    className="px-6 py-2.5 rounded-xl bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                  >
                    {predictMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    {predictMutation.isPending ? 'Analyzing...' : 'Run Analysis'}
                  </button>
                </div>
              </div>

              {/* Sample Inputs */}
              {!emailText && (
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-sm font-semibold text-white/50 mb-3">Quick Test Samples</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { label: 'Phishing Sample', text: 'URGENT: Your account has been suspended. Click here to verify your identity and restore access immediately. Failure to respond within 24 hours will result in permanent account closure.', type: 'phishing' },
                      { label: 'Legitimate Sample', text: 'Hi team, Just following up on the project timeline we discussed in last week\'s meeting. Could you please review the attached document and share your feedback by Friday? Thanks, Sarah', type: 'legit' },
                      { label: 'Advanced Phishing', text: 'Dear Valued Customer, We noticed unusual login attempts on your account from an unrecognized device. Please confirm your password and security questions to prevent unauthorized access. Bank Security Team', type: 'phishing' },
                      { label: 'Business Email', text: 'Hello, I hope this email finds you well. I wanted to schedule a quick call next Tuesday at 2pm to discuss the Q3 roadmap. Please let me know if that works for your calendar. Best regards, Michael', type: 'legit' },
                    ].map((sample, idx) => (
                      <button
                        key={idx}
                        onClick={() => setEmailText(sample.text)}
                        className={`p-4 rounded-xl text-left border transition-all hover:bg-white/[0.03] ${
                          sample.type === 'phishing'
                            ? 'border-red-500/10 hover:border-red-500/30'
                            : 'border-emerald-500/10 hover:border-emerald-500/30'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {sample.type === 'phishing' ? (
                            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                          ) : (
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                          <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                            {sample.label}
                          </span>
                        </div>
                        <p className="text-xs text-white/30 line-clamp-2">{sample.text}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Results */}
              {result && (
                <div className={`glass rounded-2xl p-6 border transition-all duration-500 ${
                  result.classification === 'phishing'
                    ? 'border-red-500/30 glow-red'
                    : 'border-emerald-500/30'
                }`}>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      {result.classification === 'phishing' ? (
                        <div className="w-12 h-12 rounded-xl bg-red-500/15 flex items-center justify-center">
                          <AlertTriangle className="w-6 h-6 text-red-400" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                          <CheckCircle className="w-6 h-6 text-emerald-400" />
                        </div>
                      )}
                      <div>
                        <h2 className={`text-xl font-bold ${
                          result.classification === 'phishing' ? 'text-red-400' : 'text-emerald-400'
                        }`}>
                          {result.classification?.toUpperCase()}
                        </h2>
                        <p className="text-sm text-white/40">
                          {result.model_name} via {result.scenario}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white">
                        {(result.confidence * 100).toFixed(1)}%
                      </div>
                      <div className="text-xs text-white/40">Confidence</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                    <div className="p-3 rounded-xl bg-white/[0.03] text-center">
                      <div className="text-lg font-bold text-white">{result.f1_score?.toFixed(4) || 'N/A'}</div>
                      <div className="text-xs text-white/40">Expected F1</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03] text-center">
                      <div className="text-lg font-bold text-white">{result.inference_ms}ms</div>
                      <div className="text-xs text-white/40">Inference</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03] text-center">
                      <div className="text-lg font-bold text-white">{result.input_tokens}</div>
                      <div className="text-xs text-white/40">Input Tokens</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03] text-center">
                      <div className="text-lg font-bold text-white capitalize">{result.model_type || modelType}</div>
                      <div className="text-xs text-white/40">Architecture</div>
                    </div>
                  </div>

                  {/* Explanation */}
                  {result.explanation && (
                    <div className="rounded-xl bg-amber-500/[0.05] border border-amber-500/15 p-4">
                      <h4 className="text-sm font-semibold text-amber-400 mb-2 flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        Chain-of-Thought Explanation
                      </h4>
                      <div className="text-sm text-white/60 whitespace-pre-line leading-relaxed">
                        {result.explanation}
                      </div>
                    </div>
                  )}

                  {/* Perturbed Text */}
                  {result.perturbed_text && (
                    <div className="mt-4 rounded-xl bg-red-500/[0.05] border border-red-500/15 p-4">
                      <h4 className="text-sm font-semibold text-red-400 mb-2">
                        Perturbed Text (Adversarial)
                      </h4>
                      <p className="text-sm text-white/50 font-mono">{result.perturbed_text}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
