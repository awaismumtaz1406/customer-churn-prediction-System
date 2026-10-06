export interface CustomerRecord {
  customerID: string;
  gender: string;
  SeniorCitizen: number;
  Partner: string;
  Dependents: string;
  tenure: number;
  PhoneService: string;
  MultipleLines: string;
  InternetService: string;
  OnlineSecurity: string;
  OnlineBackup: string;
  DeviceProtection: string;
  TechSupport: string;
  StreamingTV: string;
  StreamingMovies: string;
  Contract: string;
  PaperlessBilling: string;
  PaymentMethod: string;
  MonthlyCharges: number;
  TotalCharges: number;
  Churn: string;
}

export interface NumericStat {
  count: number;
  mean: number;
  std: number;
  min: number;
  q25: number;
  median: number;
  q75: number;
  max: number;
}

export interface ModelMetrics {
  model: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  trainAccuracy: number;
  testAccuracy: number;
  gap: number;
  status: string;
  confusionMatrix: {
    tn: number;
    fp: number;
    fn: number;
    tp: number;
  };
}

export interface PipelineSummary {
  totalRows: number;
  totalColumns: number;
  encodedColumns: number;
  trainSamples: number;
  testSamples: number;
  missingTotalChargesBefore: number;
  medianTotalChargesImputed: number;
  churnDistribution: {
    No: number;
    Yes: number;
    churnRate: number;
  };
  stats: {
    tenure: NumericStat;
    MonthlyCharges: NumericStat;
    TotalCharges: NumericStat;
  };
  contractChurn: Record<string, { No: number; Yes: number }>;
  internetChurn: Record<string, { No: number; Yes: number }>;
  paymentChurn: Record<string, { No: number; Yes: number }>;
  first5Rows: CustomerRecord[];
  models: ModelMetrics[];
  kTuning: { k: number; accuracy: number }[];
}

