/**
 * Reverse-engineer and verify the math from the screenshot
 * Loan: ₹42,91,036
 * Rate: 15%
 * Tenure: 5 years
 * EMI: ₹1,02,083
 */

// Given values
const loanAmount = 4291036;
const interestRate = 15;
const tenure = 5;
const emiShown = 102083;

// Calculate EMI using standard formula
const monthlyRate = interestRate / 100 / 12;
const totalMonths = tenure * 12;

const numerator = Math.pow(1 + monthlyRate, totalMonths) - 1;
const denominator = monthlyRate * Math.pow(1 + monthlyRate, totalMonths);
const calculatedEMI = Math.round((loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
  (Math.pow(1 + monthlyRate, totalMonths) - 1));

console.log("📊 MATH VERIFICATION");
console.log("━".repeat(70));
console.log(`Loan Amount: ₹${(loanAmount / 100000).toFixed(2)}L`);
console.log(`Interest Rate: ${interestRate}% p.a.`);
console.log(`Tenure: ${tenure} years = ${totalMonths} months`);
console.log();
console.log(`EMI Shown in Screenshot: ₹${emiShown.toLocaleString('en-IN')}`);
console.log(`EMI Calculated:         ₹${calculatedEMI.toLocaleString('en-IN')}`);
console.log(`Difference:             ₹${(calculatedEMI - emiShown).toLocaleString('en-IN')}`);
console.log(`Match: ${Math.abs(calculatedEMI - emiShown) < 100 ? "✅ YES" : "❌ NO"}`);
console.log();

// Now check if this is realistic
console.log("💰 AFFORDABILITY CHECK");
console.log("━".repeat(70));

// If monthly income is ₹1L (₹12L annual)
const monthlyIncome = 100000;
const annualIncome = 1200000;

console.log(`Monthly Income: ₹${(monthlyIncome / 1000).toFixed(0)}k`);
console.log(`Annual Income: ₹${(annualIncome / 100000).toFixed(0)}L`);
console.log();

const emiPercentage = (calculatedEMI / monthlyIncome) * 100;
const loanToIncome = loanAmount / annualIncome;

console.log(`EMI as % of Income: ${emiPercentage.toFixed(1)}%`);
console.log(`Loan-to-Income Ratio: ${loanToIncome.toFixed(1)}x`);
console.log();

if (emiPercentage > 35) {
  console.log(`❌ NOT REALISTIC: EMI is ${emiPercentage.toFixed(1)}% of income (max should be 35%)`);
  console.log(`   This applicant can only afford ₹${((monthlyIncome * 0.35) / 1000).toFixed(0)}k EMI`);
}

if (loanToIncome > 5) {
  console.log(`❌ HIGH RISK: Loan is ${loanToIncome.toFixed(1)}x annual income (max should be ~5x)`);
}

console.log();
console.log("WHAT'S THE ISSUE?");
console.log("━".repeat(70));
console.log("✅ Math is CORRECT - EMI calculation is accurate");
console.log("❌ Decision logic is WRONG - Should show REJECTED without recommendations");
console.log("❌ Application is UNREALISTIC - User cannot afford ₹102k EMI on ₹1L income");
