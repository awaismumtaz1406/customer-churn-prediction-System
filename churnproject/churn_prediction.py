# ============================================================
#   Customer Churn Prediction - End-to-End ML Pipeline
#   Student: Ahmad | ID: 2025-DS-272
#   Dataset: Telco Customer Churn (Kaggle)
# ============================================================

# ── 1. IMPORTS ───────────────────────────────────────────────
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
import seaborn as sns
import warnings
warnings.filterwarnings('ignore')

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import (accuracy_score, precision_score,
                             recall_score, f1_score,
                             confusion_matrix, classification_report)

plt.rcParams['figure.facecolor'] = '#0f0f1a'
plt.rcParams['axes.facecolor']   = '#1a1a2e'
plt.rcParams['axes.edgecolor']   = '#444466'
plt.rcParams['text.color']       = '#e0e0ff'
plt.rcParams['axes.labelcolor']  = '#e0e0ff'
plt.rcParams['xtick.color']      = '#aaaacc'
plt.rcParams['ytick.color']      = '#aaaacc'
plt.rcParams['grid.color']       = '#2a2a4a'
plt.rcParams['grid.linestyle']   = '--'
plt.rcParams['grid.alpha']       = 0.5

ACCENT   = '#7b61ff'
ACCENT2  = '#ff6b9d'
ACCENT3  = '#00d4aa'
ACCENT4  = '#ffd166'

# ── 2. LOAD DATASET ──────────────────────────────────────────
print("=" * 60)
print("  CUSTOMER CHURN PREDICTION SYSTEM")
print("  Ahmad | 2025-DS-272")
print("=" * 60)

df = pd.read_csv('WA_Fn-UseC_-Telco-Customer-Churn.csv')

# Fix hidden spaces in column names
df.columns = df.columns.str.strip()

# Auto-detect Churn column if name is different
churn_col = [c for c in df.columns if 'churn' in c.lower()]
if churn_col:
    df.rename(columns={churn_col[0]: 'Churn'}, inplace=True)

print(f"\n✅ Dataset Loaded Successfully!")
print(f"   Rows    : {df.shape[0]}")
print(f"   Columns : {df.shape[1]}")

# ── 3. EDA (Exploratory Data Analysis) ───────────────────────
print("\n" + "─" * 60)
print("  STEP 1: EXPLORATORY DATA ANALYSIS (EDA)")
print("─" * 60)

print("\n📋 First 5 Rows:")
print(df.head())

print("\n📊 Data Info:")
print(df.dtypes)

print("\n🔢 Basic Statistics:")
print(df.describe())

print(f"\n🎯 Churn Distribution:")
print(df['Churn'].value_counts())
print(f"   Churn Rate: {(df['Churn']=='Yes').mean()*100:.1f}%")

# ── EDA PLOTS ────────────────────────────────────────────────
fig = plt.figure(figsize=(18, 14))
fig.suptitle('📊 Exploratory Data Analysis — Telco Churn',
             fontsize=18, fontweight='bold', color='#e0e0ff', y=0.98)
gs = gridspec.GridSpec(3, 3, figure=fig, hspace=0.45, wspace=0.35)

# Plot 1 – Churn Distribution (pie)
ax1 = fig.add_subplot(gs[0, 0])
sizes  = df['Churn'].value_counts()
colors = [ACCENT3, ACCENT2]
wedges, texts, autotexts = ax1.pie(
    sizes, labels=['No Churn', 'Churn'],
    autopct='%1.1f%%', colors=colors,
    startangle=90, wedgeprops=dict(edgecolor='#0f0f1a', linewidth=2))
for at in autotexts:
    at.set_color('#0f0f1a'); at.set_fontweight('bold')
ax1.set_title('Churn Distribution', fontsize=12, color=ACCENT4, pad=10)