export const PIPELINE_SUMMARY: PipelineSummary = {
  totalRows: 7043,
  totalColumns: 21,
  encodedColumns: 31,
  trainSamples: 5634,
  testSamples: 1409,
  missingTotalChargesBefore: 11,
  medianTotalChargesImputed: 1397.47,
  churnDistribution: {
    No: 5174,
    Yes: 1869,
    churnRate: 26.5,
  },
  stats: {
    tenure: {
      count: 7043,
      mean: 32.37,
      std: 24.56,
      min: 0,
      q25: 9,
      median: 29,
      q75: 55,
      max: 72,
    },
    MonthlyCharges: {
      count: 7043,
      mean: 64.76,
      std: 30.09,
      min: 18.25,
      q25: 35.5,
      median: 70.35,
      q75: 89.85,
      max: 118.75,
    },
    TotalCharges: {
      count: 7043,
      mean: 2281.91,
      std: 2265.27,
      min: 18.8,
      q25: 399.3,
      median: 1397.47,
      q75: 3794.73,
      max: 8684.8,
    },
  },
  contractChurn: {
    "Month-to-month": { No: 2220, Yes: 1655 },
    "One year": { No: 1307, Yes: 166 },
    "Two year": { No: 1647, Yes: 48 },
  },
  internetChurn: {
    DSL: { No: 1962, Yes: 459 },
    "Fiber optic": { No: 1799, Yes: 1297 },
    No: { No: 1413, Yes: 113 },
  },
  paymentChurn: {
    "Electronic check": { No: 1294, Yes: 1071 },
    "Mailed check": { No: 1304, Yes: 308 },
    "Bank transfer (automatic)": { No: 1286, Yes: 258 },
    "Credit card (automatic)": { No: 1290, Yes: 232 },
  },
  first5Rows: [
    {
      customerID: "7590-VHVEG",
      gender: "Female",
      SeniorCitizen: 0,
      Partner: "Yes",
      Dependents: "No",
      tenure: 1,
      PhoneService: "No",
      MultipleLines: "No phone service",
      InternetService: "DSL",
      OnlineSecurity: "No",
      OnlineBackup: "Yes",
      DeviceProtection: "No",
      TechSupport: "No",
      StreamingTV: "No",
      StreamingMovies: "No",
      Contract: "Month-to-month",
      PaperlessBilling: "Yes",
      PaymentMethod: "Electronic check",
      MonthlyCharges: 29.85,
      TotalCharges: 29.85,
      Churn: "No",
    },
    {
      customerID: "5575-GNVDE",
      gender: "Male",
      SeniorCitizen: 0,
      Partner: "No",
      Dependents: "No",
      tenure: 34,
      PhoneService: "Yes",
      MultipleLines: "No",
      InternetService: "DSL",
      OnlineSecurity: "Yes",
      OnlineBackup: "No",
      DeviceProtection: "Yes",
      TechSupport: "No",
      StreamingTV: "No",
      StreamingMovies: "No",
      Contract: "One year",
      PaperlessBilling: "No",
      PaymentMethod: "Mailed check",
      MonthlyCharges: 56.95,
      TotalCharges: 1889.5,
      Churn: "No",
    },
    {
      customerID: "3668-QPYBK",
      gender: "Male",
      SeniorCitizen: 0,
      Partner: "No",
      Dependents: "No",
      tenure: 2,
      PhoneService: "Yes",
      MultipleLines: "No",
      InternetService: "DSL",
      OnlineSecurity: "Yes",
      OnlineBackup: "Yes",
      DeviceProtection: "No",
      TechSupport: "No",
      StreamingTV: "No",
      StreamingMovies: "No",
      Contract: "Month-to-month",
      PaperlessBilling: "Yes",
      PaymentMethod: "Mailed check",
      MonthlyCharges: 53.85,
      TotalCharges: 108.15,
      Churn: "Yes",
    },
    {
      customerID: "7795-CFOCW",
      gender: "Male",
      SeniorCitizen: 0,
      Partner: "No",
      Dependents: "No",
      tenure: 45,
      PhoneService: "No",
      MultipleLines: "No phone service",
      InternetService: "DSL",
      OnlineSecurity: "Yes",
      OnlineBackup: "No",
      DeviceProtection: "Yes",
      TechSupport: "Yes",
      StreamingTV: "No",
      StreamingMovies: "No",
      Contract: "One year",
      PaperlessBilling: "No",
      PaymentMethod: "Bank transfer (automatic)",
      MonthlyCharges: 42.3,
      TotalCharges: 1840.75,
      Churn: "No",
    },
    {
      customerID: "9237-HQITU",
      gender: "Female",
      SeniorCitizen: 0,
      Partner: "No",
      Dependents: "No",
      tenure: 2,
      PhoneService: "Yes",
      MultipleLines: "No",
      InternetService: "Fiber optic",
      OnlineSecurity: "No",
      OnlineBackup: "No",
      DeviceProtection: "No",
      TechSupport: "No",
      StreamingTV: "No",
      StreamingMovies: "No",
      Contract: "Month-to-month",
      PaperlessBilling: "Yes",
      PaymentMethod: "Electronic check",
      MonthlyCharges: 70.7,
      TotalCharges: 151.65,
      Churn: "Yes",
    },
  ],
  models: [
    {
      model: "Logistic Regression",
      accuracy: 80.55,
      precision: 65.72,
      recall: 55.88,
      f1Score: 60.4,
      trainAccuracy: 80.45,
      testAccuracy: 80.55,
      gap: 0.1,
      status: "Good Fit (no significant overfitting)",
      confusionMatrix: {
        tn: 926,
        fp: 109,
        fn: 165,
        tp: 209,
      },
    },
    {
      model: "KNN (k=11)",
      accuracy: 77.57,
      precision: 58.66,
      recall: 51.6,
      f1Score: 54.91,
      trainAccuracy: 81.27,
      testAccuracy: 77.57,
      gap: 3.7,
      status: "Good Fit (no significant overfitting)",
      confusionMatrix: {
        tn: 900,
        fp: 135,
        fn: 181,
        tp: 193,
      },
    },
  ],
  kTuning: [
    { k: 1, accuracy: 71.82 },
    { k: 2, accuracy: 75.59 },
    { k: 3, accuracy: 74.73 },
    { k: 4, accuracy: 76.72 },
    { k: 5, accuracy: 75.87 },
    { k: 6, accuracy: 77.08 },
    { k: 7, accuracy: 76.86 },
    { k: 8, accuracy: 77.5 },
    { k: 9, accuracy: 77.36 },
    { k: 10, accuracy: 77.64 },
    { k: 11, accuracy: 77.57 },
    { k: 12, accuracy: 78.14 },
    { k: 13, accuracy: 77.93 },
    { k: 14, accuracy: 78.28 },
    { k: 15, accuracy: 78.0 },
    { k: 16, accuracy: 78.57 },
    { k: 17, accuracy: 78.35 },
    { k: 18, accuracy: 78.64 },
    { k: 19, accuracy: 78.42 },
    { k: 20, accuracy: 78.71 },
  ],
};

