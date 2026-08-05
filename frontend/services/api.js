class ApiService {
    static async request(endpoint, options = {}) {
        const url = `${CONFIG.API_BASE_URL}${endpoint}`;
        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                }
            });
            if (!response.ok) {
                throw new Error(`API Error: ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // Generic CRUD
    static async get(resource) { return this.request(`/${resource}`); }
    static async getById(resource, id) { return this.request(`/${resource}/${id}`); }
    static async create(resource, data) { return this.request(`/${resource}`, { method: 'POST', body: JSON.stringify(data) }); }
    static async update(resource, id, data) { return this.request(`/${resource}/${id}`, { method: 'PUT', body: JSON.stringify(data) }); }
    static async delete(resource, id) { return this.request(`/${resource}/${id}`, { method: 'DELETE' }); }

    static async getDashboard() { return this.request('/dashboard'); }
    static async getBootcamps() { return this.get('bootcamps'); }
    static async getBatches() { return this.get('batches'); }
    static async getTrainers() { return this.get('trainers'); }
    static async getTrainees() { return this.get('trainees'); }
    
    // Phase 3 Extensions
    static async getModules() { return this.get('modules'); }
    static async getEvaluations() { return this.get('evaluations'); }
    static async getAssessmentDefinitions() { return this.get('assessments/definitions'); }
    static async getAssessmentResults() { return this.get('assessments/results'); }
    static async createAssessmentDefinition(data) { return this.request('/assessments/definitions', { method: 'POST', body: JSON.stringify(data) }); }
    static async saveAssessmentResults(data) { return this.request('/assessments/results', { method: 'POST', body: JSON.stringify(data) }); }

    // Phase 4 Analytics
    static async getAnalyticsGlobal() { return this.get('analytics/global'); }
    static async getAnalyticsTrainer(id) { return this.get(`analytics/trainer/${id}`); }
    static async getAnalyticsTrainee(id) { return this.get(`analytics/trainee/${id}`); }
    static async getAnalyticsModule(id) { return this.get(`analytics/module/${id}`); }

    // Phase 6 Reporting
    static async getReportDashboard() { return this.get('reports/dashboard'); }
    static async getReportExecutive() { return this.get('reports/executive'); }
    static async getReportBootcamp(id) { return this.get(`reports/bootcamp/${id}`); }
    static async getReportBatch(id) { return this.get(`reports/batch/${id}`); }
    static async getReportTrainer(id) { return this.get(`reports/trainer/${id}`); }
    static async getReportTrainee(id) { return this.get(`reports/trainee/${id}`); }
    
    // Phase 5 Talent Intelligence
    static async getIntelligenceTrainee(id) { return this.get(`intelligence/trainee/${id}`); }
    static async getIntelligenceDashboard() { return this.get('intelligence/dashboard'); }
}

window.ApiService = ApiService;
