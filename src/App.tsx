import React, { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Cpu,
  Database,
  FileSpreadsheet,
  GitCompare,
  Layers,
  Search,
  Sliders,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  BUNDLED_CUSTOMERS,
  PIPELINE_SUMMARY,
  PredictionInput,
  PredictionOutput,
  runFullPrediction,
} from './data/pipelineData';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'eda' | 'evaluation' | 'simulator' | 'dataset'>('overview');
  const pipeline = PIPELINE_SUMMARY;

  // Dataset browser state
  const [page, setPage] = useState(1);
  const [churnFilter, setChurnFilter] = useState('ALL');
  const [contractFilter, setContractFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const pageSize = 12;

  // Simulator state
  const [simForm, setSimForm] = useState<PredictionInput>({
    tenure: 12,
    MonthlyCharges: 75.5,
    Contract: 'Month-to-month',
    InternetService: 'Fiber optic',
    OnlineSecurity: 'No',
    TechSupport: 'No',
    PaperlessBilling: 'Yes',
    PaymentMethod: 'Electronic check',
    SeniorCitizen: 0,
    Partner: 'No',
    Dependents: 'No',
  });

  // Client-side prediction result (instant, zero network latency)
  const [predictionResult, setPredictionResult] = useState<PredictionOutput>(() =>
    runFullPrediction({
      tenure: 12,
      MonthlyCharges: 75.5,
      Contract: 'Month-to-month',
      InternetService: 'Fiber optic',
      OnlineSecurity: 'No',
      TechSupport: 'No',
      PaperlessBilling: 'Yes',
      PaymentMethod: 'Electronic check',
      SeniorCitizen: 0,
      Partner: 'No',
      Dependents: 'No',
    })
  );

  const handleSimChange = <K extends keyof PredictionInput>(key: K, val: PredictionInput[K]) => {
    const nextForm = { ...simForm, [key]: val };
    setSimForm(nextForm);
    // Instant live reactive inference
    setPredictionResult(runFullPrediction(nextForm));
  };

  const runPrediction = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setPredictionResult(runFullPrediction(simForm));
  };

  // Filtered dataset records (pure client-side)
  const filteredCustomers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return BUNDLED_CUSTOMERS.filter((r) => {
      if (churnFilter !== 'ALL' && r.Churn !== churnFilter) return false;
      if (contractFilter !== 'ALL' && r.Contract !== contractFilter) return false;
      if (q) {
        const matchesID = r.customerID.toLowerCase().includes(q);
        const matchesPayment = r.PaymentMethod.toLowerCase().includes(q);
        const matchesInternet = r.InternetService.toLowerCase().includes(q);
        if (!matchesID && !matchesPayment && !matchesInternet) return false;
      }
      return true;
    });
  }, [churnFilter, contractFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / pageSize));
  const currentPageSafe = Math.min(page, totalPages);
  const pagedCustomers = useMemo(() => {
    const start = (currentPageSafe - 1) * pageSize;
    return filteredCustomers.slice(start, start + pageSize);
  }, [filteredCustomers, currentPageSafe, pageSize]);

  return (
    <div className="min-h-screen bg-[#0f0f1a] text-[#e0e0ff] flex flex-col">
      {/* Header matching Python script banner */}
      <header className="border-b border-[#2a2a4a] bg-[#1a1a2e]/90 sticky top-0 z-20 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="p-2 rounded-lg bg-[#7b61ff]/20 border border-[#7b61ff]/40 text-[#7b61ff]">
                <Activity className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-bold tracking-tight text-[#e0e0ff]">
                Customer Churn Prediction System
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#00d4aa]/15 text-[#00d4aa] border border-[#00d4aa]/30 font-medium">
                End-to-End ML Pipeline
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#7b61ff]/20 text-[#a892ff] border border-[#7b61ff]/30 font-medium flex items-center gap-1">
                <Zap className="w-3 h-3 text-[#ffd166]" /> Instant Static SPA
              </span>
            </div>
            <p className="text-xs text-[#aaaacc] mt-1">
              Student: <strong className="text-[#ffd166]">Ahmad</strong> &bull; Roll No:{' '}
              <strong className="text-[#ffd166]">2025-DS-272</strong> &bull; Dataset: Telco Customer Churn (Kaggle &bull;{' '}
              {pipeline.totalRows.toLocaleString()} rows, {pipeline.totalColumns} columns)
            </p>
          </div>

          <nav className="flex flex-wrap gap-1.5">
            {[
              { id: 'overview', label: 'Pipeline & Preprocessing', icon: Layers },
              { id: 'eda', label: 'EDA Visualizations', icon: BarChart3 },
              { id: 'evaluation', label: 'Model Evaluation', icon: GitCompare },
              { id: 'simulator', label: 'Live Predictor (LR + KNN)', icon: Sliders },
              { id: 'dataset', label: 'Telco Dataset', icon: Database },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#7b61ff] text-white shadow-sm'
                      : 'bg-[#0f0f1a]/60 text-[#aaaacc] hover:text-[#e0e0ff] hover:bg-[#2a2a4a]/60 border border-[#444466]/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-6">
        {/* Top KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-4">
            <span className="text-xs text-[#aaaacc]">Total Customers</span>
            <div className="text-2xl font-bold text-[#e0e0ff] mt-1">
              {pipeline.totalRows.toLocaleString()}
            </div>
            <span className="text-xs text-[#00d4aa]">
              Train: {pipeline.trainSamples} | Test: {pipeline.testSamples} (80/20)
            </span>
          </div>

          <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-4">
            <span className="text-xs text-[#aaaacc]">Overall Churn Rate</span>
            <div className="text-2xl font-bold text-[#ff6b9d] mt-1">
              {pipeline.churnDistribution.churnRate}%
            </div>
            <span className="text-xs text-[#aaaacc]">
              {pipeline.churnDistribution.Yes.toLocaleString()} Churn /{' '}
              {pipeline.churnDistribution.No.toLocaleString()} Retained
            </span>
          </div>

          <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-4">
            <span className="text-xs text-[#aaaacc]">Logistic Regression Acc</span>
            <div className="text-2xl font-bold text-[#7b61ff] mt-1">
              {pipeline.models[0].accuracy}%
            </div>
            <span className="text-xs text-[#00d4aa]">
              Recall: {pipeline.models[0].recall}% &bull; F1: {pipeline.models[0].f1Score}%
            </span>
          </div>

          <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-4">
            <span className="text-xs text-[#aaaacc]">KNN (k=11) Accuracy</span>
            <div className="text-2xl font-bold text-[#ffd166] mt-1">
              {pipeline.models[1].accuracy}%
            </div>
            <span className="text-xs text-[#aaaacc]">
              Recall: {pipeline.models[1].recall}% &bull; F1: {pipeline.models[1].f1Score}%
            </span>
          </div>
        </div>

        {/* TAB 1: OVERVIEW & PIPELINE STEPS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Pipeline 9 Steps Grid */}
            <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-5">
              <h2 className="text-base font-bold text-[#ffd166] flex items-center gap-2 mb-4">
                <Cpu className="w-4 h-4" /> End-to-End ML Pipeline Execution Steps
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    step: '1. Load Data',
                    desc: `Read WA_Fn-UseC_-Telco-Customer-Churn.csv (${pipeline.totalRows} rows × ${pipeline.totalColumns} cols)`,
                    badge: 'Completed',
                  },
                  {
                    step: '2. Exploratory Data Analysis',
                    desc: `Churn distribution (${pipeline.churnDistribution.churnRate}%), tenure histogram, contract & payment breakdowns`,
                    badge: 'eda_plots.png',
                  },
                  {
                    step: '3. Missing Values Imputation',
                    desc: `Converted TotalCharges blanks (${pipeline.missingTotalChargesBefore} missing rows) → imputed with median ($${pipeline.medianTotalChargesImputed})`,
                    badge: '0 NaNs Left',
                  },
                  {
                    step: '4. Label Encoding',
                    desc: 'Binary columns (gender, Partner, Dependents, PhoneService, PaperlessBilling, Churn) → 1/0',
                    badge: '6 Columns',
                  },
                  {
                    step: '5. One-Hot Encoding',
                    desc: 'Multi-class categorical columns encoded with drop_first=True',
                    badge: `${pipeline.encodedColumns} Total Cols`,
                  },
                  {
                    step: '6. Feature Scaling',
                    desc: 'StandardScaler applied to 80/20 stratified train/test split (random_state=42)',
                    badge: 'StandardScaler',
                  },
                  {
                    step: '7. Train Classification Models',
                    desc: 'Logistic Regression (max_iter=1000) & K-Nearest Neighbors (k=11 after 1..20 tuning)',
                    badge: '2 Models',
                  },
                  {
                    step: '8. Model Evaluation',
                    desc: 'Accuracy, Precision, Recall, F1-Score, Confusion Matrices & Radar Comparison',
                    badge: 'evaluation_results.png',
                  },
                  {
                    step: '9. Overfitting vs Underfitting',
                    desc: `Train vs Test gap: LR (${pipeline.models[0].gap}%) & KNN (${pipeline.models[1].gap}%) — both < 5% threshold`,
                    badge: 'Good Fit',
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-[#0f0f1a]/80 border border-[#2a2a4a] rounded-lg p-3.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#7b61ff]">{item.step}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-[#00d4aa]/15 text-[#00d4aa]">
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-xs text-[#aaaacc] mt-2 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Numeric Statistics Table & Overfitting Check */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-5">
                <h3 className="text-sm font-bold text-[#ffd166] mb-3">
                  Numeric Features Summary Statistics (df.describe())
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#444466] text-[#aaaacc]">
                        <th className="py-2 pr-3">Feature</th>
                        <th className="py-2 px-2">Mean</th>
                        <th className="py-2 px-2">Std</th>
                        <th className="py-2 px-2">Min</th>
                        <th className="py-2 px-2">25%</th>
                        <th className="py-2 px-2">50% (Median)</th>
                        <th className="py-2 px-2">75%</th>
                        <th className="py-2 pl-2">Max</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2a2a4a]">
                      {(['tenure', 'MonthlyCharges', 'TotalCharges'] as const).map((col) => {
                        const s = pipeline.stats[col];
                        return (
                          <tr key={col} className="hover:bg-[#2a2a4a]/30">
                            <td className="py-2.5 pr-3 font-semibold text-[#e0e0ff]">{col}</td>
                            <td className="py-2.5 px-2">{s.mean}</td>
                            <td className="py-2.5 px-2">{s.std}</td>
                            <td className="py-2.5 px-2">{s.min}</td>
                            <td className="py-2.5 px-2">{s.q25}</td>
                            <td className="py-2.5 px-2 text-[#00d4aa] font-medium">{s.median}</td>
                            <td className="py-2.5 px-2">{s.q75}</td>
                            <td className="py-2.5 pl-2">{s.max}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 p-3 rounded-lg bg-[#0f0f1a] border border-[#2a2a4a] text-xs text-[#aaaacc]">
                  <strong className="text-[#ffd166]">Preprocessing Note:</strong>{' '}
                  <code>customerID</code> was dropped. <code>TotalCharges</code> contained{' '}
                  <strong className="text-[#ff6b9d]">{pipeline.missingTotalChargesBefore}</strong>{' '}
                  whitespace strings which were coerced to numeric and filled with the median (
                  <strong className="text-[#00d4aa]">${pipeline.medianTotalChargesImputed}</strong>).
                </div>
              </div>

              <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-5">
                <h3 className="text-sm font-bold text-[#ffd166] mb-3">
                  Step 6: Overfitting vs Underfitting Generalization Check
                </h3>
                <div className="space-y-3">
                  {pipeline.models.map((m) => (
                    <div
                      key={m.model}
                      className="p-3.5 rounded-lg bg-[#0f0f1a] border border-[#2a2a4a] flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#e0e0ff]">{m.model}</span>
                        <span className="flex items-center gap-1 text-xs text-[#00d4aa] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {m.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs mt-1">
                        <div className="bg-[#1a1a2e] p-2 rounded border border-[#444466]/50">
                          <span className="text-[#aaaacc] block">Train Accuracy</span>
                          <strong className="text-[#7b61ff] text-sm">{m.trainAccuracy}%</strong>
                        </div>
                        <div className="bg-[#1a1a2e] p-2 rounded border border-[#444466]/50">
                          <span className="text-[#aaaacc] block">Test Accuracy</span>
                          <strong className="text-[#00d4aa] text-sm">{m.testAccuracy}%</strong>
                        </div>
                        <div className="bg-[#1a1a2e] p-2 rounded border border-[#444466]/50">
                          <span className="text-[#aaaacc] block">Generalization Gap</span>
                          <strong className="text-[#ffd166] text-sm">{m.gap}% (&lt; 5%)</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EDA VISUALIZATIONS */}
        {activeTab === 'eda' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Contract vs Churn */}
              <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-4">
                <h3 className="text-xs font-bold text-[#ffd166] uppercase tracking-wider mb-3">
                  Contract Type vs Churn
                </h3>
                <div className="space-y-3">
                  {Object.entries(pipeline.contractChurn).map(([contract, counts]) => {
                    const total = counts.No + counts.Yes;
                    const churnPct = Math.round((counts.Yes / total) * 100);
                    return (
                      <div key={contract} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium">{contract}</span>
                          <span className="text-[#aaaacc]">
                            <strong className="text-[#ff6b9d]">{counts.Yes} Churn</strong> ({churnPct}%) /{' '}
                            <strong className="text-[#00d4aa]">{counts.No} No</strong>
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-[#0f0f1a] rounded-full overflow-hidden flex">
                          <div
                            style={{ width: `${100 - churnPct}%` }}
                            className="bg-[#00d4aa] h-full"
                          />
                          <div
                            style={{ width: `${churnPct}%` }}
                            className="bg-[#ff6b9d] h-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Internet Service vs Churn */}
              <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-4">
                <h3 className="text-xs font-bold text-[#ffd166] uppercase tracking-wider mb-3">
                  Internet Service vs Churn
                </h3>
                <div className="space-y-3">
                  {Object.entries(pipeline.internetChurn).map(([service, counts]) => {
                    const total = counts.No + counts.Yes;
                    const churnPct = Math.round((counts.Yes / total) * 100);
                    return (
                      <div key={service} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium">{service}</span>
                          <span className="text-[#aaaacc]">
                            <strong className="text-[#ff6b9d]">{counts.Yes} Churn</strong> ({churnPct}%) /{' '}
                            <strong className="text-[#00d4aa]">{counts.No} No</strong>
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-[#0f0f1a] rounded-full overflow-hidden flex">
                          <div
                            style={{ width: `${100 - churnPct}%` }}
                            className="bg-[#00d4aa] h-full"
                          />
                          <div
                            style={{ width: `${churnPct}%` }}
                            className="bg-[#ff6b9d] h-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Payment Method vs Churn */}
              <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-4">
                <h3 className="text-xs font-bold text-[#ffd166] uppercase tracking-wider mb-3">
                  Payment Method vs Churn
                </h3>
                <div className="space-y-3">
                  {Object.entries(pipeline.paymentChurn).map(([method, counts]) => {
                    const total = counts.No + counts.Yes;
                    const churnPct = Math.round((counts.Yes / total) * 100);
                    return (
                      <div key={method} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium truncate max-w-[150px]">{method}</span>
                          <span className="text-[#aaaacc]">
                            <strong className="text-[#ff6b9d]">{counts.Yes}</strong> ({churnPct}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-[#0f0f1a] rounded-full overflow-hidden flex">
                          <div
                            style={{ width: `${100 - churnPct}%` }}
                            className="bg-[#00d4aa] h-full"
                          />
                          <div
                            style={{ width: `${churnPct}%` }}
                            className="bg-[#ff6b9d] h-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Original Generated Matplotlib Plot */}
            <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-[#ffd166]">
                    Generated EDA Plots (eda_plots.png)
                  </h2>
                  <p className="text-xs text-[#aaaacc]">
                    7-panel Matplotlib/Seaborn figure: Churn Pie, Tenure Histogram, Monthly Charges Boxplot, Contract/Internet/Payment Bars &amp; Correlation Heatmap
                  </p>
                </div>
              </div>
              <div className="rounded-lg overflow-hidden border border-[#2a2a4a] bg-[#0f0f1a]">
                <img
                  src="/eda_plots.png"
                  alt="Exploratory Data Analysis — Telco Churn"
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MODEL EVALUATION */}
        {activeTab === 'evaluation' && (
          <div className="space-y-6">
            {/* Evaluation Metrics Table & Confusion Matrices */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {pipeline.models.map((m, idx) => (
                <div
                  key={m.model}
                  className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#e0e0ff] flex items-center gap-2">
                      <span
                        className={`w-3 h-3 rounded-full ${
                          idx === 0 ? 'bg-[#7b61ff]' : 'bg-[#ff6b9d]'
                        }`}
                      />
                      {m.model}
                    </h3>
                    <span className="text-xs px-2.5 py-1 rounded bg-[#0f0f1a] border border-[#444466] text-[#ffd166]">
                      Test Set (1,409 samples)
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[
                      { label: 'Accuracy', val: m.accuracy },
                      { label: 'Precision', val: m.precision },
                      { label: 'Recall', val: m.recall },
                      { label: 'F1-Score', val: m.f1Score },
                    ].map((metric) => (
                      <div
                        key={metric.label}
                        className="bg-[#0f0f1a] border border-[#2a2a4a] rounded-lg p-2.5"
                      >
                        <div className="text-[11px] text-[#aaaacc]">{metric.label}</div>
                        <div className="text-base font-bold text-[#e0e0ff] mt-0.5">
                          {metric.val}%
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Confusion Matrix Grid */}
                  <div>
                    <div className="text-xs font-semibold text-[#ffd166] mb-2">
                      Confusion Matrix (Actual vs Predicted)
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center text-xs">
                      <div className="bg-[#00d4aa]/15 border border-[#00d4aa]/40 rounded-lg p-3">
                        <div className="text-[#aaaacc]">True Negative (No Churn)</div>
                        <div className="text-xl font-bold text-[#00d4aa] mt-1">
                          {m.confusionMatrix.tn}
                        </div>
                      </div>
                      <div className="bg-[#ff6b9d]/10 border border-[#ff6b9d]/30 rounded-lg p-3">
                        <div className="text-[#aaaacc]">False Positive</div>
                        <div className="text-xl font-bold text-[#ff6b9d] mt-1">
                          {m.confusionMatrix.fp}
                        </div>
                      </div>
                      <div className="bg-[#ffd166]/10 border border-[#ffd166]/30 rounded-lg p-3">
                        <div className="text-[#aaaacc]">False Negative (Missed Churn)</div>
                        <div className="text-xl font-bold text-[#ffd166] mt-1">
                          {m.confusionMatrix.fn}
                        </div>
                      </div>
                      <div className="bg-[#7b61ff]/20 border border-[#7b61ff]/50 rounded-lg p-3">
                        <div className="text-[#aaaacc]">True Positive (Caught Churn)</div>
                        <div className="text-xl font-bold text-[#e0e0ff] mt-1">
                          {m.confusionMatrix.tp}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Generated Evaluation Results Plot */}
            <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-5">
              <div className="mb-4">
                <h2 className="text-base font-bold text-[#ffd166]">
                  Generated Model Evaluation Plots (evaluation_results.png)
                </h2>
                <p className="text-xs text-[#aaaacc]">
                  Metric Comparison Bar Chart, Confusion Matrices (LR &amp; KNN), Polar Radar Chart, KNN K-Value Tuning (k=1..20), and Summary Table
                </p>
              </div>
              <div className="rounded-lg overflow-hidden border border-[#2a2a4a] bg-[#0f0f1a]">
                <img
                  src="/evaluation_results.png"
                  alt="Model Evaluation Results — Churn Prediction"
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LIVE CHURN SIMULATOR (LR + KNN k=11) */}
        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={runPrediction}
              className="lg:col-span-5 bg-[#1a1a2e] border border-[#444466] rounded-xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#ffd166] flex items-center gap-2">
                  <Sliders className="w-4 h-4" /> Customer Profile Input
                </h2>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-[#7b61ff] hover:bg-[#684de8] text-white text-xs font-semibold transition cursor-pointer flex items-center gap-1"
                >
                  <Zap className="w-3.5 h-3.5" /> Predict Churn
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#aaaacc] mb-1">
                    Tenure (Months): <strong className="text-[#e0e0ff]">{simForm.tenure}</strong>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={72}
                    value={simForm.tenure}
                    onChange={(e) => handleSimChange('tenure', Number(e.target.value))}
                    className="w-full accent-[#7b61ff] cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[#aaaacc] mb-1">
                    Monthly Charges ($):{' '}
                    <strong className="text-[#e0e0ff]">${simForm.MonthlyCharges}</strong>
                  </label>
                  <input
                    type="range"
                    min={18}
                    max={120}
                    step={0.5}
                    value={simForm.MonthlyCharges}
                    onChange={(e) => handleSimChange('MonthlyCharges', Number(e.target.value))}
                    className="w-full accent-[#ff6b9d] cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[#aaaacc] mb-1">Contract Type</label>
                  <select
                    value={simForm.Contract}
                    onChange={(e) => handleSimChange('Contract', e.target.value)}
                    className="w-full bg-[#0f0f1a] border border-[#444466] rounded-lg px-2.5 py-2 text-[#e0e0ff]"
                  >
                    <option value="Month-to-month">Month-to-month</option>
                    <option value="One year">One year</option>
                    <option value="Two year">Two year</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#aaaacc] mb-1">Internet Service</label>
                  <select
                    value={simForm.InternetService}
                    onChange={(e) => handleSimChange('InternetService', e.target.value)}
                    className="w-full bg-[#0f0f1a] border border-[#444466] rounded-lg px-2.5 py-2 text-[#e0e0ff]"
                  >
                    <option value="Fiber optic">Fiber optic</option>
                    <option value="DSL">DSL</option>
                    <option value="No">No internet service</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#aaaacc] mb-1">Payment Method</label>
                  <select
                    value={simForm.PaymentMethod}
                    onChange={(e) => handleSimChange('PaymentMethod', e.target.value)}
                    className="w-full bg-[#0f0f1a] border border-[#444466] rounded-lg px-2.5 py-2 text-[#e0e0ff]"
                  >
                    <option value="Electronic check">Electronic check</option>
                    <option value="Mailed check">Mailed check</option>
                    <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                    <option value="Credit card (automatic)">Credit card (automatic)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#aaaacc] mb-1">Online Security</label>
                  <select
                    value={simForm.OnlineSecurity}
                    onChange={(e) => handleSimChange('OnlineSecurity', e.target.value)}
                    className="w-full bg-[#0f0f1a] border border-[#444466] rounded-lg px-2.5 py-2 text-[#e0e0ff]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#aaaacc] mb-1">Tech Support</label>
                  <select
                    value={simForm.TechSupport}
                    onChange={(e) => handleSimChange('TechSupport', e.target.value)}
                    className="w-full bg-[#0f0f1a] border border-[#444466] rounded-lg px-2.5 py-2 text-[#e0e0ff]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#aaaacc] mb-1">Paperless Billing</label>
                  <select
                    value={simForm.PaperlessBilling}
                    onChange={(e) => handleSimChange('PaperlessBilling', e.target.value)}
                    className="w-full bg-[#0f0f1a] border border-[#444466] rounded-lg px-2.5 py-2 text-[#e0e0ff]"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#aaaacc] mb-1">Senior Citizen</label>
                  <select
                    value={simForm.SeniorCitizen}
                    onChange={(e) => handleSimChange('SeniorCitizen', Number(e.target.value))}
                    className="w-full bg-[#0f0f1a] border border-[#444466] rounded-lg px-2.5 py-2 text-[#e0e0ff]"
                  >
                    <option value={0}>No (0)</option>
                    <option value={1}>Yes (1)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#aaaacc] mb-1">Partner</label>
                  <select
                    value={simForm.Partner}
                    onChange={(e) => handleSimChange('Partner', e.target.value)}
                    className="w-full bg-[#0f0f1a] border border-[#444466] rounded-lg px-2.5 py-2 text-[#e0e0ff]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
              </div>
            </form>

            {/* Prediction Output */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Logistic Regression Card */}
                <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-5">
                  <div className="text-xs text-[#aaaacc] font-medium flex items-center justify-between">
                    <span>Model 1: Logistic Regression</span>
                    <span className="text-[10px] text-[#00d4aa] font-mono">Real-Time In-Browser</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span
                      className={`text-2xl font-bold ${
                        predictionResult.logisticRegression.prediction === 'Yes'
                          ? 'text-[#ff6b9d]'
                          : 'text-[#00d4aa]'
                      }`}
                    >
                      {predictionResult.logisticRegression.prediction === 'Yes'
                        ? 'CHURN RISK'
                        : 'NO CHURN'}
                    </span>
                    <span className="text-lg font-bold text-[#e0e0ff]">
                      {predictionResult.logisticRegression.churnProbability}% prob
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#0f0f1a] rounded-full overflow-hidden mt-3">
                    <div
                      style={{
                        width: `${predictionResult.logisticRegression.churnProbability}%`,
                      }}
                      className={`h-full transition-all duration-300 ${
                        predictionResult.logisticRegression.prediction === 'Yes'
                          ? 'bg-[#ff6b9d]'
                          : 'bg-[#00d4aa]'
                      }`}
                    />
                  </div>
                </div>

                {/* KNN k=11 Card */}
                <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-5">
                  <div className="text-xs text-[#aaaacc] font-medium flex items-center justify-between">
                    <span>Model 2: K-Nearest Neighbors (k=11)</span>
                    <span className="text-[10px] text-[#ffd166] font-mono">Euclidean Distance</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span
                      className={`text-2xl font-bold ${
                        predictionResult.knn.prediction === 'Yes'
                          ? 'text-[#ff6b9d]'
                          : 'text-[#00d4aa]'
                      }`}
                    >
                      {predictionResult.knn.prediction === 'Yes' ? 'CHURN RISK' : 'NO CHURN'}
                    </span>
                    <span className="text-sm font-bold text-[#ffd166]">
                      {predictionResult.knn.churnVotes} / 11 Neighbors Churned
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#0f0f1a] rounded-full overflow-hidden mt-3">
                    <div
                      style={{ width: `${predictionResult.knn.churnProbability}%` }}
                      className={`h-full transition-all duration-300 ${
                        predictionResult.knn.prediction === 'Yes'
                          ? 'bg-[#ff6b9d]'
                          : 'bg-[#00d4aa]'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Nearest Neighbors Table from Bundled Telco Dataset */}
              <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-5">
                <h3 className="text-xs font-bold text-[#ffd166] uppercase tracking-wider mb-3">
                  Top 5 Closest Customers in Telco Dataset (KNN Euclidean Distance)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#444466] text-[#aaaacc]">
                        <th className="py-2">Customer ID</th>
                        <th className="py-2">Distance</th>
                        <th className="py-2">Tenure</th>
                        <th className="py-2">Monthly ($)</th>
                        <th className="py-2">Contract</th>
                        <th className="py-2">Actual Churn</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2a2a4a]">
                      {predictionResult.knn.nearestNeighbors.map((n) => (
                        <tr key={n.customerID}>
                          <td className="py-2 font-mono text-[#7b61ff]">{n.customerID}</td>
                          <td className="py-2">{n.dist}</td>
                          <td className="py-2">{n.tenure} mos</td>
                          <td className="py-2">${n.MonthlyCharges}</td>
                          <td className="py-2">{n.Contract}</td>
                          <td className="py-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                n.churn === 'Yes'
                                  ? 'bg-[#ff6b9d]/20 text-[#ff6b9d]'
                                  : 'bg-[#00d4aa]/20 text-[#00d4aa]'
                              }`}
                            >
                              {n.churn}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: DATASET EXPLORER */}
        {activeTab === 'dataset' && (
          <div className="bg-[#1a1a2e] border border-[#444466] rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#ffd166] flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4" /> WA_Fn-UseC_-Telco-Customer-Churn.csv
                </h2>
                <p className="text-xs text-[#aaaacc]">
                  Showing {pagedCustomers.length} of {filteredCustomers.length} filtered records ({pipeline.totalRows.toLocaleString()} total dataset rows)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#aaaacc] absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search ID, payment, service..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    className="bg-[#0f0f1a] border border-[#444466] rounded-lg pl-8 pr-3 py-1.5 text-[#e0e0ff]"
                  />
                </div>

                <select
                  value={churnFilter}
                  onChange={(e) => {
                    setChurnFilter(e.target.value);
                    setPage(1);
                  }}
                  className="bg-[#0f0f1a] border border-[#444466] rounded-lg px-2.5 py-1.5 text-[#e0e0ff]"
                >
                  <option value="ALL">All Churn Status</option>
                  <option value="Yes">Churn = Yes</option>
                  <option value="No">Churn = No</option>
                </select>

                <select
                  value={contractFilter}
                  onChange={(e) => {
                    setContractFilter(e.target.value);
                    setPage(1);
                  }}
                  className="bg-[#0f0f1a] border border-[#444466] rounded-lg px-2.5 py-1.5 text-[#e0e0ff]"
                >
                  <option value="ALL">All Contracts</option>
                  <option value="Month-to-month">Month-to-month</option>
                  <option value="One year">One year</option>
                  <option value="Two year">Two year</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#444466] text-[#aaaacc]">
                    <th className="py-2.5 px-2">Customer ID</th>
                    <th className="py-2.5 px-2">Gender</th>
                    <th className="py-2.5 px-2">Tenure</th>
                    <th className="py-2.5 px-2">Internet</th>
                    <th className="py-2.5 px-2">Contract</th>
                    <th className="py-2.5 px-2">Payment Method</th>
                    <th className="py-2.5 px-2">Monthly ($)</th>
                    <th className="py-2.5 px-2">Total ($)</th>
                    <th className="py-2.5 px-2">Churn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a2a4a]">
                  {pagedCustomers.map((c) => (
                    <tr key={c.customerID} className="hover:bg-[#2a2a4a]/30">
                      <td className="py-2 px-2 font-mono text-[#7b61ff]">{c.customerID}</td>
                      <td className="py-2 px-2">{c.gender}</td>
                      <td className="py-2 px-2">{c.tenure}m</td>
                      <td className="py-2 px-2">{c.InternetService}</td>
                      <td className="py-2 px-2">{c.Contract}</td>
                      <td className="py-2 px-2">{c.PaymentMethod}</td>
                      <td className="py-2 px-2">${c.MonthlyCharges}</td>
                      <td className="py-2 px-2">${c.TotalCharges}</td>
                      <td className="py-2 px-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            c.Churn === 'Yes'
                              ? 'bg-[#ff6b9d]/20 text-[#ff6b9d]'
                              : 'bg-[#00d4aa]/20 text-[#00d4aa]'
                          }`}
                        >
                          {c.Churn}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-2 text-xs text-[#aaaacc]">
              <span>
                Page {currentPageSafe} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={currentPageSafe <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded bg-[#0f0f1a] border border-[#444466] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  disabled={currentPageSafe >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1 rounded bg-[#0f0f1a] border border-[#444466] disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