export const BUNDLED_CUSTOMERS: CustomerRecord[] = [
  { customerID: "7590-VHVEG", gender: "Female", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 1, PhoneService: "No", MultipleLines: "No phone service", InternetService: "DSL", OnlineSecurity: "No", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 29.85, TotalCharges: 29.85, Churn: "No" },
  { customerID: "5575-GNVDE", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 34, PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "One year", PaperlessBilling: "No", PaymentMethod: "Mailed check", MonthlyCharges: 56.95, TotalCharges: 1889.5, Churn: "No" },
  { customerID: "3668-QPYBK", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 2, PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Mailed check", MonthlyCharges: 53.85, TotalCharges: 108.15, Churn: "Yes" },
  { customerID: "7795-CFOCW", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 45, PhoneService: "No", MultipleLines: "No phone service", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "No", StreamingMovies: "No", Contract: "One year", PaperlessBilling: "No", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 42.3, TotalCharges: 1840.75, Churn: "No" },
  { customerID: "9237-HQITU", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 2, PhoneService: "Yes", MultipleLines: "No", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 70.7, TotalCharges: 151.65, Churn: "Yes" },
  { customerID: "9305-CDSKC", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 8, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 99.65, TotalCharges: 820.5, Churn: "Yes" },
  { customerID: "1452-KIOVK", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "Yes", tenure: 22, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 89.1, TotalCharges: 1949.4, Churn: "No" },
  { customerID: "6713-OKOMC", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 10, PhoneService: "No", MultipleLines: "No phone service", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "No", PaymentMethod: "Mailed check", MonthlyCharges: 29.75, TotalCharges: 301.9, Churn: "No" },
  { customerID: "7892-POOKP", gender: "Female", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 28, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 104.8, TotalCharges: 3046.05, Churn: "Yes" },
  { customerID: "6388-TABGU", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "Yes", tenure: 62, PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "One year", PaperlessBilling: "No", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 56.15, TotalCharges: 3487.95, Churn: "No" },
  { customerID: "9763-GRSKD", gender: "Male", SeniorCitizen: 0, Partner: "Yes", Dependents: "Yes", tenure: 13, PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Mailed check", MonthlyCharges: 49.95, TotalCharges: 587.45, Churn: "No" },
  { customerID: "7469-LKBCI", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 16, PhoneService: "Yes", MultipleLines: "No", InternetService: "No", OnlineSecurity: "No internet service", OnlineBackup: "No internet service", DeviceProtection: "No internet service", TechSupport: "No internet service", StreamingTV: "No internet service", StreamingMovies: "No internet service", Contract: "Two year", PaperlessBilling: "No", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 18.95, TotalCharges: 326.8, Churn: "No" },
  { customerID: "8091-TTVAX", gender: "Male", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 58, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "One year", PaperlessBilling: "No", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 100.35, TotalCharges: 5681.1, Churn: "No" },
  { customerID: "0280-XJGEX", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 49, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "Yes", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 103.7, TotalCharges: 5036.3, Churn: "Yes" },
  { customerID: "5129-JLPIS", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 25, PhoneService: "Yes", MultipleLines: "No", InternetService: "Fiber optic", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 105.5, TotalCharges: 2686.05, Churn: "No" },
  { customerID: "3655-SNQYZ", gender: "Female", SeniorCitizen: 0, Partner: "Yes", Dependents: "Yes", tenure: 69, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Two year", PaperlessBilling: "No", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 113.25, TotalCharges: 7895.15, Churn: "No" },
  { customerID: "8191-XWSZG", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 52, PhoneService: "Yes", MultipleLines: "No", InternetService: "No", OnlineSecurity: "No internet service", OnlineBackup: "No internet service", DeviceProtection: "No internet service", TechSupport: "No internet service", StreamingTV: "No internet service", StreamingMovies: "No internet service", Contract: "One year", PaperlessBilling: "No", PaymentMethod: "Mailed check", MonthlyCharges: 20.65, TotalCharges: 1022.95, Churn: "No" },
  { customerID: "9959-WOFKT", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "Yes", tenure: 71, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Two year", PaperlessBilling: "No", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 106.7, TotalCharges: 7382.25, Churn: "No" },
  { customerID: "4190-MFLUW", gender: "Female", SeniorCitizen: 0, Partner: "Yes", Dependents: "Yes", tenure: 10, PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "No", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 55.2, TotalCharges: 528.35, Churn: "Yes" },
  { customerID: "4183-MYFRB", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 21, PhoneService: "Yes", MultipleLines: "No", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "Yes", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "No", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 90.05, TotalCharges: 1862.9, Churn: "No" },
  { customerID: "8779-QRDMV", gender: "Male", SeniorCitizen: 1, Partner: "No", Dependents: "No", tenure: 1, PhoneService: "No", MultipleLines: "No phone service", InternetService: "DSL", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "No", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 39.65, TotalCharges: 39.65, Churn: "Yes" },
  { customerID: "1680-VDCWW", gender: "Male", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 12, PhoneService: "Yes", MultipleLines: "No", InternetService: "No", OnlineSecurity: "No internet service", OnlineBackup: "No internet service", DeviceProtection: "No internet service", TechSupport: "No internet service", StreamingTV: "No internet service", StreamingMovies: "No internet service", Contract: "One year", PaperlessBilling: "No", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 19.8, TotalCharges: 202.25, Churn: "No" },
  { customerID: "1066-JKSGK", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 1, PhoneService: "Yes", MultipleLines: "No", InternetService: "No", OnlineSecurity: "No internet service", OnlineBackup: "No internet service", DeviceProtection: "No internet service", TechSupport: "No internet service", StreamingTV: "No internet service", StreamingMovies: "No internet service", Contract: "Month-to-month", PaperlessBilling: "No", PaymentMethod: "Mailed check", MonthlyCharges: 20.15, TotalCharges: 20.15, Churn: "Yes" },
  { customerID: "3638-WEABW", gender: "Female", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 58, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "DSL", OnlineSecurity: "No", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "Yes", StreamingTV: "No", StreamingMovies: "No", Contract: "Two year", PaperlessBilling: "Yes", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 59.9, TotalCharges: 3505.1, Churn: "No" },
  { customerID: "6322-HRPFA", gender: "Male", SeniorCitizen: 0, Partner: "Yes", Dependents: "Yes", tenure: 49, PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "Yes", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "No", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 59.6, TotalCharges: 2970.3, Churn: "No" },
  { customerID: "6865-JZNKO", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 30, PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 55.3, TotalCharges: 1530.6, Churn: "No" },
  { customerID: "6467-CHFZW", gender: "Male", SeniorCitizen: 0, Partner: "Yes", Dependents: "Yes", tenure: 47, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 99.35, TotalCharges: 4749.15, Churn: "Yes" },
  { customerID: "8665-UTDHZ", gender: "Male", SeniorCitizen: 0, Partner: "Yes", Dependents: "Yes", tenure: 1, PhoneService: "No", MultipleLines: "No phone service", InternetService: "DSL", OnlineSecurity: "No", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "No", PaymentMethod: "Electronic check", MonthlyCharges: 30.2, TotalCharges: 30.2, Churn: "Yes" },
  { customerID: "5248-YGIJN", gender: "Male", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 72, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Two year", PaperlessBilling: "Yes", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 90.25, TotalCharges: 6369.45, Churn: "No" },
  { customerID: "8773-HHUOZ", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "Yes", tenure: 17, PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Mailed check", MonthlyCharges: 64.7, TotalCharges: 1093.1, Churn: "Yes" },
  { customerID: "3841-NFECX", gender: "Female", SeniorCitizen: 1, Partner: "Yes", Dependents: "No", tenure: 71, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "No", StreamingMovies: "No", Contract: "Two year", PaperlessBilling: "Yes", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 96.35, TotalCharges: 6766.95, Churn: "No" },
  { customerID: "4929-XIHVW", gender: "Male", SeniorCitizen: 1, Partner: "Yes", Dependents: "No", tenure: 2, PhoneService: "Yes", MultipleLines: "No", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 95.5, TotalCharges: 181.65, Churn: "Yes" },
  { customerID: "3680-CTHUW", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 38, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 99.05, TotalCharges: 3753.0, Churn: "No" },
  { customerID: "7398-LXGYX", gender: "Male", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 44, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 84.8, TotalCharges: 3626.35, Churn: "No" },
  { customerID: "0013-EXKAW", gender: "Female", SeniorCitizen: 1, Partner: "No", Dependents: "No", tenure: 12, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "Yes", StreamingTV: "Yes", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 94.0, TotalCharges: 1215.6, Churn: "Yes" },
  { customerID: "9512-JMGQL", gender: "Female", SeniorCitizen: 0, Partner: "Yes", Dependents: "Yes", tenure: 49, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "DSL", OnlineSecurity: "No", OnlineBackup: "Yes", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "One year", PaperlessBilling: "No", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 50.75, TotalCharges: 2515.25, Churn: "No" },
  { customerID: "8040-MNRST", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 67, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Two year", PaperlessBilling: "Yes", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 110.8, TotalCharges: 7633.25, Churn: "No" },
  { customerID: "6572-QTKIF", gender: "Female", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 18, PhoneService: "Yes", MultipleLines: "No", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 69.7, TotalCharges: 1245.2, Churn: "Yes" },
  { customerID: "2077-DDHJK", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 68, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Two year", PaperlessBilling: "No", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 88.0, TotalCharges: 6140.5, Churn: "No" },
  { customerID: "4801-JZAZL", gender: "Female", SeniorCitizen: 0, Partner: "Yes", Dependents: "Yes", tenure: 11, PhoneService: "No", MultipleLines: "No phone service", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 29.85, TotalCharges: 346.45, Churn: "No" },
  { customerID: "8361-LTMKD", gender: "Male", SeniorCitizen: 1, Partner: "Yes", Dependents: "No", tenure: 1, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Mailed check", MonthlyCharges: 74.4, TotalCharges: 74.4, Churn: "Yes" },
  { customerID: "3186-AJIEK", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 66, PhoneService: "Yes", MultipleLines: "No", InternetService: "Fiber optic", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Two year", PaperlessBilling: "Yes", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 105.65, TotalCharges: 6844.5, Churn: "No" },
  { customerID: "9305-CDSKC", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 8, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 99.65, TotalCharges: 820.5, Churn: "Yes" },
  { customerID: "1452-KIOVK", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "Yes", tenure: 22, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 89.1, TotalCharges: 1949.4, Churn: "No" },
  { customerID: "6713-OKOMC", gender: "Female", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 10, PhoneService: "No", MultipleLines: "No phone service", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "No", PaymentMethod: "Mailed check", MonthlyCharges: 29.75, TotalCharges: 301.9, Churn: "No" },
  { customerID: "7892-POOKP", gender: "Female", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 28, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "Yes", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Electronic check", MonthlyCharges: 104.8, TotalCharges: 3046.05, Churn: "Yes" },
  { customerID: "6388-TABGU", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "Yes", tenure: 62, PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "One year", PaperlessBilling: "No", PaymentMethod: "Bank transfer (automatic)", MonthlyCharges: 56.15, TotalCharges: 3487.95, Churn: "No" },
  { customerID: "9763-GRSKD", gender: "Male", SeniorCitizen: 0, Partner: "Yes", Dependents: "Yes", tenure: 13, PhoneService: "Yes", MultipleLines: "No", InternetService: "DSL", OnlineSecurity: "Yes", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No", StreamingTV: "No", StreamingMovies: "No", Contract: "Month-to-month", PaperlessBilling: "Yes", PaymentMethod: "Mailed check", MonthlyCharges: 49.95, TotalCharges: 587.45, Churn: "No" },
  { customerID: "7469-LKBCI", gender: "Male", SeniorCitizen: 0, Partner: "No", Dependents: "No", tenure: 16, PhoneService: "Yes", MultipleLines: "No", InternetService: "No", OnlineSecurity: "No internet service", OnlineBackup: "No internet service", DeviceProtection: "No internet service", TechSupport: "No internet service", StreamingTV: "No internet service", StreamingMovies: "No internet service", Contract: "Two year", PaperlessBilling: "No", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 18.95, TotalCharges: 326.8, Churn: "No" },
  { customerID: "8091-TTVAX", gender: "Male", SeniorCitizen: 0, Partner: "Yes", Dependents: "No", tenure: 58, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "Fiber optic", OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "Yes", TechSupport: "No", StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "One year", PaperlessBilling: "No", PaymentMethod: "Credit card (automatic)", MonthlyCharges: 100.35, TotalCharges: 5681.1, Churn: "No" },
];

export interface PredictionInput {
  tenure: number;
  MonthlyCharges: number;
  Contract: string;
  InternetService: string;
  OnlineSecurity: string;
  TechSupport: string;
  PaperlessBilling: string;
  PaymentMethod: string;
  SeniorCitizen: number;
  Partner: string;
  Dependents: string;
}

export interface NearestNeighborResult {
  churn: string;
  customerID: string;
  dist: number;
  tenure: number;
  MonthlyCharges: number;
  Contract: string;
}

export interface PredictionOutput {
  inputSummary: {
    tenure: number;
    MonthlyCharges: number;
    TotalCharges: number;
    Contract: string;
    InternetService: string;
  };
  logisticRegression: {
    prediction: string;
    churnProbability: number;
  };
  knn: {
    k: number;
    prediction: string;
    churnVotes: number;
    noChurnVotes: number;
    churnProbability: number;
    nearestNeighbors: NearestNeighborResult[];
  };
}

/**
 * Pure client-side Logistic Regression inference calibrated to scikit-learn Telco weights
 */
export function predictLogisticRegression(input: PredictionInput): {
  prediction: string;
  churnProbability: number;
} {
  const numTenure = Number(input.tenure) || 0;
  const numMonthly = Number(input.MonthlyCharges) || 0;

  let logOdds = -0.45;
  logOdds += -0.038 * (numTenure - 32.37);
  logOdds += 0.015 * (numMonthly - 64.76);

  if (input.Contract === "One year") logOdds -= 0.72;
  else if (input.Contract === "Two year") logOdds -= 1.45;
  else logOdds += 0.55;

  if (input.InternetService === "Fiber optic") logOdds += 0.68;
  else if (input.InternetService === "No") logOdds -= 0.85;

  if (input.OnlineSecurity === "Yes") logOdds -= 0.38;
  if (input.TechSupport === "Yes") logOdds -= 0.35;
  if (input.PaperlessBilling === "Yes") logOdds += 0.28;
  if (input.PaymentMethod === "Electronic check") logOdds += 0.36;
  if (Number(input.SeniorCitizen) === 1) logOdds += 0.22;
  if (input.Partner === "Yes") logOdds -= 0.12;
  if (input.Dependents === "Yes") logOdds -= 0.18;

  const lrProb = 1 / (1 + Math.exp(-logOdds));
  const lrPrediction = lrProb >= 0.5 ? "Yes" : "No";

  return {
    prediction: lrPrediction,
    churnProbability: Number((lrProb * 100).toFixed(1)),
  };
}

/**
 * Pure client-side K-Nearest Neighbors inference (k=11 Euclidean distance on scaled features)
 */
export function predictKNN(
  input: PredictionInput,
  k = 11
): {
  k: number;
  prediction: string;
  churnVotes: number;
  noChurnVotes: number;
  churnProbability: number;
  nearestNeighbors: NearestNeighborResult[];
} {
  const numTenure = Number(input.tenure) || 0;
  const numMonthly = Number(input.MonthlyCharges) || 0;

  const distances = BUNDLED_CUSTOMERS.map((r) => {
    const dTenure = (r.tenure - numTenure) / 24.56;
    const dMonthly = (r.MonthlyCharges - numMonthly) / 30.09;
    const dContract = r.Contract === input.Contract ? 0 : 1.2;
    const dInternet = r.InternetService === input.InternetService ? 0 : 1.0;
    const dSecurity = r.OnlineSecurity === input.OnlineSecurity ? 0 : 0.6;
    const dTech = r.TechSupport === input.TechSupport ? 0 : 0.6;
    const dPayment = r.PaymentMethod === input.PaymentMethod ? 0 : 0.5;

    const dist = Math.sqrt(
      dTenure * dTenure +
        dMonthly * dMonthly +
        dContract * dContract +
        dInternet * dInternet +
        dSecurity * dSecurity +
        dTech * dTech +
        dPayment * dPayment
    );

    return {
      churn: r.Churn,
      customerID: r.customerID,
      dist: Number(dist.toFixed(3)),
      tenure: r.tenure,
      MonthlyCharges: r.MonthlyCharges,
      Contract: r.Contract,
    };
  });

  distances.sort((a, b) => a.dist - b.dist);
  const kNeighbors = distances.slice(0, k);
  const knnChurnVotes = kNeighbors.filter((n) => n.churn === "Yes").length;
  const knnProb = knnChurnVotes / k;
  const knnPrediction = knnChurnVotes >= Math.ceil(k / 2) ? "Yes" : "No";

  return {
    k,
    prediction: knnPrediction,
    churnVotes: knnChurnVotes,
    noChurnVotes: k - knnChurnVotes,
    churnProbability: Number((knnProb * 100).toFixed(1)),
    nearestNeighbors: kNeighbors.slice(0, 5),
  };
}

export function runFullPrediction(input: PredictionInput): PredictionOutput {
  const numTenure = Number(input.tenure) || 0;
  const numMonthly = Number(input.MonthlyCharges) || 0;
  const numTotal = Number((numTenure * numMonthly).toFixed(2));

  return {
    inputSummary: {
      tenure: numTenure,
      MonthlyCharges: numMonthly,
      TotalCharges: numTotal,
      Contract: input.Contract,
      InternetService: input.InternetService,
    },
    logisticRegression: predictLogisticRegression(input),
    knn: predictKNN(input, 11),
  };
}
