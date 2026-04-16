/**
 * Test script to verify asset-backed lending functionality
 * Tests the specific user scenario: ₹12L income, ₹50k expenses, ₹50L loan, ₹1.52Cr assets
 */

const testCase = {
  dependents: "1",
  education: "Graduate",
  selfEmployed: "No",
  incomeAnnum: 1200000,        // ₹12L
  monthlyExpenses: 50000,       // ₹50k
  loanAmount: 5000000,          // ₹50L
  loanTerm: 7,                  // 7 years
  cibilScore: 720,              // Good credit
  residentialAssets: 50000000,  // ₹50L
  commercialAssets: 0,          // None
  luxuryAssets: 0,              // None
  bankAssets: 2000000,          // ₹20L
};

async function testAssetBackedLending() {
  try {
    console.log("🔍 Testing Asset-Backed Lending...");
    console.log("📋 Test Case:");
    console.log(`   Annual Income: ₹${(testCase.incomeAnnum / 100000).toFixed(0)}L`);
    console.log(`   Monthly Expenses: ₹${(testCase.monthlyExpenses / 1000).toFixed(0)}k`);
    console.log(`   Loan Request: ₹${(testCase.loanAmount / 100000).toFixed(0)}L`);
    console.log(`   Total Assets: ₹${((testCase.residentialAssets + testCase.bankAssets) / 10000000).toFixed(2)}Cr`);
    console.log();

    const response = await fetch("http://localhost:3005/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testCase),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("❌ API Error:", result);
      return;
    }

    console.log("✅ Analysis Result:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`Decision: ${result.decision}`);
    console.log(`Credit Score: ${result.aiCreditScore}/900`);
    console.log(`Default Probability: ${result.probabilityOfDefault}%`);
    console.log();

    console.log("📊 Income-Based Recommendation:");
    console.log(`   Recommended Amount: ₹${(result.recommendedAmount / 100000).toFixed(2)}L`);
    console.log(`   Interest Rate: ${result.interestRate}%`);
    console.log(`   Monthly EMI: ₹${(result.monthlyEMI / 1000).toFixed(0)}k`);
    console.log(`   DTI Ratio: ${result.debtToIncomeRatio}x`);
    console.log();

    if (result.assetBackedOption?.available) {
      console.log("💎 Asset-Backed Lending Option Available!");
      console.log(`   Maximum Amount: ₹${(result.assetBackedOption.maxAmount / 100000).toFixed(2)}L`);
      console.log(`   Interest Rate: ${result.assetBackedOption.interestRate}%`);
      console.log(`   Monthly EMI: ₹${(result.assetBackedOption.monthlyEMI / 1000).toFixed(0)}k`);
      console.log(`   Note: ${result.assetBackedOption.note}`);
      console.log();
      
      // Check if user can get their requested loan
      const canGetRequested = result.assetBackedOption.maxAmount >= testCase.loanAmount;
      console.log(canGetRequested 
        ? `✅ USER CAN GET FULL ₹${(testCase.loanAmount / 100000).toFixed(0)}L REQUEST via asset-backed lending!` 
        : `⚠️  Asset-backed lending allows ₹${(result.assetBackedOption.maxAmount / 100000).toFixed(2)}L (requested ₹${(testCase.loanAmount / 100000).toFixed(0)}L)`);
    } else {
      console.log("❌ Asset-backed lending NOT available");
    }

    console.log();
    console.log("📈 Other Metrics:");
    console.log(`   Asset-to-Loan Ratio: ${result.assetToLoanRatio}x`);
    console.log(`   Savings Ratio: ${result.savingsRatio}%`);
    console.log(`   Income Stability: ${result.incomeStability}`);
    console.log(`   Spending Behavior: ${result.spendingBehavior}`);

  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

testAssetBackedLending();
