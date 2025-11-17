document.getElementById("run-simulation").addEventListener("click", () => {
    const kwhMonth = Number(document.getElementById("kwh").value);
    const monthlyCost = Number(document.getElementById("monthlyCost").value);

    if (!kwhMonth || kwhMonth <= 0) {
        showResults("Please enter your monthly kWh usage.");
        return;
    }

    if (!monthlyCost || monthlyCost <= 0) {
        showResults("Please enter your total monthly energy bill.");
        return;
    }

    // Annual figures
    const yearlyKwh = kwhMonth * 12;
    const yearlyCost = monthlyCost * 12;


    // 15 kW COMMUNITY SOLAR PURCHASE MODEL

    const systemKW = 15;
    const installCostPerKW = 1400; // from report 
    const annualizedYears = 25; // avg solar array lifespan

    // Cost of 15 kW share (variables could be paramaterized later) 
    const systemCost = systemKW * installCostPerKW; // 21,000

    // Solar credits from report
    const annualCredit = 2256.92 

    // Simple annualized cost
    const annualizedCost = systemCost / annualizedYears;

    // Net annual cost (cost minus credit)
    const netAnnualCost = annualizedCost - annualCredit;

    // Break even calculations
				const paybackPeriod = systemCost / annualCredit			


    // PPA cost models. Pulled from google, I'll compile sources later if I need to 
    const ppaRates = {
        low: 0.035,        // $35/MWh = $0.035/kWh
        moderate: 0.050,   // $50/MWh = $0.05/kWh
        recent: 0.05676    // $56.76/MWh
    };
    const ppaCosts = {
        low: yearlyKwh * ppaRates.low,
        moderate: yearlyKwh * ppaRates.moderate,
        recent: yearlyKwh * ppaRates.recent
    };

    
    // Carbon footprint calculations
    const gridCO2 = yearlyKwh * 0.32;  // kg CO₂
    const solarCO2 = yearlyKwh * 0.04;
    const co2Saved = gridCO2 - solarCO2;

    
    const html = `
        <h3>Results</h3>
        <p><strong>Your yearly usage:</strong> ${yearlyKwh.toLocaleString()} kWh</p>
        <p><strong>Your yearly cost:</strong> $${yearlyCost.toFixed(2)}</p>
								</br>

        <h4>15 kW Share Community Solar Purchase</h4>
        <p>System cost: $${systemCost.toLocaleString()}</p>
        <p>Annualized system cost (25 years): $${annualizedCost.toFixed(2)}/year</p>
        <p>GLE annual credit at $0.12/kWh: <strong>$${annualCredit.toFixed(2)}</strong></p>
        <p><strong>Net yearly impact:</strong> $${netAnnualCost.toFixed(2)}</p>
        <p><strong>Payback period:</strong> ${paybackPeriod.toFixed(2)} years</p>
								</br>

        <h4>PPA-Based Solar Scenarios</h4>
        <ul>
            <li><strong>Low-cost utility PPA</strong> (~$35/MWh): $${ppaCosts.low.toFixed(2)} / year</li>
            <li><strong>Moderate PPA</strong> (~$50/MWh): $${ppaCosts.moderate.toFixed(2)} / year</li>
            <li><strong>Recent market PPA</strong> (~$56.76/MWh): $${ppaCosts.recent.toFixed(2)} / year</li>
        </ul>

        <h4>Carbon Comparison</h4>
        <p>Current grid emissions: ${gridCO2.toFixed(1)} kg CO₂/year</p>
        <p>Solar lifecycle emissions: ${solarCO2.toFixed(1)} kg CO₂/year</p>
        <p><strong>CO₂ Saved:</strong> ${co2Saved.toFixed(1)} kg/year</p>
    `;

    showResults(html);
});

function showResults(html) {
    document.getElementById("results").innerHTML = html;
}

