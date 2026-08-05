class SettingsPage {
    static async render() {
        return `
            <div class="breadcrumb">
                <span>Application</span> > <span>Settings</span>
            </div>
            
            <div class="grid grid-cols-2" style="margin-bottom: var(--spacing-lg);">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Application Overview</h3></div>
                    <div class="table-responsive">
                        <table class="table">
                            <tbody>
                                <tr><td style="font-weight: 500; width: 40%;">Name</td><td>TalentLense Enterprise</td></tr>
                                <tr><td style="font-weight: 500;">Version</td><td>1.7.0 (Phase 7 - POC)</td></tr>
                                <tr><td style="font-weight: 500;">Environment</td><td><span class="badge badge-success">Production Ready</span></td></tr>
                                <tr><td style="font-weight: 500;">Theme</td><td>Microsoft Fluent Dark</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Technology Stack</h3></div>
                    <div class="table-responsive">
                        <table class="table">
                            <tbody>
                                <tr><td style="font-weight: 500; width: 40%;">Frontend</td><td>Vanilla JavaScript SPA, HTML5, CSS3</td></tr>
                                <tr><td style="font-weight: 500;">Backend</td><td>Python 3, FastAPI, Uvicorn</td></tr>
                                <tr><td style="font-weight: 500;">Data Layer</td><td>JSON Document Store (POC)</td></tr>
                                <tr><td style="font-weight: 500;">UI Framework</td><td>Custom Fluent UI System</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
            <div class="card" style="margin-bottom: var(--spacing-lg);">
                <div class="card-header"><h3 class="card-title">Deployment & Architecture</h3></div>
                <div class="table-responsive">
                    <table class="table">
                        <tbody>
                            <tr><td style="font-weight: 500; width: 20%;">Frontend Deployment</td><td>Vercel (Serverless Edge)</td></tr>
                            <tr><td style="font-weight: 500;">Backend Deployment</td><td>Render (Web Service)</td></tr>
                            <tr><td style="font-weight: 500;">API Endpoint</td><td><code>${ApiService.baseUrl}</code></td></tr>
                            <tr><td style="font-weight: 500;">Authentication</td><td>Disabled for Demo</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="grid grid-cols-2">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">About TalentLense</h3></div>
                    <div style="color: var(--color-text-secondary); line-height: 1.6;">
                        <p>TalentLense is an enterprise trainee performance management and decision support platform for technical bootcamp programs.</p>
                        <p>It transforms raw assessment metrics into actionable Talent Intelligence, empowering L&D teams to make evidence-based decisions regarding project readiness and upskilling.</p>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header"><h3 class="card-title">Future Roadmap</h3></div>
                    <ul style="color: var(--color-text-secondary); line-height: 1.8; margin: 0; padding-left: 20px;">
                        <li><strong>Phase 8:</strong> Enterprise Database Migration (PostgreSQL)</li>
                        <li><strong>Phase 9:</strong> OAuth2 and Azure AD Integration</li>
                        <li><strong>Phase 10:</strong> LLM Integration for natural language insights</li>
                        <li><strong>Phase 11:</strong> Custom Assessment Builder</li>
                    </ul>
                </div>
            </div>
        `;
    }
}
window.SettingsPage = SettingsPage;