# Plot 2 – Tenure histogram
ax2 = fig.add_subplot(gs[0, 1])
churn_yes = df[df['Churn'] == 'Yes']['tenure']
churn_no  = df[df['Churn'] == 'No']['tenure']
ax2.hist(churn_no,  bins=30, color=ACCENT3, alpha=0.7, label='No Churn')
ax2.hist(churn_yes, bins=30, color=ACCENT2, alpha=0.7, label='Churn')
ax2.set_title('Tenure Distribution', fontsize=12, color=ACCENT4)
ax2.set_xlabel('Months'); ax2.set_ylabel('Count')
ax2.legend(fontsize=9)

# Plot 3 – Monthly Charges boxplot
ax3 = fig.add_subplot(gs[0, 2])
data_box = [df[df['Churn']=='No']['MonthlyCharges'],
            df[df['Churn']=='Yes']['MonthlyCharges']]
bp = ax3.boxplot(data_box, labels=['No Churn','Churn'],
                 patch_artist=True,
                 medianprops=dict(color=ACCENT4, linewidth=2))
for patch, color in zip(bp['boxes'], [ACCENT3, ACCENT2]):
    patch.set_facecolor(color); patch.set_alpha(0.7)
ax3.set_title('Monthly Charges by Churn', fontsize=12, color=ACCENT4)
ax3.set_ylabel('Monthly Charges ($)')

# Plot 4 – Contract type churn
ax4 = fig.add_subplot(gs[1, 0])
contract_churn = df.groupby(['Contract','Churn']).size().unstack()
contract_churn.plot(kind='bar', ax=ax4,
                    color=[ACCENT3, ACCENT2], edgecolor='#0f0f1a')
ax4.set_title('Contract Type vs Churn', fontsize=12, color=ACCENT4)
ax4.set_xlabel('Contract'); ax4.set_ylabel('Count')
ax4.tick_params(axis='x', rotation=20)
ax4.legend(fontsize=8)

# Plot 5 – Internet Service churn
ax5 = fig.add_subplot(gs[1, 1])
internet_churn = df.groupby(['InternetService','Churn']).size().unstack()
internet_churn.plot(kind='bar', ax=ax5,
                    color=[ACCENT3, ACCENT2], edgecolor='#0f0f1a')
ax5.set_title('Internet Service vs Churn', fontsize=12, color=ACCENT4)
ax5.set_xlabel('Service'); ax5.set_ylabel('Count')
ax5.tick_params(axis='x', rotation=15)
ax5.legend(fontsize=8)

# Plot 6 – Payment Method churn
ax6 = fig.add_subplot(gs[1, 2])
pay_churn = df.groupby(['PaymentMethod','Churn']).size().unstack()
pay_churn.plot(kind='bar', ax=ax6,
               color=[ACCENT3, ACCENT2], edgecolor='#0f0f1a')
ax6.set_title('Payment Method vs Churn', fontsize=12, color=ACCENT4)
ax6.set_xlabel(''); ax6.set_ylabel('Count')
ax6.tick_params(axis='x', rotation=25)
ax6.legend(fontsize=8)

# Plot 7 – Correlation heatmap (numeric only)
ax7 = fig.add_subplot(gs[2, :])
num_cols = df.select_dtypes(include=np.number).columns.tolist()
corr = df[num_cols].corr()
sns.heatmap(corr, ax=ax7, annot=True, fmt='.2f',
            cmap='coolwarm', linewidths=0.5,
            linecolor='#0f0f1a', annot_kws={'size': 10})
ax7.set_title('Correlation Heatmap (Numeric Features)', fontsize=12, color=ACCENT4)

plt.savefig('eda_plots.png', dpi=150, bbox_inches='tight',
            facecolor='#0f0f1a')
plt.close()
print("\n✅ EDA plots saved → eda_plots.png")

# ── 4. PREPROCESSING ─────────────────────────────────────────
print("\n" + "─" * 60)
print("  STEP 2: PREPROCESSING")
print("─" * 60)

# Drop customerID (not useful)
df.drop(columns=['customerID'], inplace=True)

# Fix TotalCharges (has spaces → convert to numeric)
df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce')

# Missing values check
print(f"\n🔍 Missing Values Before:")
print(df.isnull().sum()[df.isnull().sum() > 0])

