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

  const [trained, setTrained] = useState<{logistic:number;knn:number} | null>(null);
  const [apiStatus, setApiStatus] = useState('Not requested');
  const runTrainedPrediction = async () => {
    setTrained(null); setApiStatus('Requesting trained models…');
    try {
      const base = (import.meta as ImportMeta & {env: Record<string,string | undefined>}).env.VITE_ML_API_URL || '/ml-api';
      const response = await fetch(base + '/predict', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(simForm)});
      if (!response.ok) throw new Error('Inference request failed');
      const {probabilities} = await response.json();
      if (!['logistic','knn'].every(k => typeof probabilities?.[k] === 'number' && probabilities[k] >= 0 && probabilities[k] <= 1)) throw new Error('Invalid response');
      setTrained(probabilities); setApiStatus('Trained model response for submitted profile');
    } catch { setApiStatus('Trained API unavailable. Prototype estimates are not trained predictions.'); }
  };
  const [baseline, setBaseline] = useState<PredictionInput | null>(null);
  const [analysis, setAnalysis] = useState<{profile: PredictionInput; contributions: {feature:string;log_odds:number}[]; probability:number} | null>(null);
  const [comparison, setComparison] = useState<{baseline: Record<string,number>; alternative: Record<string,number>; delta: Record<string,number>} | null>(null);
  const [analysisStatus, setAnalysisStatus] = useState('');
  const [analysisBusy, setAnalysisBusy] = useState(false);
  const analyze = async (mode: 'explain' | 'scenario') => {
    const profile = {...simForm};
    setAnalysisBusy(true); setAnalysisStatus('Requesting trained model analysis…');
    setAnalysis(null); setComparison(null);
    try {
      const base = (import.meta as ImportMeta & {env: Record<string,string | undefined>}).env.VITE_ML_API_URL || '/ml-api';
      const response = await fetch(base + '/' + mode, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(mode === 'explain' ? profile : {baseline, alternative:profile})});
      if (!response.ok) throw new Error('Analysis request failed');
      const data = await response.json();
      if (mode === 'explain') {
        if (!Array.isArray(data.contributions) || !data.contributions.every((c: {feature:string;log_odds:number}) => typeof c.feature === 'string' && Number.isFinite(c.log_odds)) || !Number.isFinite(data.probability) || data.probability < 0 || data.probability > 1) throw new Error('Invalid explanation');
        setAnalysis({profile, contributions:data.contributions, probability:data.probability});
      } else {
        if (!['logistic','knn'].every(k => [data.baseline?.[k],data.alternative?.[k]].every(v => Number.isFinite(v) && v >= 0 && v <= 1) && Number.isFinite(data.delta?.[k]))) throw new Error('Invalid comparison');
        setComparison(data);
      }
      setAnalysisStatus('Results for the submitted profile snapshot.');
    } catch { setAnalysisStatus('Trained analysis unavailable. No prototype substitute is shown.'); }
    finally { setAnalysisBusy(false); }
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
    <div className="workspace-shell min-h-screen">
      {/* Header matching Python script banner */}
      <aside className="workspace-nav">
        <div className="brand"><Activity size={24}/><strong>RetainIQ</strong></div>
        <p className="nav-caption">RETENTION WORKSPACE</p>
        <nav aria-label="Workspace">
          {([
            {id:'overview',label:'Overview',icon:Layers},
            {id:'dataset',label:'Customers',icon:Database},
            {id:'eda',label:'Risk explorer',icon:BarChart3},
            {id:'simulator',label:'Prediction lab',icon:Sliders},
            {id:'evaluation',label:'Model performance',icon:GitCompare},
          ] as const).map(({id,label,icon:Icon})=><button key={id} aria-current={activeTab===id?'page':undefined} onClick={()=>setActiveTab(id)}><Icon size={18}/>{label}</button>)}
        </nav>
        <div className="nav-note">Research dataset<br/>Telco customer churn</div>
      </aside>
      <div className="workspace-body">
      <header className="workspace-header"><div><p className="nav-caption">CUSTOMER INTELLIGENCE</p><h1>{({overview:'Retention overview',dataset:'Customer directory',eda:'Risk explorer',simulator:'Prediction lab',evaluation:'Model performance'})[activeTab]}</h1></div><span className="dataset-label">Historical dataset · {pipeline.totalRows.toLocaleString()} records</span></header>
      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 space-y-6">
        {activeTab === "simulator" && <p role="status" className="notice">Browser estimates below are legacy prototypes, separate from trained model results.</p>}
        {activeTab === 'simulator' && <section className="bg-white border rounded-xl p-4 space-y-2"><h2 className="font-semibold">Trained model inference</h2><button type="button" className="border rounded px-3 py-2" onClick={runTrainedPrediction}>Predict submitted profile</button><p role="status">{apiStatus}</p>{trained && <p>Logistic regression: {(trained.logistic*100).toFixed(1)}% · KNN: {(trained.knn*100).toFixed(1)}%</p>}</section>}
        {activeTab === 'simulator' && <section className="bg-white border rounded-xl p-5 space-y-3">
          <h2 className="font-semibold">Model explanations and scenario comparison</h2>
          <p className="text-sm">Save a baseline, edit the profile below, then compare. Changes are model sensitivity estimates, not causal effects.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={analysisBusy} className="border rounded px-3 py-2" onClick={()=>analyze('explain')}>Explain current profile</button>
            <button type="button" disabled={analysisBusy} className="border rounded px-3 py-2" onClick={()=>{setBaseline({...simForm});setComparison(null);setAnalysisStatus('Baseline saved. Edit the profile before comparing.');}}>Save baseline</button>
            <button type="button" disabled={!baseline || analysisBusy} className="border rounded px-3 py-2 disabled:opacity-50" onClick={()=>analyze('scenario')}>Compare with baseline</button>
          </div>
          <p role="status">{analysisStatus}</p>
          {baseline && <p className="text-xs">Saved baseline: {baseline.Contract}, {baseline.tenure} months, ${baseline.MonthlyCharges}/month.</p>}
          {analysis && <div className="space-y-2"><p>Logistic regression: {(analysis.probability*100).toFixed(1)}% churn probability. Submitted contract: {analysis.profile.Contract}.</p><p className="text-xs">Largest absolute contributions to log-odds (not percentage points).</p>{[...analysis.contributions].sort((a,b)=>Math.abs(b.log_odds)-Math.abs(a.log_odds)).slice(0,8).map(c=><div key={c.feature}><div className="flex justify-between text-xs gap-2"><span>{c.feature}</span><span>{c.log_odds.toFixed(3)}</span></div><div className="h-2 bg-slate-100 rounded"><div className={c.log_odds>=0?'h-2 bg-rose-600 rounded':'h-2 bg-teal-600 rounded'} style={{width:Math.min(100,Math.abs(c.log_odds)/Math.max(...analysis.contributions.map(x=>Math.abs(x.log_odds)),0.001)*100)+'%'}}/></div></div>)}</div>}
          {comparison && <div className="space-y-2">{['logistic','knn'].map(k=><p key={k}>{k === 'logistic'?'Logistic regression':'KNN'}: {(comparison.baseline[k]*100).toFixed(1)}% → {(comparison.alternative[k]*100).toFixed(1)}% ({(comparison.delta[k]*100).toFixed(1)} percentage points)</p>)}</div>}
        </section>}
        <p className="text-xs text-[#526575]">Historical research metrics below are from the legacy experiment, not the new trained API.</p>
        {/* Top KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-4">
            <span className="text-xs text-[#526575]">Total Customers</span>
            <div className="text-2xl font-bold text-[#172b3a] mt-1">
              {pipeline.totalRows.toLocaleString()}
            </div>
            <span className="text-xs text-[#087e78]">
              Train: {pipeline.trainSamples} | Test: {pipeline.testSamples} (80/20)
            </span>
          </div>

          <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-4">
            <span className="text-xs text-[#526575]">Overall Churn Rate</span>
            <div className="text-2xl font-bold text-[#b4233a] mt-1">
              {pipeline.churnDistribution.churnRate}%
            </div>
            <span className="text-xs text-[#526575]">
              {pipeline.churnDistribution.Yes.toLocaleString()} Churn /{' '}
              {pipeline.churnDistribution.No.toLocaleString()} Retained
            </span>
          </div>

          <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-4">
            <span className="text-xs text-[#526575]">Logistic Regression Acc</span>
            <div className="text-2xl font-bold text-[#087e78] mt-1">
              {pipeline.models[0].accuracy}%
            </div>
            <span className="text-xs text-[#087e78]">
              Recall: {pipeline.models[0].recall}% &bull; F1: {pipeline.models[0].f1Score}%
            </span>
          </div>

          <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-4">
            <span className="text-xs text-[#526575]">KNN (k=11) Accuracy</span>
            <div className="text-2xl font-bold text-[#925c12] mt-1">
              {pipeline.models[1].accuracy}%
            </div>
            <span className="text-xs text-[#526575]">
              Recall: {pipeline.models[1].recall}% &bull; F1: {pipeline.models[1].f1Score}%
            </span>
          </div>
        </div>

        {/* TAB 1: OVERVIEW & PIPELINE STEPS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Pipeline 9 Steps Grid */}
            <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5">
              <h2 className="text-base font-bold text-[#925c12] flex items-center gap-2 mb-4">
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
                    className="bg-[#f4f6f8]/80 border border-[#e4eaee] rounded-lg p-3.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#087e78]">{item.step}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-[#087e78]/15 text-[#087e78]">
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-xs text-[#526575] mt-2 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Numeric Statistics Table & Overfitting Check */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5">
                <h3 className="text-sm font-bold text-[#925c12] mb-3">
                  Numeric Features Summary Statistics (df.describe())
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#d7e0e6] text-[#526575]">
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
                    <tbody className="divide-y divide-[#e4eaee]">
                      {(['tenure', 'MonthlyCharges', 'TotalCharges'] as const).map((col) => {
                        const s = pipeline.stats[col];
                        return (
                          <tr key={col} className="hover:bg-[#e4eaee]/30">
                            <td className="py-2.5 pr-3 font-semibold text-[#172b3a]">{col}</td>
                            <td className="py-2.5 px-2">{s.mean}</td>
                            <td className="py-2.5 px-2">{s.std}</td>
                            <td className="py-2.5 px-2">{s.min}</td>
                            <td className="py-2.5 px-2">{s.q25}</td>
                            <td className="py-2.5 px-2 text-[#087e78] font-medium">{s.median}</td>
                            <td className="py-2.5 px-2">{s.q75}</td>
                            <td className="py-2.5 pl-2">{s.max}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 p-3 rounded-lg bg-[#f4f6f8] border border-[#e4eaee] text-xs text-[#526575]">
                  <strong className="text-[#925c12]">Preprocessing Note:</strong>{' '}
                  <code>customerID</code> was dropped. <code>TotalCharges</code> contained{' '}
                  <strong className="text-[#b4233a]">{pipeline.missingTotalChargesBefore}</strong>{' '}
                  whitespace strings which were coerced to numeric and filled with the median (
                  <strong className="text-[#087e78]">${pipeline.medianTotalChargesImputed}</strong>).
                </div>
              </div>

              <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5">
                <h3 className="text-sm font-bold text-[#925c12] mb-3">
                  Step 6: Overfitting vs Underfitting Generalization Check
                </h3>
                <div className="space-y-3">
                  {pipeline.models.map((m) => (
                    <div
                      key={m.model}
                      className="p-3.5 rounded-lg bg-[#f4f6f8] border border-[#e4eaee] flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#172b3a]">{m.model}</span>
                        <span className="flex items-center gap-1 text-xs text-[#087e78] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {m.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs mt-1">
                        <div className="bg-[#ffffff] p-2 rounded border border-[#d7e0e6]/50">
                          <span className="text-[#526575] block">Train Accuracy</span>
                          <strong className="text-[#087e78] text-sm">{m.trainAccuracy}%</strong>
                        </div>
                        <div className="bg-[#ffffff] p-2 rounded border border-[#d7e0e6]/50">
                          <span className="text-[#526575] block">Test Accuracy</span>
                          <strong className="text-[#087e78] text-sm">{m.testAccuracy}%</strong>
                        </div>
                        <div className="bg-[#ffffff] p-2 rounded border border-[#d7e0e6]/50">
                          <span className="text-[#526575] block">Generalization Gap</span>
                          <strong className="text-[#925c12] text-sm">{m.gap}% (&lt; 5%)</strong>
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
              <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-4">
                <h3 className="text-xs font-bold text-[#925c12] uppercase tracking-wider mb-3">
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
                          <span className="text-[#526575]">
                            <strong className="text-[#b4233a]">{counts.Yes} Churn</strong> ({churnPct}%) /{' '}
                            <strong className="text-[#087e78]">{counts.No} No</strong>
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-[#f4f6f8] rounded-full overflow-hidden flex">
                          <div
                            style={{ width: `${100 - churnPct}%` }}
                            className="bg-[#087e78] h-full"
                          />
                          <div
                            style={{ width: `${churnPct}%` }}
                            className="bg-[#b4233a] h-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Internet Service vs Churn */}
              <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-4">
                <h3 className="text-xs font-bold text-[#925c12] uppercase tracking-wider mb-3">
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
                          <span className="text-[#526575]">
                            <strong className="text-[#b4233a]">{counts.Yes} Churn</strong> ({churnPct}%) /{' '}
                            <strong className="text-[#087e78]">{counts.No} No</strong>
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-[#f4f6f8] rounded-full overflow-hidden flex">
                          <div
                            style={{ width: `${100 - churnPct}%` }}
                            className="bg-[#087e78] h-full"
                          />
                          <div
                            style={{ width: `${churnPct}%` }}
                            className="bg-[#b4233a] h-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Payment Method vs Churn */}
              <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-4">
                <h3 className="text-xs font-bold text-[#925c12] uppercase tracking-wider mb-3">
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
                          <span className="text-[#526575]">
                            <strong className="text-[#b4233a]">{counts.Yes}</strong> ({churnPct}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-[#f4f6f8] rounded-full overflow-hidden flex">
                          <div
                            style={{ width: `${100 - churnPct}%` }}
                            className="bg-[#087e78] h-full"
                          />
                          <div
                            style={{ width: `${churnPct}%` }}
                            className="bg-[#b4233a] h-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Original Generated Matplotlib Plot */}
            <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-[#925c12]">
                    Generated EDA Plots (eda_plots.png)
                  </h2>
                  <p className="text-xs text-[#526575]">
                    7-panel Matplotlib/Seaborn figure: Churn Pie, Tenure Histogram, Monthly Charges Boxplot, Contract/Internet/Payment Bars &amp; Correlation Heatmap
                  </p>
                </div>
              </div>
              <div className="rounded-lg overflow-hidden border border-[#e4eaee] bg-[#f4f6f8]">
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
                  className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#172b3a] flex items-center gap-2">
                      <span
                        className={`w-3 h-3 rounded-full ${
                          idx === 0 ? 'bg-[#087e78]' : 'bg-[#b4233a]'
                        }`}
                      />
                      {m.model}
                    </h3>
                    <span className="text-xs px-2.5 py-1 rounded bg-[#f4f6f8] border border-[#d7e0e6] text-[#925c12]">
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
                        className="bg-[#f4f6f8] border border-[#e4eaee] rounded-lg p-2.5"
                      >
                        <div className="text-[11px] text-[#526575]">{metric.label}</div>
                        <div className="text-base font-bold text-[#172b3a] mt-0.5">
                          {metric.val}%
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Confusion Matrix Grid */}
                  <div>
                    <div className="text-xs font-semibold text-[#925c12] mb-2">
                      Confusion Matrix (Actual vs Predicted)
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center text-xs">
                      <div className="bg-[#087e78]/15 border border-[#087e78]/40 rounded-lg p-3">
                        <div className="text-[#526575]">True Negative (No Churn)</div>
                        <div className="text-xl font-bold text-[#087e78] mt-1">
                          {m.confusionMatrix.tn}
                        </div>
                      </div>
                      <div className="bg-[#b4233a]/10 border border-[#b4233a]/30 rounded-lg p-3">
                        <div className="text-[#526575]">False Positive</div>
                        <div className="text-xl font-bold text-[#b4233a] mt-1">
                          {m.confusionMatrix.fp}
                        </div>
                      </div>
                      <div className="bg-[#925c12]/10 border border-[#925c12]/30 rounded-lg p-3">
                        <div className="text-[#526575]">False Negative (Missed Churn)</div>
                        <div className="text-xl font-bold text-[#925c12] mt-1">
                          {m.confusionMatrix.fn}
                        </div>
                      </div>
                      <div className="bg-[#087e78]/20 border border-[#087e78]/50 rounded-lg p-3">
                        <div className="text-[#526575]">True Positive (Caught Churn)</div>
                        <div className="text-xl font-bold text-[#172b3a] mt-1">
                          {m.confusionMatrix.tp}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Generated Evaluation Results Plot */}
            <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5">
              <div className="mb-4">
                <h2 className="text-base font-bold text-[#925c12]">
                  Generated Model Evaluation Plots (evaluation_results.png)
                </h2>
                <p className="text-xs text-[#526575]">
                  Metric Comparison Bar Chart, Confusion Matrices (LR &amp; KNN), Polar Radar Chart, KNN K-Value Tuning (k=1..20), and Summary Table
                </p>
              </div>
              <div className="rounded-lg overflow-hidden border border-[#e4eaee] bg-[#f4f6f8]">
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
              className="lg:col-span-5 bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#925c12] flex items-center gap-2">
                  <Sliders className="w-4 h-4" /> Customer Profile Input
                </h2>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-[#087e78] hover:bg-[#08665f] text-white text-xs font-semibold transition cursor-pointer flex items-center gap-1"
                >
                  <Zap className="w-3.5 h-3.5" /> Predict Churn
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#526575] mb-1">
                    Tenure (Months): <strong className="text-[#172b3a]">{simForm.tenure}</strong>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={72}
                    value={simForm.tenure}
                    onChange={(e) => handleSimChange('tenure', Number(e.target.value))}
                    className="w-full accent-[#087e78] cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[#526575] mb-1">
                    Monthly Charges ($):{' '}
                    <strong className="text-[#172b3a]">${simForm.MonthlyCharges}</strong>
                  </label>
                  <input
                    type="range"
                    min={18}
                    max={120}
                    step={0.5}
                    value={simForm.MonthlyCharges}
                    onChange={(e) => handleSimChange('MonthlyCharges', Number(e.target.value))}
                    className="w-full accent-[#b4233a] cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[#526575] mb-1">Contract Type</label>
                  <select
                    value={simForm.Contract}
                    onChange={(e) => handleSimChange('Contract', e.target.value)}
                    className="w-full bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg px-2.5 py-2 text-[#172b3a]"
                  >
                    <option value="Month-to-month">Month-to-month</option>
                    <option value="One year">One year</option>
                    <option value="Two year">Two year</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#526575] mb-1">Internet Service</label>
                  <select
                    value={simForm.InternetService}
                    onChange={(e) => handleSimChange('InternetService', e.target.value)}
                    className="w-full bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg px-2.5 py-2 text-[#172b3a]"
                  >
                    <option value="Fiber optic">Fiber optic</option>
                    <option value="DSL">DSL</option>
                    <option value="No">No internet service</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#526575] mb-1">Payment Method</label>
                  <select
                    value={simForm.PaymentMethod}
                    onChange={(e) => handleSimChange('PaymentMethod', e.target.value)}
                    className="w-full bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg px-2.5 py-2 text-[#172b3a]"
                  >
                    <option value="Electronic check">Electronic check</option>
                    <option value="Mailed check">Mailed check</option>
                    <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                    <option value="Credit card (automatic)">Credit card (automatic)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#526575] mb-1">Online Security</label>
                  <select
                    value={simForm.OnlineSecurity}
                    onChange={(e) => handleSimChange('OnlineSecurity', e.target.value)}
                    className="w-full bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg px-2.5 py-2 text-[#172b3a]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#526575] mb-1">Tech Support</label>
                  <select
                    value={simForm.TechSupport}
                    onChange={(e) => handleSimChange('TechSupport', e.target.value)}
                    className="w-full bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg px-2.5 py-2 text-[#172b3a]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#526575] mb-1">Paperless Billing</label>
                  <select
                    value={simForm.PaperlessBilling}
                    onChange={(e) => handleSimChange('PaperlessBilling', e.target.value)}
                    className="w-full bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg px-2.5 py-2 text-[#172b3a]"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#526575] mb-1">Senior Citizen</label>
                  <select
                    value={simForm.SeniorCitizen}
                    onChange={(e) => handleSimChange('SeniorCitizen', Number(e.target.value))}
                    className="w-full bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg px-2.5 py-2 text-[#172b3a]"
                  >
                    <option value={0}>No (0)</option>
                    <option value={1}>Yes (1)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#526575] mb-1">Partner</label>
                  <select
                    value={simForm.Partner}
                    onChange={(e) => handleSimChange('Partner', e.target.value)}
                    className="w-full bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg px-2.5 py-2 text-[#172b3a]"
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
                <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5">
                  <div className="text-xs text-[#526575] font-medium flex items-center justify-between">
                    <span>Model 1: Logistic Regression</span>
                    <span className="text-[10px] text-[#087e78] font-mono">Prototype estimate</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span
                      className={`text-2xl font-bold ${
                        predictionResult.logisticRegression.prediction === 'Yes'
                          ? 'text-[#b4233a]'
                          : 'text-[#087e78]'
                      }`}
                    >
                      {predictionResult.logisticRegression.prediction === 'Yes'
                        ? 'CHURN RISK'
                        : 'NO CHURN'}
                    </span>
                    <span className="text-lg font-bold text-[#172b3a]">
                      {predictionResult.logisticRegression.churnProbability}% prob
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#f4f6f8] rounded-full overflow-hidden mt-3">
                    <div
                      style={{
                        width: `${predictionResult.logisticRegression.churnProbability}%`,
                      }}
                      className={`h-full transition-all duration-300 ${
                        predictionResult.logisticRegression.prediction === 'Yes'
                          ? 'bg-[#b4233a]'
                          : 'bg-[#087e78]'
                      }`}
                    />
                  </div>
                </div>

                {/* KNN k=11 Card */}
                <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5">
                  <div className="text-xs text-[#526575] font-medium flex items-center justify-between">
                    <span>Model 2: K-Nearest Neighbors (k=11)</span>
                    <span className="text-[10px] text-[#925c12] font-mono">Prototype distance</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span
                      className={`text-2xl font-bold ${
                        predictionResult.knn.prediction === 'Yes'
                          ? 'text-[#b4233a]'
                          : 'text-[#087e78]'
                      }`}
                    >
                      {predictionResult.knn.prediction === 'Yes' ? 'CHURN RISK' : 'NO CHURN'}
                    </span>
                    <span className="text-sm font-bold text-[#925c12]">
                      {predictionResult.knn.churnVotes} / 11 Neighbors Churned
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#f4f6f8] rounded-full overflow-hidden mt-3">
                    <div
                      style={{ width: `${predictionResult.knn.churnProbability}%` }}
                      className={`h-full transition-all duration-300 ${
                        predictionResult.knn.prediction === 'Yes'
                          ? 'bg-[#b4233a]'
                          : 'bg-[#087e78]'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Nearest Neighbors Table from Bundled Telco Dataset */}
              <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5">
                <h3 className="text-xs font-bold text-[#925c12] uppercase tracking-wider mb-3">
                  Top 5 Closest Customers in Telco Dataset (KNN Euclidean Distance)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#d7e0e6] text-[#526575]">
                        <th className="py-2">Customer ID</th>
                        <th className="py-2">Distance</th>
                        <th className="py-2">Tenure</th>
                        <th className="py-2">Monthly ($)</th>
                        <th className="py-2">Contract</th>
                        <th className="py-2">Actual Churn</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e4eaee]">
                      {predictionResult.knn.nearestNeighbors.map((n) => (
                        <tr key={n.customerID}>
                          <td className="py-2 font-mono text-[#087e78]">{n.customerID}</td>
                          <td className="py-2">{n.dist}</td>
                          <td className="py-2">{n.tenure} mos</td>
                          <td className="py-2">${n.MonthlyCharges}</td>
                          <td className="py-2">{n.Contract}</td>
                          <td className="py-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                n.churn === 'Yes'
                                  ? 'bg-[#b4233a]/20 text-[#b4233a]'
                                  : 'bg-[#087e78]/20 text-[#087e78]'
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

        {activeTab === 'dataset' && <DatasetAnalytics />}
        {/* TAB 5: DATASET EXPLORER */}
        {activeTab === 'dataset' && (
          <div className="bg-[#ffffff] border border-[#d7e0e6] rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#925c12] flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4" /> WA_Fn-UseC_-Telco-Customer-Churn.csv
                </h2>
                <p className="text-xs text-[#526575]">
                  Bundled sample: showing {pagedCustomers.length} of {filteredCustomers.length} filtered sample records ({pipeline.totalRows.toLocaleString()} total dataset rows)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#526575] absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search ID, payment, service..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    className="bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg pl-8 pr-3 py-1.5 text-[#172b3a]"
                  />
                </div>

                <select
                  value={churnFilter}
                  onChange={(e) => {
                    setChurnFilter(e.target.value);
                    setPage(1);
                  }}
                  className="bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg px-2.5 py-1.5 text-[#172b3a]"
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
                  className="bg-[#f4f6f8] border border-[#d7e0e6] rounded-lg px-2.5 py-1.5 text-[#172b3a]"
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
                  <tr className="border-b border-[#d7e0e6] text-[#526575]">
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
                <tbody className="divide-y divide-[#e4eaee]">
                  {pagedCustomers.map((c) => (
                    <tr key={c.customerID} className="hover:bg-[#e4eaee]/30">
                      <td className="py-2 px-2 font-mono text-[#087e78]">{c.customerID}</td>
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
                              ? 'bg-[#b4233a]/20 text-[#b4233a]'
                              : 'bg-[#087e78]/20 text-[#087e78]'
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

            <div className="flex items-center justify-between pt-2 text-xs text-[#526575]">
              <span>
                Page {currentPageSafe} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={currentPageSafe <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded bg-[#f4f6f8] border border-[#d7e0e6] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  disabled={currentPageSafe >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1 rounded bg-[#f4f6f8] border border-[#d7e0e6] disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      </div>
    </div>
  );
}

type Segment = {customers:number; churned:number; observed_churn_rate:number|null};
type Analytics = {dataset_customers:number; summary:Segment; segments:Record<string,(Segment & {segment:string})[]>};
function DatasetAnalytics() {
  const [contract,setContract] = useState('');
  const [internet,setInternet] = useState('');
  const [churn,setChurn] = useState('');
  const [data,setData] = useState<Analytics|null>(null);
  const [status,setStatus] = useState('Select filters and load analytics.');
  const [busy,setBusy] = useState(false);
  async function load() {
    setBusy(true); setData(null); setStatus('Loading full dataset…');
    try {
      const params = new URLSearchParams();
      if(contract) params.set('contract',contract);
      if(internet) params.set('internet',internet);
      if(churn) params.set('churn',churn);
      const base = (import.meta as ImportMeta & {env: Record<string,string | undefined>}).env.VITE_ML_API_URL || '/ml-api';
      const response = await fetch(base+'/analytics?'+params.toString());
      if(!response.ok) throw new Error('Analytics request failed');
      const result:Analytics = await response.json();
      const valid = (s:Segment) => Number.isInteger(s.customers) && s.customers>=0 && Number.isInteger(s.churned) && s.churned>=0 && s.churned<=s.customers && (s.customers===0?s.observed_churn_rate===null:typeof s.observed_churn_rate==='number' && Math.abs(s.observed_churn_rate-s.churned/s.customers)<1e-8);
      if(!Number.isInteger(result.dataset_customers)||!valid(result.summary)||!['Contract','InternetService','PaymentMethod'].every(k=>Array.isArray(result.segments[k])&&result.segments[k].every(valid))) throw new Error('Invalid analytics');
      setData(result);setStatus('Historical observations for the submitted filters.');
    } catch {setStatus('Full dataset analytics unavailable. No sample statistics substituted.');}
    finally {setBusy(false);}
  }
  const rate=(s:Segment)=>s.observed_churn_rate===null?'Not applicable':(s.observed_churn_rate*100).toFixed(1)+'%';
  return <section className="bg-white border rounded-xl p-5 space-y-4">
    <h2 className="font-semibold">Full dataset analytics</h2>
    <p className="text-sm">Observed historical churn, not predicted risk or causal effects. Filters here are independent of the sample directory.</p>
    <div className="flex flex-wrap gap-3 items-end">
      {([{label:'Contract',value:contract,set:setContract,options:['Month-to-month','One year','Two year']},{label:'Internet service',value:internet,set:setInternet,options:['DSL','Fiber optic','No']},{label:'Observed churn',value:churn,set:setChurn,options:['Yes','No']}]).map(filter=><label key={filter.label} className="flex flex-col gap-1 text-sm">{filter.label}<select disabled={busy} className="border rounded p-2" value={filter.value} onChange={e=>{filter.set(e.target.value);setData(null);setStatus('Filters changed. Load analytics to refresh.');}}><option value="">All</option>{filter.options.map(v=><option key={v}>{v}</option>)}</select></label>)}
      <button disabled={busy} type="button" className="border rounded p-2" onClick={load}>Load analytics</button>
    </div>
    <p role="status">{status}</p>
    {data && <><p className="font-medium">{data.summary.customers.toLocaleString()} of {data.dataset_customers.toLocaleString()} customers · {data.summary.churned.toLocaleString()} churned · {rate(data.summary)} observed churn</p>
    {Object.entries(data.segments).map(([name,rows])=><div key={name} className="overflow-x-auto"><h3 className="font-medium">{name}</h3><table className="w-full text-sm text-left"><thead><tr><th>Segment</th><th>Customers</th><th>Churned</th><th>Observed churn</th></tr></thead><tbody>{rows.map(s=><tr key={s.segment} className="border-t"><td className="py-2">{s.segment}</td><td>{s.customers}</td><td>{s.churned}</td><td>{rate(s)}</td></tr>)}</tbody></table></div>)}</>}
  </section>;
}
