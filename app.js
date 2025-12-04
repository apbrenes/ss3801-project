// TAB SWITCHING SYSTEM
const tabButtons = document.querySelectorAll(".tab-button");
const tabContents = document.querySelectorAll(".tab-content");

tabButtons.forEach(button => {
    button.addEventListener("click", () => {
        const targetTab = button.dataset.tab;

        // Remove active from all buttons
        tabButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        // Show only selected tab content
        tabContents.forEach(section => {
            if (section.id === targetTab) {
                section.classList.add("active");
            } else {
                section.classList.remove("active");
            }
        });
    });
});

// Destroy old charts before drawing new ones
let communityChartInstance = null;
let ppaChartInstance = null;
let co2ChartInstance = null;

// COMMUNITY SOLAR CHART
function renderCommunityChart(currentCost, solarCost) {
    const ctx = document.getElementById("communityChart").getContext("2d");

    if (communityChartInstance) communityChartInstance.destroy();

    communityChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Current Yearly Cost", "Community Solar Net Cost"],
            datasets: [{
                data: [currentCost, solarCost]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

// PPA CHART
function renderPpaChart(currentCost, low, moderate, recent) {
    const ctx = document.getElementById("ppaChart").getContext("2d");

    if (ppaChartInstance) ppaChartInstance.destroy();

    ppaChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Current", "Low PPA", "Moderate PPA", "Recent PPA"],
            datasets: [{
                data: [currentCost, low, moderate, recent]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

// CO2 CHART
function renderCo2Chart(grid, solar) {
    const ctx = document.getElementById("co2Chart").getContext("2d");

    if (co2ChartInstance) co2ChartInstance.destroy();

    co2ChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Current Emissions", "Solar Emissions"],
            datasets: [{
                data: [grid, solar]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    ticks: {
                        callback: function(value) {
                            return value + ' kg CO₂';
                        }
                    }
                }
            }
        }
    });
}

// RUN SIMULATION
document.getElementById("run-simulation").addEventListener("click", () => {
    const kwhMonth = Number(document.getElementById("kwh").value);
    const monthlyCost = Number(document.getElementById("monthlyCost").value);

    if (!kwhMonth || kwhMonth <= 0) {
        document.getElementById("results").innerHTML = "Please enter your monthly kWh usage.";
        return;
    }

    if (!monthlyCost || monthlyCost <= 0) {
        document.getElementById("results").innerHTML = "Please enter your total monthly energy bill.";
        return;
    }

    // Annual figures
    const yearlyKwh = kwhMonth * 12;
    const yearlyCost = monthlyCost * 12;

    // COMMUNITY SOLAR: 15 kW MODEL
    const systemKW = 15;
    const installCostPerKW = 1400;
    const annualizedYears = 25;

    const systemCost = systemKW * installCostPerKW;
    const annualCredit = 2256.92;
    const annualizedCost = systemCost / annualizedYears;
    const netAnnualCost = annualizedCost - annualCredit;
    const paybackPeriod = systemCost / annualCredit;

    // PPA SCENARIOS
    const ppaRates = {
        low: 0.035,
        moderate: 0.05,
        recent: 0.05676
    };

    const ppaCosts = {
        low: yearlyKwh * ppaRates.low,
        moderate: yearlyKwh * ppaRates.moderate,
        recent: yearlyKwh * ppaRates.recent
    };

    // CO₂ FOOTPRINT
    const gridCO2 = yearlyKwh * 0.32;
    const solarCO2 = yearlyKwh * 0.04;
    const co2Saved = gridCO2 - solarCO2;

    // SEND OUTPUT TO EACH TAB

    // CURRENT TAB, Summary is here so that it only shows once the simulation is run
    document.getElementById("results").innerHTML = `
        <h3>Your Current Energy Usage</h3>
        <p><strong>Yearly Usage:</strong> ${yearlyKwh.toLocaleString()} kWh</p>
        <p><strong>Yearly Cost:</strong> $${yearlyCost.toFixed(2)}</p>
        <p><strong>Effective Cost per kWh:</strong> $${(monthlyCost / kwhMonth).toFixed(3)}</p>
        <details class="info-block">
            <summary>How Your Current Electricity Cost Works</summary>
            <p>
                Beaver Island currently relies on imported electricity supplied through an underwater transmission
                cable. Your monthly bill reflects not only energy consumed (kWh) but also infrastructure costs and 
                service fees. This section calculates your yearly usage and projects how alternative local renewable
                systems could compare. <br><br>
		<small>*Note: All costs in this simulation are projections/estimations based on a study 
		done by the Michigan Technological University Alternative Energy Enterprise and may not reflect future
		real-world costs.</small>
            </p>
        </details>
    `;

    // COMMUNITY SOLAR TAB
    document.getElementById("community-results").innerHTML = `
        <h3>15 kW Community Solar Purchase</h3>
        <p>System Cost (upfront): $${systemCost.toLocaleString()}</p>
        <p>Annualized Cost (25 yrs): $${annualizedCost.toFixed(2)}/yr</p>
        <p>GLE Annual Credit: <strong>$${annualCredit.toFixed(2)}</strong></p>
        <p><strong>Net Annual Amount:</strong> $${netAnnualCost.toFixed(2)}</p>
        <p><strong>Payback Period:</strong> ${paybackPeriod.toFixed(2)} years</p>
    `;

    // PPA TAB
    document.getElementById("ppa-results").innerHTML = `
        <h3>PPA-Based Solar Scenarios</h3>
        <ul>
            <li><strong>Low-Cost Utility PPA</strong>: $${ppaCosts.low.toFixed(2)}/yr</li>
            <li><strong>Moderate PPA</strong>: $${ppaCosts.moderate.toFixed(2)}/yr</li>
            <li><strong>Recent Market PPA</strong>: $${ppaCosts.recent.toFixed(2)}/yr</li>
        </ul>
    `;

    // CO2 TAB
    document.getElementById("co2-results").innerHTML = `
        <h3>Carbon Comparison</h3>
        <p>Current Grid Emissions: ${gridCO2.toFixed(1)} kg CO₂/yr</p>
        <p>Solar Lifecycle Emissions: ${solarCO2.toFixed(1)} kg CO₂/yr</p>
        <p><strong>CO₂ Saved:</strong> ${co2Saved.toFixed(1)} kg/yr</p>
    `;

    // Draw Community Solar graph
    renderCommunityChart(yearlyCost, netAnnualCost);

    // Draw PPA graph
    renderPpaChart(yearlyCost, ppaCosts.low, ppaCosts.moderate, ppaCosts.recent);

    // Draw CO2 graph
    renderCo2Chart(gridCO2, solarCO2);
});
