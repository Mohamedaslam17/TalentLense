class IntelligencePage {
    static async render() {
        setTimeout(() => this.init(), 0);
        return `<div id="intelligence-container"><div class="loading-container"><div class="spinner"></div><p>Generating Talent Intelligence...</p></div></div>`;
    }

    static async init() {
        try {
            const data = await ApiService.getIntelligenceDashboard();
            document.getElementById('intelligence-container').innerHTML = this.buildUI(data);
            this.initCharts(data);
        } catch (error) {
            document.getElementById('intelligence-container').innerHTML = `<div class="error-state">Failed to load Talent Intelligence. Ensure the backend is running.</div>`;
        }
    }

    static buildUI(data) {
        const dist = data.readinessDistribution;
        const total = data.organizationalSummary.totalAssessed;
        const readyPct = data.organizationalSummary.readyPercentage.toFixed(1);
        
        return `
            <div class="breadcrumb">
                <span>Executive Decision Support</span> > <span>Talent Intelligence</span>
            </div>
            
            <div class="grid grid-cols-4" style="margin-bottom: var(--spacing-lg);">
                <div class="card kpi-card">
                    <span class="kpi-title">Project Ready</span>
                    <span class="kpi-value" style="color: var(--color-brand-primary);">${dist['Project Ready'] || 0}</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Ready w/ Mentoring</span>
                    <span class="kpi-value" style="color: var(--color-success);">${dist['Project Ready with Mentoring'] || 0}</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Needs Training</span>
                    <span class="kpi-value" style="color: var(--color-warning);">${dist['Additional Training Required'] || 0}</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Reassessment</span>
                    <span class="kpi-value" style="color: var(--color-error);">${dist['Reassessment Recommended'] || 0}</span>
                </div>
            </div>

            <div class="grid grid-cols-2" style="margin-bottom: var(--spacing-lg);">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Readiness Distribution</h3></div>
                    <div style="position: relative; height: 250px; width: 100%;">
                        <canvas id="readinessChart"></canvas>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Recommended Domains</h3></div>
                    <div style="position: relative; height: 250px; width: 100%;">
                        <canvas id="domainChart"></canvas>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-2" style="margin-bottom: var(--spacing-lg);">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Priority Trainees Requiring Attention</h3></div>
                    <div class="table-responsive">
                        <table class="table">
                            <thead><tr><th>Name</th><th>Status</th><th>Score</th></tr></thead>
                            <tbody>
                                ${data.priorityTrainees.length === 0 ? '<tr><td colspan="3" style="text-align: center;">No at-risk trainees.</td></tr>' : ''}
                                ${data.priorityTrainees.map(t => `
                                    <tr>
                                        <td><a href="/trainee-profile?id=${t.id}" data-link style="color: var(--color-brand-primary); text-decoration: none;">${t.name}</a></td>
                                        <td><span class="badge badge-warning">${t.status}</span></td>
                                        <td style="font-weight: 600;">${t.performance.toFixed(1)}%</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Top Performing Trainees</h3></div>
                    <div class="table-responsive">
                        <table class="table">
                            <thead><tr><th>Name</th><th>Domain</th><th>Score</th></tr></thead>
                            <tbody>
                                ${data.topPerformers.length === 0 ? '<tr><td colspan="3" style="text-align: center;">No data available.</td></tr>' : ''}
                                ${data.topPerformers.map(t => `
                                    <tr>
                                        <td><a href="/trainee-profile?id=${t.id}" data-link style="color: var(--color-brand-primary); text-decoration: none;">${t.name}</a></td>
                                        <td>${t.domain}</td>
                                        <td style="font-weight: 600; color: var(--color-success);">${t.performance.toFixed(1)}%</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div class="card" style="margin-bottom: var(--spacing-lg);">
                <div class="card-header"><h3 class="card-title">Organization-wide Learning Recommendations</h3></div>
                <div class="table-responsive">
                    <table class="table">
                        <thead><tr><th>Priority</th><th>Recommendation</th></tr></thead>
                        <tbody>
                            ${data.priorityRecommendations.length === 0 ? '<tr><td colspan="2" style="text-align: center;">No recommendations available.</td></tr>' : ''}
                            ${data.priorityRecommendations.map(r => `
                                <tr>
                                    <td style="width: 100px;"><span class="badge ${r.priority === 'High' ? 'badge-error' : (r.priority === 'Medium' ? 'badge-warning' : 'badge-success')}">${r.priority}</span></td>
                                    <td>${r.text}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div class="card">
                <div class="card-header"><h3 class="card-title">Overall Organizational Talent Summary</h3></div>
                <div style="padding: var(--spacing-md); line-height: 1.6; color: var(--color-text-secondary);">
                    The TalentLense intelligence engine has evaluated <strong>${total}</strong> total trainees. 
                    Currently, <strong>${readyPct}%</strong> of the organization's trainees are classified as project ready or ready with mentoring. 
                    The remaining trainees have been flagged for targeted learning recommendations and reassessment based on their module evidence.
                </div>
            </div>
        `;
    }

    static initCharts(data) {
        const rCtx = document.getElementById('readinessChart');
        if (rCtx) {
            new Chart(rCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Project Ready', 'Ready w/ Mentoring', 'Needs Training', 'Reassessment'],
                    datasets: [{
                        data: [
                            data.readinessDistribution['Project Ready'] || 0,
                            data.readinessDistribution['Project Ready with Mentoring'] || 0,
                            data.readinessDistribution['Additional Training Required'] || 0,
                            data.readinessDistribution['Reassessment Recommended'] || 0
                        ],
                        backgroundColor: ['#0078D4', '#107C10', '#D83B01', '#A4262C']
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
            });
        }

        const dCtx = document.getElementById('domainChart');
        if (dCtx && data.domainDistribution.length > 0) {
            new Chart(dCtx, {
                type: 'bar',
                data: {
                    labels: data.domainDistribution.map(d => d.domain),
                    datasets: [{
                        label: 'Trainees',
                        data: data.domainDistribution.map(d => d.count),
                        backgroundColor: '#0078D4'
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
            });
        }
    }
}
window.IntelligencePage = IntelligencePage;
