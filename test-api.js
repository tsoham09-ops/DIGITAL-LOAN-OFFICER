// Simple test script to verify asset-backed lending API
const testData = {
  dependents: "1",
  education: "Graduate",
  selfEmployed: "No",
  incomeAnnum: 1200000,
  monthlyExpenses: 50000,
  loanAmount: 5000000,
  loanTerm: 7,
  cibilScore: 720,
  residentialAssets: 50000000,
  commercialAssets: 0,
  luxuryAssets: 0,
  bankAssets: 2000000,
};

fetch("http://localhost:3005/api/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(testData),
})
  .then((res) => res.json())
  .then((data) => {
    console.log("✅ API Response:");
    console.log(JSON.stringify(data, null, 2));
    
    if (data.assetBackedOption?.available) {
      console.log("\n💎 ASSET-BACKED LENDING AVAILABLE!");
      console.log(`   Max Amount: ₹${(data.assetBackedOption.maxAmount / 100000).toFixed(2)}L`);
      console.log(`   Interest Rate: ${data.assetBackedOption.interestRate}%`);
    }
  })
  .catch((err) => console.error("❌ Error:", err));