# Fill missing TotalCharges with median
df['TotalCharges'].fillna(df['TotalCharges'].median(), inplace=True)

# Fill any remaining numeric NaN with median
for col in df.select_dtypes(include=np.number).columns:
    df[col].fillna(df[col].median(), inplace=True)

# Fill any remaining categorical NaN with mode
for col in df.select_dtypes(include="object").columns:
    df[col].fillna(df[col].mode()[0], inplace=True)
print(f"\n✅ Missing Values After: {df.isnull().sum().sum()}")

# ── 5. FEATURE ENGINEERING ───────────────────────────────────
print("\n" + "─" * 60)
print("  STEP 3: FEATURE ENGINEERING")
print("─" * 60)

# Binary columns → Label Encoding (Yes/No → 1/0)
binary_cols = ['gender','Partner','Dependents','PhoneService',
               'PaperlessBilling','Churn']
le = LabelEncoder()
for col in binary_cols:
    df[col] = le.fit_transform(df[col])
print(f"✅ Label Encoded: {binary_cols}")

# Multi-class categorical → One-Hot Encoding
multi_cols = ['MultipleLines','InternetService','OnlineSecurity',
              'OnlineBackup','DeviceProtection','TechSupport',
              'StreamingTV','StreamingMovies','Contract','PaymentMethod']
df = pd.get_dummies(df, columns=multi_cols, drop_first=True)
print(f"✅ One-Hot Encoded: {multi_cols}")
print(f"   New shape after encoding: {df.shape}")

# ── 6. SPLIT & SCALE ─────────────────────────────────────────
# Final NaN cleanup before training
df.fillna(df.median(numeric_only=True), inplace=True)
df = df.dropna()
print(f"\n✅ Final NaN check: {df.isnull().sum().sum()} missing values")
X = df.drop('Churn', axis=1)
y = df['Churn']

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y)

print(f"\n✅ Train/Test Split:")
print(f"   Training samples : {X_train.shape[0]}")
print(f"   Testing  samples : {X_test.shape[0]}")

scaler  = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test  = scaler.transform(X_test)
print("✅ Features Scaled (StandardScaler)")

# ── 7. TRAIN MODELS ──────────────────────────────────────────
print("\n" + "─" * 60)
print("  STEP 4: TRAINING MODELS")
print("─" * 60)

# Logistic Regression
lr = LogisticRegression(max_iter=1000, random_state=42)
lr.fit(X_train, y_train)
lr_pred = lr.predict(X_test)
print("✅ Logistic Regression → Trained")

# KNN
knn = KNeighborsClassifier(n_neighbors=11)
knn.fit(X_train, y_train)
knn_pred = knn.predict(X_test)
print("✅ KNN (k=11)         → Trained")

# ── 8. EVALUATE MODELS ───────────────────────────────────────
print("\n" + "─" * 60)
print("  STEP 5: MODEL EVALUATION")
print("─" * 60)

def get_metrics(name, y_true, y_pred):
    return {
        'Model'    : name,
        'Accuracy' : round(accuracy_score(y_true, y_pred) * 100, 2),
        'Precision': round(precision_score(y_true, y_pred) * 100, 2),
        'Recall'   : round(recall_score(y_true, y_pred) * 100, 2),
        'F1-Score' : round(f1_score(y_true, y_pred) * 100, 2),
    }

results = pd.DataFrame([
    get_metrics('Logistic Regression', y_test, lr_pred),
    get_metrics('KNN (k=11)',          y_test, knn_pred),
])
print("\n📊 EVALUATION SUMMARY TABLE:")
print(results.to_string(index=False))

print("\n📋 Logistic Regression - Full Report:")
print(classification_report(y_test, lr_pred,
      target_names=['No Churn','Churn']))

print("\n📋 KNN - Full Report:")
print(classification_report(y_test, knn_pred,
      target_names=['No Churn','Churn']))

# ── EVALUATION PLOTS ─────────────────────────────────────────
fig2, axes = plt.subplots(2, 3, figsize=(18, 10))
fig2.suptitle('📈 Model Evaluation Results — Churn Prediction',
              fontsize=16, fontweight='bold', color='#e0e0ff')
