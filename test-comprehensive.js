/**
 * Comprehensive test: Asset-Backed Lending Feature Validation
 * Tests three scenarios to ensure the feature works correctly
 */

const scenarios = [
  {
    name: "✅ HIGH ASSETS - Asset-Backed Should Be AVAILABLE",
    data: {
      dependents: "1",
      education: "Graduate",
      selfEmployed: "No",
      incomeAnnum: 1200000,       // ₹12L
      monthlyExpenses: 50000,      // ₹50k
      loanAmount: 5000000,         // ₹50L
      loanTerm: 7,
      cibilScore: 720,
      residentialAssets: 50000000, // ₹50L
      commercialAssets: 0,
      luxuryAssets: 0,
      bankAssets: 2000000,         // ₹2L
      // Total: ₹52L | Ratio: 52/50 = 1.04x (> 0.8) ✅
    },
    expectedAssetBacked: true,
    expectedAmount: 5000000,
  },
  {
    name: "❌ LOW ASSETS - Asset-Backed Should NOT Be Available",
    data: {
      dependents: "1",
      education: "Graduate",
      selfEmployed: "No",
      incomeAnnum: 1200000,    // ₹12L
      monthlyExpenses: 50000,   // ₹50k
      loanAmount: 5000000,      // ₹50L
      loanTerm: 7,
      cibilScore: 720,
      residentialAssets: 5000000,  // ₹5L
      commercialAssets: 0,
      luxuryAssets: 0,
      bankAssets: 500000,          // ₹0.5L
      // Total: ₹5.5L | Ratio: 5.5/50 = 0.11 (< 0.8) ❌
    },
    expectedAssetBacked: false,
    expectedAmount: 1895000,  // ~₹18.95L (income-based limit)
  },
  {
    name: "⚠️  BALANCED - Asset-Backed May Not Be Needed",
    data: {
      dependents: "1",
      education: "Graduate",
      selfEmployed: "No",
      incomeAnnum: 2500000,    // ₹25L (higher income)
      monthlyExpenses: 60000,   // ₹60k
      loanAmount: 5000000,      // ₹50L
      loanTerm: 7,
      cibilScore: 750,
      residentialAssets: 20000000, // ₹20L
      commercialAssets: 0,
      luxuryAssets: 0,
      bankAssets: 5000000,         // ₹5L
      // Total: ₹25L | Ratio: 25/50 = 0.5 (< 0.8) ❌
      // But income might allow full loan
    },
    expectedAssetBacked: false,
  },
];

let passed = 0;
let failed = 0;

async function runScenario(scenario) {
  try {
    const response = await fetch("http://localhost:3005/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(scenario.data),
    });
    const result = await response.json();
    const data = result.data;

    console.log(`\n${scenario.name}`);
    console.log("━".repeat(60));

    const isAvailable = data.assetBackedOption?.available === true;
    const matchesExpectation = isAvailable === scenario.expectedAssetBacked;

    if (matchesExpectation) {
      console.log("✅ PASS");
      passed++;
    } else {
      console.log("❌ FAIL");
      failed++;
    }

    console.log(`   Asset-Backed Available: ${isAvailable ? "YES" : "NO"} (Expected: ${scenario.expectedAssetBacked ? "YES" : "NO"})`);
    console.log(`   Recommended Amount: ₹${(data.recommendedAmount / 100000).toFixed(2)}L (Income-based)`);

    if (isAvailable) {
      console.log(`   Asset-Backed Amount: ₹${(data.assetBackedOption.maxAmount / 100000).toFixed(2)}L`);
      console.log(`   Interest Rate: ${data.assetBackedOption.interestRate}%`);
      console.log(`   Monthly EMI: ₹${(data.assetBackedOption.monthlyEMI / 1000).toFixed(0)}k`);
    }

    console.log(`   Asset-to-Loan Ratio: ${data.assetToLoanRatio}x`);
  } catch (error) {
    console.error(`❌ ERROR: ${error.message}`);
    failed++;
  }
}

async function runAllTests() {
  console.log("\n🧪 ASSET-BACKED LENDING FEATURE VALIDATION");
  console.log("=".repeat(60));

  for (const scenario of scenarios) {
    await runScenario(scenario);
  }

  console.log("\n" + "=".repeat(60));
  console.log(`📊 Results: ${passed} PASSED, ${failed} FAILED`);
  console.log("=".repeat(60));
}

runAllTests();
