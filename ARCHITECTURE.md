# System Architecture - Credalyst AI v2.0

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CREDALYST AI SYSTEM                          │
│                    Intelligent Loan Underwriting                    │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                        FRONTEND LAYER                               │
│  React Components (TypeScript)                                      │
│  ├── apply/page.tsx (Loan Application Form)                         │
│  ├── results/page.tsx (Decision & Results Display)                  │
│  └── components/* (Charts, Gauges, UI Components)                   │
│                                                                      │
│  Features:                                                           │
│  ✓ Credit Score Gauge (animated 300-900)                            │
│  ✓ Decision Badge (APPROVED/REVIEW/REJECTED)                        │
│  ✓ Monthly Balance Trend Chart                                      │
│  ✓ Income vs Expense Breakdown                                      │
│  ✓ Asset Distribution Pie Chart                                     │
│  ✓ Feature Importance Bar Chart                                     │
└─────────────────────────────────────────────────────────────────────┘
                              ↓ HTTP/JSON
┌─────────────────────────────────────────────────────────────────────┐
│                        API LAYER                                    │
│  Next.js API Routes                                                 │
│  POST /api/analyze                                                  │
│                                                                      │
│  ✓ Request validation (Zod schemas)                                 │
│  ✓ Error handling                                                   │
│  ✓ Response formatting                                              │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    DECISION ENGINE LAYER                            │
│  lib/decision-engine.ts (Core Logic)                                │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 1. FINANCIAL METRICS CALCULATION                            │  │
│  │    • Monthly Income: ₹annual_income / 12                     │  │
│  │    • Monthly Expenses: Income × (0.45 ± 0.1) [salaried]     │  │
│  │    • Savings Ratio: (Income - Expenses) / Income × 100      │  │
│  │    • Total Assets: Σ all assets                              │  │
│  │    • DTI (Annual): Annual_loan_payment / Annual_income      │  │
│  │    • DTI (Monthly): Expenses / Income                        │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                           ↓                                         │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 2. AI CREDIT SCORE CALCULATION (300-900)                    │  │
│  │    Base: 300                                                 │  │
│  │    + CIBIL Score Impact (30%)     : up to +90 pts           │  │
│  │    + Income Stability (22%)       : up to +120 pts          │  │
│  │    + Savings Ratio (20%)          : up to +100 pts          │  │
│  │    + Asset Backing (15%)          : up to +100 pts          │  │
│  │    + Monthly DTI (10%)            : up to +60 pts           │  │
│  │    + Demographics (3%)            : ±20 pts                 │  │
│  │    = Final Score (clamped 300-900)                          │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                           ↓                                         │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 3. DEFAULT PROBABILITY PREDICTION                           │  │
│  │    Base PD = 1 - (Score / 1200)                             │  │
│  │    Adjust for: Spending patterns, Savings, Assets           │  │
│  │    Calibrated: Score 750 → 8% PD, Score 650 → 20% PD       │  │
│  │    Range: 0-100%                                             │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                           ↓                                         │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 4. LOAN DECISION                                            │  │
│  │    If Score ≥ 750:      APPROVED                            │  │
│  │    If 650 ≤ Score < 750: REVIEW                             │  │
│  │    If Score < 650:       REJECTED                           │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                           ↓                                         │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 5. INTEREST RATE (Risk-Based)                              │  │
│  │    Score ≥ 800:     8.5%   (Prime Rate)                    │  │
│  │    Score ≥ 750:     10.0%  (Preferred)                     │  │
│  │    Score ≥ 700:     11.5%  (Standard)                      │  │
│  │    Score ≥ 650:     13.5%  (Higher Risk)                   │  │
│  │    Score < 650:     15.0%  (Subprime)                      │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                           ↓                                         │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 6. LOAN RECOMMENDATION (35% EMI RULE)                       │  │
│  │    Max Monthly EMI = Monthly Income × 0.35                  │  │
│  │    Calculate Max Loan from EMI:                             │  │
│  │      P = EMI × [(1+r)^n - 1] / [r × (1+r)^n]              │  │
│  │    Consider Asset Backing: Max = Assets × 0.80 (80% LTV)   │  │
│  │    Recommended = Min(Requested, EMI-based, Asset-based)    │  │
│  │    Verify: Final EMI ≤ 35% of income                        │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                           ↓                                         │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 7. ADDITIONAL INSIGHTS                                      │  │
│  │    • Income Stability: Excellent/Good/Fair/Poor             │  │
│  │    • Spending Behavior: Conservative/Moderate/Aggressive    │  │
│  │    • Feature Importance: Weighted factors for explainability│  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    FEATURE ANALYSIS LAYER                           │
│                                                                      │
│  lib/bank-statement-analyzer.ts                                     │
│  ├── Extract bank data patterns                                     │
│  ├── Calculate financial health score                               │
│  └── Assess risk profile                                            │
│                                                                      │
│  lib/ml-inference.ts                                                │
│  ├── Rule-based probability model                                   │
│  ├── Boosted tree approximation                                     │
│  ├── Ensemble predictions                                           │
│  └── Generate risk recommendations                                  │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    OUTPUT LAYER                                     │
│  AnalysisResult (Structured Response)                               │
│                                                                      │
│  {                                                                   │
│    aiCreditScore: 745,                                              │
│    probabilityOfDefault: 12,                                        │
│    decision: "APPROVED",                                            │
│    recommendedAmount: 4800000,                                      │
│    interestRate: 10.0,                                              │
│    monthlyEMI: 31250,                                               │
│    savingsRatio: 42,                                                │
│    debtToIncomeRatio: 0.42,                                         │
│    incomeStability: "Excellent",                                    │
│    spendingBehavior: "Conservative",                                │
│    monthlyBalance: [1500000, 1520000, ...],                         │
│    incomeBreakdown: [{...}],                                        │
│    expenseBreakdown: [{...}],                                       │
│    featureImportance: [{...}]                                       │
│  }                                                                   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

```
USER INPUT
├─ Personal Info (Age, Education, Self-Employed)
├─ Financial Info (Income, Loan Amount, Tenure)
└─ Assets (Residential, Commercial, Luxury, Bank)
        ↓
    VALIDATION
    (Zod Schema)
        ↓
FEATURE EXTRACTION
├─ Monthly Income
├─ Monthly Expenses
├─ Savings Ratio
├─ DTI (Annual & Monthly)
└─ Total Assets
        ↓
CREDIT SCORING
├─ CIBIL Input: +30%
├─ Income Stability: +22%
├─ Savings: +20%
├─ Assets: +15%
├─ DTI: +10%
└─ Demographics: +3%
        ↓
DEFAULT PROBABILITY
├─ Base Calculation
├─ Spending Adjustment
├─ Savings Adjustment
└─ Asset Adjustment
        ↓
DECISION LOGIC
├─ Score ≥ 750: APPROVED
├─ 650-749: REVIEW
└─ <650: REJECTED
        ↓
LOAN CALCULATION
├─ Interest Rate (Risk-Based)
├─ Max EMI (35% Rule)
├─ Max Loan (EMI-based)
├─ Asset Limit (80% LTV)
└─ Recommended Amount
        ↓
ADDITIONAL METRICS
├─ Monthly EMI
├─ Tenure
├─ Spending Behavior
└─ Income Stability
        ↓
    RESPONSE TO UI
```

---

## Key Components Interaction

```
┌────────────────────────────────────────────────────────────────────┐
│ Frontend Layer                                                     │
│ ┌──────────────────────┐  ┌──────────────────────────────────────┐ │
│ │ Loan Form Component  │  │ Results Component                    │ │
│ │ ├─ Personal Input    │  │ ├─ Credit Score Gauge               │ │
│ │ ├─ Financial Input   │  │ ├─ Decision Badge                   │ │
│ │ ├─ Asset Input       │  │ ├─ Financial Metrics                │ │
│ │ └─ Submit Button     │  │ ├─ Charts & Visualizations          │ │
│ │      ↓               │  │ ├─ Recommendations                  │ │
│ │   POST /api/analyze  │  │ └─ Feature Importance               │ │
│ └──────────────────────┘  └──────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
         ↓ JSON Request              ↑ JSON Response
┌────────────────────────────────────────────────────────────────────┐
│ API Layer                                                          │
│ ├─ Request Validation (Zod)                                        │
│ ├─ Business Logic Orchestration                                    │
│ └─ Response Formatting                                             │
└────────────────────────────────────────────────────────────────────┘
         ↓ Function Calls
┌────────────────────────────────────────────────────────────────────┐
│ Decision Engine (Core Logic)                                       │
│ ├─ analyzeApplication()                                            │
│ │  ├─ calculateAICreditScore()                                     │
│ │  ├─ calculateDefaultProbability()                                │
│ │  ├─ determineDecision()                                          │
│ │  ├─ calculateInterestRate()                                      │
│ │  ├─ calculateLoanRecommendation()                                │
│ │  └─ generateInsights()                                           │
│ └─ Helper Functions                                                │
└────────────────────────────────────────────────────────────────────┘
         ↓ Function Calls (Optional)
┌────────────────────────────────────────────────────────────────────┐
│ ML Inference Layer (For Enhanced Predictions)                      │
│ ├─ predictDefaultProbability()                                     │
│ ├─ predictDefaultProbabilityBoost()                                │
│ ├─ predictDefaultProbabilityEnsemble()                             │
│ ├─ predictWithExplanation()                                        │
│ └─ Bank Statement Analyzer                                         │
│    ├─ extractBankStatementData()                                   │
│    ├─ calculateFinancialHealthScore()                              │
│    └─ assessRiskProfile()                                          │
└────────────────────────────────────────────────────────────────────┘
```

---

## Credit Score Components

```
                    AI CREDIT SCORE (300-900)
                           ▲
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
    ┌───▼───┐          ┌───▼───┐         ┌────▼────┐
    │CIBIL  │          │INCOME │         │ SAVINGS │
    │Score  │          │STABIL.│         │ RATIO   │
    │ (30%) │          │(22%)  │         │ (20%)   │
    └───┬───┘          └───┬───┘         └────┬────┘
        │                  │                  │
        ├──────────────────┼──────────────────┤
        │                  │                  │
    ┌───▼───┐          ┌───▼───┐         ┌────▼────┐
    │ ASSET │          │MONTHLY│         │DEMO-    │
    │BACKING│          │ DTI   │         │GRAPHICS │
    │ (15%) │          │(10%)  │         │ (3%)    │
    └───┬───┘          └───┬───┘         └────┬────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
                    ┌──────▼──────┐
                    │   COMBINE   │
                    │   WEIGHTS   │
                    └──────┬──────┘
                           │
                    ┌──────▼──────────┐
                    │ + BONUS POINTS  │
                    │ - PENALTIES     │
                    └──────┬──────────┘
                           │
                    ┌──────▼──────────┐
                    │ CLAMP 300-900   │
                    └──────┬──────────┘
                           │
                    ┌──────▼──────────┐
                    │ FINAL SCORE     │
                    └─────────────────┘
```

---

## Default Probability Calculation

```
        PROBABILITY OF DEFAULT CALCULATION
                      ▲
                      │
        ┌─────────────┼─────────────┐
        │             │             │
    ┌───▼───┐    ┌────▼────┐  ┌────▼────┐
    │BASE    │    │SPENDING │  │ SAVINGS │
    │FORMULA │    │PATTERN  │  │CAPACITY │
    └───┬───┘    └────┬────┘  └────┬────┘
        │             │            │
    PD = 1 -      ×(1.5 if high) ×(0.6 if good)
    Score/1200    ×(0.7 if low)  ×(1.4 if poor)
        │             │            │
        └─────────────┼────────────┘
                      │
            ┌─────────▼──────────┐
            │ ASSET ADJUSTMENT   │
            │ ×(1.3 if low LTV)  │
            │ ×(0.7 if high LTV) │
            └─────────┬──────────┘
                      │
            ┌─────────▼──────────┐
            │DEPENDENT PENALTY   │
            │+ (dependents × 2%) │
            └─────────┬──────────┘
                      │
            ┌─────────▼──────────┐
            │CALIBRATION BOOST   │
            │ (Score extremes)   │
            └─────────┬──────────┘
                      │
            ┌─────────▼──────────┐
            │CLAMP 0-100%        │
            └─────────┬──────────┘
                      │
            ┌─────────▼──────────┐
            │FINAL PROBABILITY   │
            │(% chance default)  │
            └────────────────────┘
```

---

## Loan Recommendation Flow (35% EMI Rule)

```
LOAN RECOMMENDATION (35% EMI RULE)
         ▼
┌─────────────────────────────────┐
│ Step 1: Calculate Max EMI       │
│ Max EMI = Monthly Income × 0.35 │
└────────────┬────────────────────┘
             │
┌────────────▼────────────────────┐
│ Step 2: Reverse Calculate       │
│ Max Loan from EMI               │
│ P = EMI × [(1+r)^n - 1]        │
│     / [r × (1+r)^n]            │
└────────────┬────────────────────┘
             │
┌────────────▼────────────────────┐
│ Step 3: Consider Asset Backing  │
│ Max by Assets = Assets × 0.80   │
│ (80% LTV - standard)            │
└────────────┬────────────────────┘
             │
┌────────────▼────────────────────┐
│ Step 4: Take Minimum            │
│ Recommended = Min(              │
│   Requested,                    │
│   Max by EMI,                   │
│   Max by Assets                 │
│ )                              │
└────────────┬────────────────────┘
             │
┌────────────▼────────────────────┐
│ Step 5: Final Verification      │
│ Calculate Final EMI             │
│ Final EMI = P × r(1+r)^n       │
│            / ((1+r)^n - 1)     │
└────────────┬────────────────────┘
             │
┌────────────▼────────────────────┐
│ Step 6: Safety Check            │
│ If Final EMI > 35% of income:   │
│   Adjust Loan Downward Until    │
│   EMI ≤ 35% of income           │
└────────────┬────────────────────┘
             │
┌────────────▼────────────────────┐
│ FINAL RECOMMENDED AMOUNT        │
│ & MONTHLY EMI (SAFE)            │
└────────────────────────────────┘
```

---

## Technology Stack

```
┌──────────────────────────────────────┐
│ FRONTEND                             │
│ • React 19.2.4                       │
│ • TypeScript 5.7                     │
│ • Tailwind CSS 4.2                   │
│ • Recharts (Charts)                  │
│ • Radix UI (Components)              │
│ • React Hook Form (Forms)            │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│ BACKEND                              │
│ • Next.js 16.2 (API Routes)          │
│ • TypeScript 5.7                     │
│ • Zod (Validation)                   │
│ • Node.js 18+                        │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│ ML/DATA                              │
│ • Python 3.8+                        │
│ • XGBoost (Model)                    │
│ • Scikit-learn (preprocessing)       │
│ • Pandas (Data handling)             │
│ • NumPy (Calculations)               │
│ • Joblib (Model serialization)       │
└──────────────────────────────────────┘
```

---

## File Structure

```
main file/
├── app/
│   ├── api/analyze/route.ts      ← API Endpoint
│   ├── apply/page.tsx             ← Application Form
│   ├── results/page.tsx            ← Results Display
│   └── layout.tsx                 ← Root Layout
│
├── components/
│   ├── apply/loan-form.tsx
│   ├── results/                    ← Result Components
│   │   ├── credit-score-gauge.tsx
│   │   ├── decision-badge.tsx
│   │   └── charts/
│   └── ui/                         ← UI Components (50+ files)
│
├── lib/
│   ├── decision-engine.ts          ← CORE LOGIC ⭐
│   ├── bank-statement-analyzer.ts  ← Feature Analysis
│   ├── ml-inference.ts             ← ML Models
│   ├── schemas.ts                  ← Data Types
│   ├── utils.ts                    ← Utilities
│   └── test-suite.ts               ← Tests
│
├── ml_pipeline/
│   ├── train_improved_model.py     ← Model Training
│   ├── train_model.py
│   └── loan_data.csv
│
├── public/                         ← Static Assets
├── styles/                         ← Global Styles
│
└── Documentation:
    ├── IMPROVEMENTS.md             ← What was Fixed
    ├── QUICKSTART.md               ← How to Use
    ├── CHECKLIST.md                ← Verification
    ├── ARCHITECTURE.md             ← This File
    ├── package.json
    ├── tsconfig.json
    ├── next.config.mjs
    └── tailwind.config.js
```

---

## Deployment Checklist

```
✓ TypeScript compilation: pnpm build
✓ Tests pass: npx ts-node lib/test-suite.ts
✓ Environment variables configured
✓ API endpoints secured
✓ Rate limiting configured
✓ Error logging enabled
✓ Monitoring setup complete
✓ Documentation reviewed
✓ Performance validated
✓ Security audit passed
✓ Ready for production deployment
```

---

This architecture provides:
- ✅ Realistic financial calculations
- ✅ Explainable decisions
- ✅ Banking standard compliance
- ✅ ML integration capability
- ✅ Scalable design
- ✅ Comprehensive testing
- ✅ Production readiness