fig2.patch.set_facecolor('#0f0f1a')

metrics_labels = ['Accuracy','Precision','Recall','F1-Score']
lr_vals  = [results.iloc[0][m] for m in metrics_labels]
knn_vals = [results.iloc[1][m] for m in metrics_labels]

# Bar chart – metric comparison
ax = axes[0, 0]
x  = np.arange(len(metrics_labels))
w  = 0.35
ax.bar(x - w/2, lr_vals,  w, label='Logistic Reg', color=ACCENT,  alpha=0.85)
ax.bar(x + w/2, knn_vals, w, label='KNN',          color=ACCENT2, alpha=0.85)
ax.set_xticks(x); ax.set_xticklabels(metrics_labels, fontsize=10)
ax.set_ylim(0, 110); ax.set_ylabel('Score (%)')
ax.set_title('Metric Comparison', color=ACCENT4, fontsize=12)
ax.legend(); ax.grid(axis='y')
for i, (lv, kv) in enumerate(zip(lr_vals, knn_vals)):
    ax.text(i-w/2, lv+1, f'{lv}%', ha='center', fontsize=8, color='white')
    ax.text(i+w/2, kv+1, f'{kv}%', ha='center', fontsize=8, color='white')

# Confusion Matrix – LR
ax = axes[0, 1]
cm_lr = confusion_matrix(y_test, lr_pred)
sns.heatmap(cm_lr, annot=True, fmt='d', ax=ax,
            cmap='Purples', linewidths=1, linecolor='#0f0f1a',
            xticklabels=['No Churn','Churn'],
            yticklabels=['No Churn','Churn'],
            annot_kws={'size': 14, 'weight': 'bold'})
ax.set_title('Confusion Matrix\nLogistic Regression', color=ACCENT4, fontsize=11)
ax.set_xlabel('Predicted'); ax.set_ylabel('Actual')

# Confusion Matrix – KNN
ax = axes[0, 2]
cm_knn = confusion_matrix(y_test, knn_pred)
sns.heatmap(cm_knn, annot=True, fmt='d', ax=ax,
            cmap='RdPu', linewidths=1, linecolor='#0f0f1a',
            xticklabels=['No Churn','Churn'],
            yticklabels=['No Churn','Churn'],
            annot_kws={'size': 14, 'weight': 'bold'})
ax.set_title('Confusion Matrix\nKNN (k=11)', color=ACCENT4, fontsize=11)
ax.set_xlabel('Predicted'); ax.set_ylabel('Actual')

# Radar/Spider chart for both models
ax = axes[1, 0]
angles = np.linspace(0, 2 * np.pi, len(metrics_labels), endpoint=False).tolist()
lr_v   = [v/100 for v in lr_vals]  + [lr_vals[0]/100]
knn_v  = [v/100 for v in knn_vals] + [knn_vals[0]/100]
angles += angles[:1]
labels_r = metrics_labels + [metrics_labels[0]]
ax = plt.subplot(2, 3, 4, polar=True, facecolor='#1a1a2e')
ax.plot(angles, lr_v,  'o-', color=ACCENT,  linewidth=2, label='LR')
ax.fill(angles, lr_v,  color=ACCENT,  alpha=0.25)
ax.plot(angles, knn_v, 's-', color=ACCENT2, linewidth=2, label='KNN')
ax.fill(angles, knn_v, color=ACCENT2, alpha=0.25)
ax.set_xticks(angles[:-1])
ax.set_xticklabels(metrics_labels, fontsize=10, color='#e0e0ff')
ax.set_ylim(0, 1)
ax.set_title('Radar: Model Comparison', color=ACCENT4, fontsize=11, pad=15)
ax.legend(loc='upper right', bbox_to_anchor=(1.3, 1.1))
ax.tick_params(colors='#aaaacc')

# KNN K value tuning
ax = axes[1, 1]
k_range = range(1, 21)
k_scores = []
for k in k_range:
    knn_k = KNeighborsClassifier(n_neighbors=k)
    knn_k.fit(X_train, y_train)
    k_scores.append(accuracy_score(y_test, knn_k.predict(X_test)) * 100)
