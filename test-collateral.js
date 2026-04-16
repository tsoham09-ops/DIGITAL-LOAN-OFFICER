// Test collateral loan amount calculation
const testData = {
  dependents: "0",
  education: "Graduate",
  selfEmployed: "No",
  incomeAnnum: 1200000,       // ₹12L
  monthlyExpenses: 25000,      // ₹25k
  loanAmount: 2400000,         // ₹24L
  loanTerm: 10,
  cibilScore: 700,
  residentialAssets: 30000000, // ₹30L residential
  commercialAssets: 10000000,  // ₹10L commercial
  luxuryAssets: 5000000,       // ₹5L luxury
  bankAssets: 5000000,         // ₹5L bank
};

fetch("http://localhost:3005/api/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(testData),
})
  .then((res) => res.json())
  .then((data) => {
    const d = data.data;
    console.log("📊 COLLATERAL LOAN CALCULATION TEST");
    console.log("━".repeat(70));
    console.log();
    console.log("ASSETS BREAKDOWN:");
    console.log(`  Residential: ₹${(30000000 / 100000).toFixed(0)}L`);
    console.log(`  Commercial:  ₹${(10000000 / 100000).toFixed(0)}L`);
    console.log(`  Luxury:      ₹${(5000000 / 100000).toFixed(0)}L`);
    console.log(`  Bank:        ₹${(5000000 / 100000).toFixed(0)}L`);
    console.log(`  ────────────────`);
    console.log(`  TOTAL:       ₹${(d.totalAssets / 100000).toFixed(0)}L`);
    console.log();
    console.log("LOAN OPTIONS:");
    console.log(`  1️⃣  Income-Based:     ₹${(d.recommendedAmount / 100000).toFixed(2)}L`);
    console.log(`       └─ EMI: ₹${(d.monthlyEMI / 1000).toFixed(0)}k (${((d.monthlyEMI / d.monthlyIncome) * 100).toFixed(1)}% of income)`);
    console.log();
    console.log(`  2️⃣  Collateral Loan:  ₹${(d.collateralLoanAmount / 100000).toFixed(2)}L`);
    console.log(`       └─ Calculation: ₹${(d.totalAssets / 100000).toFixed(0)}L × 80% LTV = ₹${(d.collateralLoanAmount / 100000).toFixed(2)}L`);
    console.log();
    if (d.assetBackedOption?.available) {
      console.log(`  3️⃣  Asset-Backed:     ₹${(d.assetBackedOption.maxAmount / 100000).toFixed(2)}L`);
      console.log(`       └─ Rate: ${d.assetBackedOption.interestRate}% | EMI: ₹${(d.assetBackedOption.monthlyEMI / 1000).toFixed(0)}k`);
    }
    console.log();
    console.log("✅ All three columns should now display in the results page!");
  })
  .catch((err) => console.error("❌ Error:", err));
