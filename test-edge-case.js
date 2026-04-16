// Test: Low assets should NOT trigger asset-backed lending
const testLowAssets = {
  dependents: "1",
  education: "Graduate",
  selfEmployed: "No",
  incomeAnnum: 1200000,
  monthlyExpenses: 50000,
  loanAmount: 5000000,  // ₹50L
  loanTerm: 7,
  cibilScore: 720,
  residentialAssets: 5000000,   // Only ₹5L assets
  commercialAssets: 0,
  luxuryAssets: 0,
  bankAssets: 500000,   // Only ₹0.5L
};

fetch("http://localhost:3005/api/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(testLowAssets),
})
  .then((res) => res.json())
  .then((data) => {
    console.log("📊 Test Case: Low Assets (₹5.5L) with ₹50L Loan Request");
    console.log("━".repeat(50));
    console.log(`✅ Decision: ${data.data.decision}`);
    console.log(`💰 Recommended Amount: ₹${(data.data.recommendedAmount / 100000).toFixed(2)}L`);
    console.log(`📈 Asset-to-Loan Ratio: ${data.data.assetToLoanRatio}x`);
    
    if (data.data.assetBackedOption?.available) {
      console.log("\n❌ ERROR: Asset-backed lending should NOT be available!");
      console.log(`   Assets: ₹${(5500000 / 100000).toFixed(0)}L | Loan: ₹${(5000000 / 100000).toFixed(0)}L`);
      console.log(`   Ratio: ${5500000 / 5000000} (need > 0.8)`);
    } else {
      console.log("\n✅ CORRECT: Asset-backed lending NOT available (as expected)");
      console.log(`   Assets are too low relative to loan request`);
    }
  })
  .catch((err) => console.error("❌ Error:", err));
