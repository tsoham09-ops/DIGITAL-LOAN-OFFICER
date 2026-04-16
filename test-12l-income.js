// Test fix for ₹12L income
const testData = {
  dependents: "0",
  education: "Graduate",
  selfEmployed: "No",
  incomeAnnum: 1200000,       // ₹12L
  monthlyExpenses: 25000,      // ₹25k (normal expenses)
  loanAmount: 2400000,         // ₹24L (requested)
  loanTerm: 10,
  cibilScore: 700,
  residentialAssets: 5000000,  // ₹5L
  commercialAssets: 0,
  luxuryAssets: 0,
  bankAssets: 1000000,         // ₹1L
};

fetch("http://localhost:3005/api/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(testData),
})
  .then((res) => res.json())
  .then((data) => {
    const d = data.data;
    console.log("📊 FIXED: ₹12L Annual Income Analysis");
    console.log("━".repeat(60));
    console.log(`Monthly Income: ₹${(d.monthlyIncome / 1000).toFixed(0)}k`);
    console.log(`35% EMI Limit: ₹${(d.monthlyIncome * 0.35 / 1000).toFixed(0)}k`);
    console.log();
    console.log(`✅ Recommended Amount: ₹${(d.recommendedAmount / 100000).toFixed(2)}L`);
    console.log(`✅ Interest Rate: ${d.interestRate}%`);
    console.log(`✅ Monthly EMI: ₹${(d.monthlyEMI / 1000).toFixed(0)}k`);
    console.log(`✅ Tenure: ${d.recommendedTenure} years`);
    console.log();
    console.log(`EMI as % of Income: ${((d.monthlyEMI / d.monthlyIncome) * 100).toFixed(1)}%`);
  })
  .catch((err) => console.error("❌ Error:", err));