ax.plot(k_range, k_scores, 'o-', color=ACCENT2, linewidth=2, markersize=6)
ax.axvline(x=11, color=ACCENT4, linestyle='--', label='k=11 (chosen)')
ax.set_xlabel('K Value'); ax.set_ylabel('Accuracy (%)')
ax.set_title('KNN: K Value Tuning', color=ACCENT4, fontsize=11)
ax.legend(); ax.grid(True)

# Summary table plot
ax = axes[1, 2]
ax.axis('off')
table_data = results[['Model','Accuracy','Precision','Recall','F1-Score']].values
col_labels  = ['Model','Acc %','Prec %','Rec %','F1 %']
tbl = ax.table(cellText=table_data, colLabels=col_labels,
               cellLoc='center', loc='center',
               bbox=[0, 0.2, 1, 0.6])
tbl.auto_set_font_size(False); tbl.set_fontsize(10)
for (r, c), cell in tbl.get_celld().items():
    cell.set_facecolor('#1a1a2e' if r > 0 else ACCENT)
    cell.set_text_props(color='white' if r == 0 else '#e0e0ff')
    cell.set_edgecolor('#444466')
ax.set_title('Evaluation Summary Table', color=ACCENT4, fontsize=11, pad=10)

plt.tight_layout()
plt.savefig('evaluation_results.png', dpi=150, bbox_inches='tight',
            facecolor='#0f0f1a')
plt.close()
print("\n✅ Evaluation plots saved → evaluation_results.png")

# ── 9. OVERFITTING vs UNDERFITTING ───────────────────────────
print("\n" + "─" * 60)
print("  STEP 6: OVERFITTING vs UNDERFITTING ANALYSIS")
print("─" * 60)

print("""
╔══════════════════════════════════════════════════════════╗
║          OVERFITTING vs UNDERFITTING                     ║
╠══════════════════════════════════════════════════════════╣
║  UNDERFITTING                                            ║
║  • Model too simple, can't learn data patterns           ║
║  • Low Train Accuracy + Low Test Accuracy                ║
║  • Fix: More features, complex model, less regularization║
╠══════════════════════════════════════════════════════════╣
║  OVERFITTING                                             ║
║  • Model memorizes training data, fails on new data      ║
║  • High Train Accuracy + Low Test Accuracy               ║
║  • Fix: Cross-validation, regularization, more data      ║
╠══════════════════════════════════════════════════════════╣
║  GOOD FIT (OUR GOAL ✅)                                  ║
║  • Train ≈ Test Accuracy (small gap)                     ║
║  • Model generalizes well to unseen data                 ║
╚══════════════════════════════════════════════════════════╝
""")

lr_train_acc  = accuracy_score(y_train, lr.predict(X_train)) * 100
lr_test_acc   = accuracy_score(y_test,  lr_pred) * 100
knn_train_acc = accuracy_score(y_train, knn.predict(X_train)) * 100
knn_test_acc  = accuracy_score(y_test,  knn_pred) * 100

print(f"  Logistic Regression → Train: {lr_train_acc:.2f}%  |  Test: {lr_test_acc:.2f}%  |  Gap: {abs(lr_train_acc-lr_test_acc):.2f}%")
print(f"  KNN (k=11)          → Train: {knn_train_acc:.2f}%  |  Test: {knn_test_acc:.2f}%  |  Gap: {abs(knn_train_acc-knn_test_acc):.2f}%")

if abs(lr_train_acc - lr_test_acc) < 5:
    print("\n  ✅ Logistic Regression: Good Fit (no significant overfitting)")
else:
    print("\n  ⚠️  Logistic Regression: Possible Overfitting")

if abs(knn_train_acc - knn_test_acc) < 5:
    print("  ✅ KNN: Good Fit (no significant overfitting)")
else:
    print("  ⚠️  KNN: Possible Overfitting")

print("\n" + "=" * 60)
print("  ✅ PROJECT COMPLETE! All files generated.")
print("=" * 60)
