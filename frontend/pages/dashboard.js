class DashboardPage {
    static async render() {
        const role = localStorage.getItem('userRole');
        const userId = parseInt(localStorage.getItem('userId'), 10);
        
        setTimeout(() => this.init(role, userId), 0);
        
        // Return a generic loading container that will be replaced
        return `<div id="dashboard-container"><div class="spinner" style="margin: 50px auto;"></div><div style="text-align: center; color: var(--color-text-secondary);">Loading Dashboard...</div></div>`;
    }

    static async init(role, userId) {
        try {
            const container = document.getElementById('dashboard-container');
            if (role === 'Trainee') {
                const data = await ApiService.getAnalyticsTrainee(userId);
                container.innerHTML = this.renderTraineeDashboard(data);
                this.initTraineeCharts(data);
            } else if (role === 'Trainer') {
                const data = await ApiService.getAnalyticsTrainer(userId);
                container.innerHTML = this.renderTrainerDashboard(data);
            } else {
                const [analytics, intel] = await Promise.all([
                    ApiService.getAnalyticsGlobal(),
                    ApiService.getIntelligenceDashboard()
                ]);
                container.innerHTML = this.renderAdminDashboard(analytics, intel);
                this.initAdminCharts(analytics);
            }
        } catch (e) {
            document.getElementById('dashboard-container').innerHTML = `<div class="card"><div style="color: var(--color-error)">Failed to load analytics data. Is the backend running?</div></div>`;
        }
    }

    static renderAdminDashboard(data, intel) {
        const { bootcampSummary, assessmentCompletion, performance } = data;
        const topMod = performance.topPerformingModule;
        const lowMod = performance.mostChallengingModule;

        return `
            <div class="grid grid-cols-4" style="margin-bottom: var(--spacing-lg);">
                <div class="card kpi-card">
                    <span class="kpi-title">Active Bootcamps</span>
                    <span class="kpi-value" style="color: var(--color-brand-primary);">${bootcampSummary.activeBootcamps}</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Total Batches</span>
                    <span class="kpi-value">${bootcampSummary.totalBatches}</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Avg Performance</span>
                    <span class="kpi-value" style="color: var(--color-success);">${performance.averageScore.toFixed(1)}%</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Assessment Completion</span>
                    <span class="kpi-value" style="color: var(--color-brand-primary);">${assessmentCompletion.percentage.toFixed(1)}%</span>
                </div>
            </div>

            <div class="grid grid-cols-2" style="margin-bottom: var(--spacing-lg);">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Module Performance Overview</h3></div>
                    <div style="position: relative; height: 250px; width: 100%;">
                        <canvas id="modulePerfChart"></canvas>
                    </div>
                </div>
                <div class="card" style="display: flex; flex-direction: column; justify-content: space-between;">
                    <div class="card-header"><h3 class="card-title">Performance Insights</h3></div>
                    <div style="padding: var(--spacing-md); flex: 1; display: flex; flex-direction: column; justify-content: center; gap: var(--spacing-lg);">
                        <div>
                            <div style="font-size: var(--font-size-small); color: var(--color-text-secondary); text-transform: uppercase;">Top Performing Module</div>
                            <div style="font-size: var(--font-size-xxlarge); font-weight: 600; color: var(--color-success);">${topMod ? topMod.moduleName : 'N/A'}</div>
                            <div style="font-size: var(--font-size-small); color: var(--color-text-secondary);">${topMod ? topMod.averageScore.toFixed(1) + '%' : ''}</div>
                        </div>
                        <div>
                            <div style="font-size: var(--font-size-small); color: var(--color-text-secondary); text-transform: uppercase;">Most Challenging Module</div>
                            <div style="font-size: var(--font-size-xxlarge); font-weight: 600; color: var(--color-warning);">${lowMod ? lowMod.moduleName : 'N/A'}</div>
                            <div style="font-size: var(--font-size-small); color: var(--color-text-secondary);">Focus required on this module</div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card" style="margin-bottom: var(--spacing-lg);">
                <div class="card-header"><h3 class="card-title">Talent Intelligence: Project Readiness Distribution</h3></div>
                <div class="grid grid-cols-4" style="gap: var(--spacing-md); padding-top: var(--spacing-sm);">
                    <div style="text-align: center; border-right: 1px solid var(--color-border);">
                        <div style="font-size: 32px; font-weight: 600; color: var(--color-brand-primary);">${intel.readinessDistribution['Project Ready'] || 0}</div>
                        <div style="font-size: var(--font-size-small); color: var(--color-text-secondary);">Project Ready</div>
                    </div>
                    <div style="text-align: center; border-right: 1px solid var(--color-border);">
                        <div style="font-size: 32px; font-weight: 600; color: var(--color-success);">${intel.readinessDistribution['Project Ready with Mentoring'] || 0}</div>
                        <div style="font-size: var(--font-size-small); color: var(--color-text-secondary);">Mentoring</div>
                    </div>
                    <div style="text-align: center; border-right: 1px solid var(--color-border);">
                        <div style="font-size: 32px; font-weight: 600; color: var(--color-warning);">${intel.readinessDistribution['Additional Training Required'] || 0}</div>
                        <div style="font-size: var(--font-size-small); color: var(--color-text-secondary);">Needs Training</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 32px; font-weight: 600; color: var(--color-error);">${intel.readinessDistribution['Reassessment Recommended'] || 0}</div>
                        <div style="font-size: var(--font-size-small); color: var(--color-text-secondary);">Reassessment</div>
                    </div>
                </div>
            </div>
        `;
    }

    static initAdminCharts(data) {
        const ctx = document.getElementById('modulePerfChart');
        if (!ctx) return;
        const modules = data.performance.moduleAverages;
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: modules.map(m => m.moduleName),
                datasets: [{
                    label: 'Avg Score (%)',
                    data: modules.map(m => m.averageScore),
                    backgroundColor: '#0078D4'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, max: 100 } }
            }
        });
    }

    static renderTrainerDashboard(data) {
        const overview = data.overview;
        const timeline = data.timeline;

        return `
            <div class="grid grid-cols-4" style="margin-bottom: var(--spacing-lg);">
                <div class="card kpi-card">
                    <span class="kpi-title">Assessments Conducted</span>
                    <span class="kpi-value" style="color: var(--color-brand-primary);">${overview.assessmentsConducted}</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Completed</span>
                    <span class="kpi-value" style="color: var(--color-success);">${overview.completed}</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Pending</span>
                    <span class="kpi-value" style="color: var(--color-warning);">${overview.pending}</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Avg Trainee Score</span>
                    <span class="kpi-value" style="color: var(--color-brand-primary);">${overview.averageTraineePerformance.toFixed(1)}%</span>
                </div>
            </div>

            <div class="card">
                <div class="card-header"><h3 class="card-title">Assessment Completion Timeline</h3></div>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Module</th>
                                <th>Component</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${timeline.length === 0 ? '<tr><td colspan="4" style="text-align: center;">No assessments configured yet.</td></tr>' : ''}
                            ${timeline.map(t => `
                                <tr>
                                    <td>${t.date}</td>
                                    <td>${t.moduleName}</td>
                                    <td>${t.componentName}</td>
                                    <td><span class="badge ${t.status === 'Completed' ? 'badge-success' : 'badge-warning'}">${t.status}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    static renderTraineeDashboard(data) {
        const ov = data.overall;
        return `
            <div style="display: flex; justify-content: flex-end; margin-bottom: var(--spacing-md);">
                <button class="btn btn-primary" onclick="window.AppRouter.navigate('/trainee-profile?id=${localStorage.getItem('userId')}')">View Detailed Performance Profile</button>
            </div>
            
            <div class="grid grid-cols-3" style="margin-bottom: var(--spacing-lg);">
                <div class="card kpi-card">
                    <span class="kpi-title">Overall Performance</span>
                    <span class="kpi-value" style="color: var(--color-brand-primary);">${ov.percentage.toFixed(1)}%</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Assessments Completed</span>
                    <span class="kpi-value">${ov.totalAssessments}</span>
                </div>
                <div class="card kpi-card">
                    <span class="kpi-title">Current Grade</span>
                    <span class="kpi-value" style="color: var(--color-success);">${ov.grade}</span>
                </div>
            </div>

            <div class="grid grid-cols-2" style="margin-bottom: var(--spacing-lg);">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Learning Progress</h3></div>
                    <div style="position: relative; height: 200px; width: 100%;">
                        <canvas id="traineeLineChart"></canvas>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Recent Assessments</h3></div>
                    <div class="table-responsive" style="height: 200px; overflow-y: auto;">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Module</th>
                                    <th>Score</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${data.recent.map(r => `
                                    <tr>
                                        <td>${r.date}</td>
                                        <td>${r.moduleName}</td>
                                        <td style="font-weight: 600; color: var(--color-brand-primary);">${r.score}%</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    }

    static initTraineeCharts(data) {
        const ctx = document.getElementById('traineeLineChart');
        if (!ctx || !data.timeline?.length) return;
        
        // Reverse timeline to show chronologically (assuming backend returned descending)
        const timeline = [...data.timeline].reverse();

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: timeline.map(t => t.moduleName),
                datasets: [{
                    label: 'Score (%)',
                    data: timeline.map(t => t.score),
                    borderColor: '#0078D4',
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, max: 100 } }
            }
        });
    }
}

window.DashboardPage = DashboardPage;
