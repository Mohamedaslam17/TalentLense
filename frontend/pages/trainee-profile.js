class TraineeProfilePage {
    static async render(id) {
        setTimeout(() => this.loadData(id), 0);
        return `
            <div class="breadcrumb">
                <a href="/trainees" data-link>Trainees</a>
                <i class="ms-Icon ms-Icon--ChevronRight" style="font-size: 10px;"></i>
                <span id="breadcrumb-name">Loading...</span>
            </div>
            <div id="profile-content">
                <div class="card" style="padding: var(--spacing-xl); text-align: center;">
                    <div class="spinner" style="margin: 0 auto;"></div>
                    <p style="margin-top: var(--spacing-md); color: var(--color-text-secondary);">Loading Trainee Profile...</p>
                </div>
            </div>
        `;
    }

    static switchTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
        document.getElementById(`tab-btn-${tab}`).classList.add('active');
        document.getElementById(`tab-content-${tab}`).style.display = 'block';
    }

    static async loadData(id) {
        try {
            const [trainee, bootcamps, batches, analytics, intelligence] = await Promise.all([
                ApiService.getById('trainees', id),
                ApiService.getBootcamps(),
                ApiService.getBatches(),
                ApiService.getAnalyticsTrainee(id),
                ApiService.getIntelligenceTrainee(id)
            ]);

            const bootcamp = bootcamps.find(x => x.id == trainee.assignedBootcamp);
            const batch = batches.find(x => x.id == trainee.assignedBatch);

            document.getElementById('breadcrumb-name').textContent = trainee.name;
            
            let profileHtml = `
                <div class="card" style="margin-bottom: var(--spacing-lg);">
                    <div class="card-header" style="border-bottom: none; display: flex; align-items: center; gap: var(--spacing-lg);">
                        <div style="width: 80px; height: 80px; background-color: var(--color-brand-primary); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 600;">
                            ${trainee.name.charAt(0)}
                        </div>
                        <div>
                            <h2 style="margin: 0; font-size: var(--font-size-xxlarge);">${trainee.name}</h2>
                            <div style="color: var(--color-text-secondary); margin-top: var(--spacing-xs); font-size: var(--font-size-large);">${trainee.employeeId} | ${trainee.email}</div>
                            <div style="margin-top: var(--spacing-sm);">
                                <span class="badge ${trainee.status === 'Active' ? 'badge-success' : 'badge-warning'}">${trainee.status}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div style="border-top: 1px solid var(--color-border); margin-top: var(--spacing-md); padding-top: var(--spacing-lg);">
                        <div class="grid grid-cols-4">
                            <div style="padding: 0 var(--spacing-md);">
                                <div style="color: var(--color-text-secondary); font-size: var(--font-size-small); text-transform: uppercase;">Experience Level</div>
                                <div style="font-weight: 500; font-size: var(--font-size-large); margin-top: var(--spacing-xs);">${trainee.experience}</div>
                            </div>
                            <div style="padding: 0 var(--spacing-md);">
                                <div style="color: var(--color-text-secondary); font-size: var(--font-size-small); text-transform: uppercase;">Assigned Bootcamp</div>
                                <div style="font-weight: 500; font-size: var(--font-size-large); margin-top: var(--spacing-xs); color: var(--color-brand-primary);">${bootcamp ? bootcamp.name : 'None'}</div>
                            </div>
                            <div style="padding: 0 var(--spacing-md);">
                                <div style="color: var(--color-text-secondary); font-size: var(--font-size-small); text-transform: uppercase;">Assigned Batch</div>
                                <div style="font-weight: 500; font-size: var(--font-size-large); margin-top: var(--spacing-xs);">${batch ? batch.batchName : 'None'}</div>
                            </div>
                            <div style="padding: 0 var(--spacing-md);">
                                <div style="color: var(--color-text-secondary); font-size: var(--font-size-small); text-transform: uppercase;">Technologies</div>
                                <div style="font-weight: 500; font-size: var(--font-size-large); margin-top: var(--spacing-xs);">${trainee.technologies.join(', ')}</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div style="display: flex; gap: var(--spacing-md); border-bottom: 2px solid var(--color-border); margin-bottom: var(--spacing-lg);">
                    <button id="tab-btn-perf" class="tab-btn active" style="background: none; border: none; padding: var(--spacing-sm) var(--spacing-md); font-size: var(--font-size-large); font-weight: 600; cursor: pointer; color: var(--color-brand-primary); border-bottom: 2px solid var(--color-brand-primary); margin-bottom: -2px;" onclick="TraineeProfilePage.switchTab('perf')">Performance Analytics</button>
                    <button id="tab-btn-intel" class="tab-btn" style="background: none; border: none; padding: var(--spacing-sm) var(--spacing-md); font-size: var(--font-size-large); font-weight: 600; cursor: pointer; color: var(--color-text-secondary);" onclick="TraineeProfilePage.switchTab('intel')">Talent Intelligence</button>
                </div>
                
                <!-- Performance Tab -->
                <div id="tab-content-perf" class="tab-content">
                    <div class="grid grid-cols-4" style="margin-bottom: var(--spacing-lg);">
                        <div class="card kpi-card">
                            <span class="kpi-title">Overall Score</span>
                            <span class="kpi-value" style="color: var(--color-brand-primary);">${analytics.overall.percentage.toFixed(1)}%</span>
                        </div>
                        <div class="card kpi-card">
                            <span class="kpi-title">Overall Grade</span>
                            <span class="kpi-value" style="color: var(--color-success);">${analytics.overall.grade}</span>
                        </div>
                        <div class="card kpi-card">
                            <span class="kpi-title">Highest Performing</span>
                            <span class="kpi-value" style="font-size: var(--font-size-large);">${analytics.highestModule ? analytics.highestModule.moduleName : 'N/A'}</span>
                        </div>
                        <div class="card kpi-card">
                            <span class="kpi-title">Lowest Performing</span>
                            <span class="kpi-value" style="font-size: var(--font-size-large); color: var(--color-warning);">${analytics.lowestModule ? analytics.lowestModule.moduleName : 'N/A'}</span>
                        </div>
                    </div>

                    <div class="grid grid-cols-2" style="margin-bottom: var(--spacing-lg);">
                        <div class="card">
                            <div class="card-header"><h3 class="card-title">Module Performance Breakdown</h3></div>
                            <div style="position: relative; height: 250px; width: 100%;">
                                <canvas id="profileBarChart"></canvas>
                            </div>
                        </div>
                        <div class="card">
                            <div class="card-header"><h3 class="card-title">Learning Progress Timeline</h3></div>
                            <div style="position: relative; height: 250px; width: 100%;">
                                <canvas id="profileLineChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Intelligence Tab -->
                <div id="tab-content-intel" class="tab-content" style="display: none;">
                    ${this.renderIntelligenceTab(intelligence)}
                </div>
            `;

            document.getElementById('profile-content').innerHTML = profileHtml;
            this.initCharts(analytics);

        } catch (error) {
            console.error(error);
            document.getElementById('profile-content').innerHTML = `
                <div class="card" style="padding: var(--spacing-xl); text-align: center; color: var(--color-error);">
                    Failed to load trainee profile. Ensure the backend is running.
                </div>
            `;
        }
    }

    static renderIntelligenceTab(intel) {
        if (!intel) return '<div class="card"><p style="text-align:center;">Insufficient data to generate Talent Intelligence.</p></div>';
        
        const getPriorityColor = (p) => p === 'High' ? 'var(--color-error)' : (p === 'Medium' ? 'var(--color-warning)' : 'var(--color-success)');

        return `
            <div class="grid grid-cols-2" style="margin-bottom: var(--spacing-lg);">
                <div class="card" style="border-left: 4px solid var(--color-brand-primary);">
                    <div class="card-header"><h3 class="card-title">Project Readiness</h3></div>
                    <div style="font-size: var(--font-size-xxlarge); font-weight: 600; color: var(--color-brand-primary); margin-bottom: var(--spacing-md);">
                        ${intel.projectReadiness.status}
                    </div>
                    <div>
                        <strong style="color: var(--color-text-secondary); text-transform: uppercase; font-size: var(--font-size-small);">Supporting Evidence</strong>
                        <ul style="margin-top: 8px; padding-left: 20px;">
                            ${intel.projectReadiness.evidence.map(e => `<li>${e}</li>`).join('')}
                        </ul>
                    </div>
                </div>
                
                <div class="card" style="border-left: 4px solid var(--color-success);">
                    <div class="card-header"><h3 class="card-title">Recommended Domain</h3></div>
                    <div style="font-size: var(--font-size-xxlarge); font-weight: 600; color: var(--color-success); margin-bottom: var(--spacing-md);">
                        ${intel.recommendedDomain.domain}
                    </div>
                    <div style="margin-bottom: var(--spacing-sm);">
                        <span class="badge badge-success">Confidence: ${intel.recommendedDomain.confidence.toFixed(1)}%</span>
                    </div>
                    <div>
                        <strong style="color: var(--color-text-secondary); text-transform: uppercase; font-size: var(--font-size-small);">Supporting Evidence</strong>
                        <ul style="margin-top: 8px; padding-left: 20px;">
                            ${intel.recommendedDomain.evidence.map(e => `<li>${e}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>

            <div class="card" style="margin-bottom: var(--spacing-lg);">
                <div class="card-header"><h3 class="card-title">Learning Recommendations</h3></div>
                <div class="table-responsive">
                    <table class="table">
                        <thead><tr><th>Priority</th><th>Recommendation</th></tr></thead>
                        <tbody>
                            ${intel.learningRecommendations.length > 0 
                                ? intel.learningRecommendations.map(r => `
                                    <tr>
                                        <td style="width: 100px;"><span class="badge" style="background-color: ${getPriorityColor(r.priority)}; color: white;">${r.priority}</span></td>
                                        <td>${r.text}</td>
                                    </tr>`).join('') 
                                : '<tr><td colspan="2" style="text-align:center;">No immediate learning recommendations. Trainee is performing well.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="grid grid-cols-2">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Identified Strengths</h3></div>
                    <ul style="padding-left: 20px;">
                        ${intel.strengthAreas.length > 0 ? intel.strengthAreas.map(s => `<li>${s}</li>`).join('') : '<li>No specific strengths recorded.</li>'}
                    </ul>
                </div>
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Areas for Improvement</h3></div>
                    <ul style="padding-left: 20px;">
                        ${intel.improvementAreas.length > 0 ? intel.improvementAreas.map(s => `<li>${s}</li>`).join('') : '<li>No specific improvement areas recorded.</li>'}
                    </ul>
                </div>
            </div>
        `;
    }

    static initCharts(analytics) {
        const barCtx = document.getElementById('profileBarChart');
        if (barCtx && analytics.modules.length > 0) {
            new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: analytics.modules.map(m => m.moduleName),
                    datasets: [{
                        label: 'Average Score (%)',
                        data: analytics.modules.map(m => m.averageScore),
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

        const lineCtx = document.getElementById('profileLineChart');
        if (lineCtx && analytics.timeline?.length > 0) {
            const timeline = [...analytics.timeline].reverse();
            new Chart(lineCtx, {
                type: 'line',
                data: {
                    labels: timeline.map(t => t.moduleName),
                    datasets: [{
                        label: 'Assessment Score (%)',
                        data: timeline.map(t => t.score),
                        borderColor: '#107C10',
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
}

// Global hook for tab switching since it's inline HTML
window.TraineeProfilePage = TraineeProfilePage;
document.addEventListener('click', (e) => {
    if (e.target.matches('.tab-btn')) {
        document.querySelectorAll('.tab-btn').forEach(b => {
            b.classList.remove('active');
            b.style.color = 'var(--color-text-secondary)';
            b.style.borderBottom = 'none';
        });
        document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
        
        e.target.classList.add('active');
        e.target.style.color = 'var(--color-brand-primary)';
        e.target.style.borderBottom = '2px solid var(--color-brand-primary)';
        
        const tabId = e.target.id.split('-')[2];
        document.getElementById(`tab-content-${tabId}`).style.display = 'block';
    }
});
