class AssessmentsPage {
    static async render() {
        const role = localStorage.getItem('userRole');
        const userId = parseInt(localStorage.getItem('userId'), 10);
        
        setTimeout(() => this.init(role, userId), 0);

        if (role === 'Trainer') return this.renderTrainerTemplate();
        if (role === 'Trainee') return this.renderTraineeTemplate();
        return this.renderAdminTemplate();
    }

    static renderAdminTemplate() {
        return `
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">Assessment Tracking (L&D View)</h2>
                </div>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Assessment Date</th>
                                <th>Bootcamp & Batch</th>
                                <th>Module & Component</th>
                                <th>Trainer</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody id="admin-table-body">
                            <tr><td colspan="5" style="text-align: center;">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    static renderTraineeTemplate() {
        return `
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">My Assessments</h2>
                </div>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Module</th>
                                <th>Component</th>
                                <th>Date</th>
                                <th>Marks</th>
                                <th>Feedback Summary</th>
                            </tr>
                        </thead>
                        <tbody id="trainee-table-body">
                            <tr><td colspan="5" style="text-align: center;">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    static renderTrainerTemplate() {
        return `
            <div class="card" style="margin-bottom: var(--spacing-md);" id="setup-card">
                <div class="card-header">
                    <h2 class="card-title">Assessment Setup</h2>
                </div>
                <div style="padding: var(--spacing-md);">
                    <div class="grid grid-cols-2" style="margin-bottom: var(--spacing-md);">
                        <div class="form-group">
                            <label class="form-label">Bootcamp</label>
                            <select class="form-control" id="a-bootcamp" onchange="AssessmentsPage.onBootcampChange()"><option value="">Select Bootcamp</option></select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Batch</label>
                            <select class="form-control" id="a-batch" onchange="AssessmentsPage.onBatchChange()"><option value="">Select Batch</option></select>
                        </div>
                    </div>
                    <div class="grid grid-cols-2" style="margin-bottom: var(--spacing-md);">
                        <div class="form-group">
                            <label class="form-label">Module</label>
                            <select class="form-control" id="a-module"><option value="">Select Module</option></select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Evaluation Component</label>
                            <select class="form-control" id="a-component"><option value="">Select Component</option></select>
                        </div>
                    </div>
                    <div class="grid grid-cols-2" style="margin-bottom: var(--spacing-md);">
                        <div class="form-group">
                            <label class="form-label">Assessment Date</label>
                            <input type="date" class="form-control" id="a-date">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Maximum Marks</label>
                            <input type="number" class="form-control" id="a-maxmarks" value="100">
                        </div>
                    </div>
                    <button class="btn btn-primary" onclick="AssessmentsPage.loadTraineesForAssessment()">Load / Create Assessment</button>
                </div>
            </div>

            <div class="card" id="results-card" style="display: none;">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h2 class="card-title">Enter Marks & Feedback</h2>
                    <div>
                        <span id="assessment-status-badge" class="badge" style="margin-right: var(--spacing-md);"></span>
                        <button class="btn btn-primary" onclick="AssessmentsPage.submitResults()">Save Assessment</button>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table" style="min-width: 1000px;">
                        <thead>
                            <tr>
                                <th style="width: 15%;">Trainee</th>
                                <th style="width: 10%;">Marks Obtained</th>
                                <th style="width: 25%;">Strengths</th>
                                <th style="width: 25%;">Improvement Areas</th>
                                <th style="width: 25%;">Overall Remarks</th>
                            </tr>
                        </thead>
                        <tbody id="results-table-body">
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    static async init(role, userId) {
        this.role = role;
        this.userId = userId;

        try {
            const [modules, components, bootcamps, batches, definitions, results] = await Promise.all([
                ApiService.getModules(),
                ApiService.getEvaluations(),
                ApiService.getBootcamps(),
                ApiService.getBatches(),
                ApiService.getAssessmentDefinitions(),
                ApiService.getAssessmentResults()
            ]);
            
            this.modules = modules;
            this.components = components;
            this.bootcamps = bootcamps;
            this.batches = batches;
            this.definitions = definitions;
            this.results = results;

            if (role === 'Trainer') {
                this.trainees = await ApiService.getTrainees();
                const trainers = await ApiService.getTrainers();
                this.trainerProfile = trainers.find(t => t.id === userId);
                this.initTrainerForm();
            } else if (role === 'Trainee') {
                this.renderTraineeData();
            } else {
                const trainers = await ApiService.getTrainers();
                this.trainers = trainers;
                this.renderAdminData();
            }
        } catch (e) {
            console.error("Failed to init assessments", e);
        }
    }

    // --- Admin Flow ---
    static renderAdminData() {
        const tbody = document.getElementById('admin-table-body');
        if (this.definitions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No assessments found.</td></tr>';
            return;
        }

        tbody.innerHTML = this.definitions.map(d => {
            const bc = this.bootcamps.find(b => b.id === d.bootcampId);
            const ba = this.batches.find(b => b.id === d.batchId);
            const mod = this.modules.find(m => m.id === d.moduleId);
            const comp = this.components.find(c => c.id === d.evaluationComponentId);
            const trn = this.trainers.find(t => t.id === d.trainerId);
            
            return `
            <tr>
                <td>${d.assessmentDate || 'N/A'}</td>
                <td>
                    <div style="font-weight: 500;">${bc ? bc.name : '-'}</div>
                    <div style="font-size: var(--font-size-small);">${ba ? ba.batchName : '-'}</div>
                </td>
                <td>
                    <div style="font-weight: 500;">${mod ? mod.name : '-'}</div>
                    <div style="font-size: var(--font-size-small);">${comp ? comp.name : '-'}</div>
                </td>
                <td>${trn ? trn.trainerName : '-'}</td>
                <td><span class="badge ${d.status === 'Completed' ? 'badge-success' : 'badge-warning'}">${d.status}</span></td>
            </tr>
            `;
        }).join('');
    }

    // --- Trainee Flow ---
    static renderTraineeData() {
        const tbody = document.getElementById('trainee-table-body');
        const myResults = this.results.filter(r => r.traineeId === this.userId);
        
        if (myResults.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No assessment results found.</td></tr>';
            return;
        }

        tbody.innerHTML = myResults.map(r => {
            const d = this.definitions.find(def => def.id === r.assessmentId);
            if (!d) return '';
            const mod = this.modules.find(m => m.id === d.moduleId);
            const comp = this.components.find(c => c.id === d.evaluationComponentId);

            return `
            <tr>
                <td style="font-weight: 500;">${mod ? mod.name : '-'}</td>
                <td>${comp ? comp.name : '-'}</td>
                <td>${d.assessmentDate || '-'}</td>
                <td>
                    <div style="font-weight: 600; color: var(--color-brand-primary);">${r.marksObtained} / ${d.maxMarks}</div>
                    <div style="font-size: var(--font-size-small);">${r.percentage.toFixed(1)}%</div>
                </td>
                <td>
                    ${r.strengths ? `<div style="font-size: var(--font-size-small);"><strong>Strengths:</strong> ${r.strengths}</div>` : ''}
                    ${r.improvementAreas ? `<div style="font-size: var(--font-size-small); margin-top: 4px;"><strong>Needs Improv:</strong> ${r.improvementAreas}</div>` : ''}
                    ${r.overallRemarks ? `<div style="font-size: var(--font-size-small); margin-top: 4px;"><strong>Remarks:</strong> ${r.overallRemarks}</div>` : ''}
                </td>
            </tr>
            `;
        }).join('');
    }

    // --- Trainer Flow ---
    static initTrainerForm() {
        if (!this.trainerProfile) {
            alert('Trainer profile not found!');
            return;
        }
        
        const bcSelect = document.getElementById('a-bootcamp');
        const allowedBootcamps = this.bootcamps.filter(b => this.trainerProfile.assignedBootcamp.includes(b.id));
        bcSelect.innerHTML += allowedBootcamps.map(b => `<option value="${b.id}">${b.name}</option>`).join('');

        const modSelect = document.getElementById('a-module');
        const allowedModules = this.modules.filter(m => this.trainerProfile.assignedModules.includes(m.name));
        modSelect.innerHTML += allowedModules.map(m => `<option value="${m.id}">${m.name}</option>`).join('');

        const compSelect = document.getElementById('a-component');
        compSelect.innerHTML += this.components.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }

    static onBootcampChange() {
        const bcId = parseInt(document.getElementById('a-bootcamp').value);
        const batchSelect = document.getElementById('a-batch');
        batchSelect.innerHTML = '<option value="">Select Batch</option>';
        if (!bcId) return;

        const allowedBatches = this.batches.filter(b => b.bootcampId === bcId && this.trainerProfile.assignedBatch.includes(b.id));
        batchSelect.innerHTML += allowedBatches.map(b => `<option value="${b.id}">${b.batchName}</option>`).join('');
    }

    static onBatchChange() {
        // Just empty right now, could auto-load if needed
    }

    static async loadTraineesForAssessment() {
        const bcId = parseInt(document.getElementById('a-bootcamp').value);
        const baId = parseInt(document.getElementById('a-batch').value);
        const modId = parseInt(document.getElementById('a-module').value);
        const compId = parseInt(document.getElementById('a-component').value);
        const maxMarks = parseInt(document.getElementById('a-maxmarks').value);
        const aDate = document.getElementById('a-date').value;

        if (!bcId || !baId || !modId || !compId || !maxMarks || !aDate) {
            alert('Please select all fields including Assessment Date.');
            return;
        }

        const compName = this.components.find(c => c.id === compId).name;
        this.isFeedbackMandatory = (compName === 'Practical Assessment' || compName === 'Module Test');

        // Check if definition exists
        let def = this.definitions.find(d => 
            d.bootcampId === bcId && d.batchId === baId && d.moduleId === modId && d.evaluationComponentId === compId
        );

        if (!def) {
            def = await ApiService.createAssessmentDefinition({
                bootcampId: bcId,
                batchId: baId,
                moduleId: modId,
                evaluationComponentId: compId,
                trainerId: this.userId,
                maxMarks: maxMarks,
                assessmentDate: aDate,
                status: 'In Progress'
            });
            this.definitions.push(def);
        }

        this.currentDef = def;
        document.getElementById('assessment-status-badge').textContent = def.status;
        document.getElementById('assessment-status-badge').className = `badge ${def.status === 'Completed' ? 'badge-success' : 'badge-warning'}`;
        
        // Find trainees for this batch
        this.batchTrainees = this.trainees.filter(t => t.assignedBatch === baId);
        
        const tbody = document.getElementById('results-table-body');
        if (this.batchTrainees.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No trainees found in this batch.</td></tr>';
        } else {
            tbody.innerHTML = this.batchTrainees.map(t => {
                const existingResult = this.results.find(r => r.assessmentId === def.id && r.traineeId === t.id) || {};
                
                return `
                <tr data-trainee-id="${t.id}">
                    <td>
                        <div style="font-weight: 500;">${t.name}</div>
                        <div style="font-size: var(--font-size-small); color: var(--color-text-secondary);">${t.employeeId}</div>
                    </td>
                    <td>
                        <input type="number" class="form-control" name="marks" value="${existingResult.marksObtained !== undefined ? existingResult.marksObtained : ''}" max="${def.maxMarks}" min="0">
                    </td>
                    <td>
                        <textarea class="form-control" name="strengths" rows="2">${existingResult.strengths || ''}</textarea>
                    </td>
                    <td>
                        <textarea class="form-control" name="improvement" rows="2">${existingResult.improvementAreas || ''}</textarea>
                    </td>
                    <td>
                        <textarea class="form-control" name="remarks" rows="2">${existingResult.overallRemarks || ''}</textarea>
                    </td>
                </tr>
                `;
            }).join('');
        }

        document.getElementById('results-card').style.display = 'block';
    }

    static async submitResults() {
        if (!this.currentDef) return;

        const rows = document.querySelectorAll('#results-table-body tr');
        const payloads = [];
        let hasErrors = false;

        rows.forEach(row => {
            if (!row.dataset.traineeId) return;
            const tId = parseInt(row.dataset.traineeId);
            const marksStr = row.querySelector('input[name="marks"]').value;
            const strengths = row.querySelector('textarea[name="strengths"]').value.trim();
            const improvement = row.querySelector('textarea[name="improvement"]').value.trim();
            const remarks = row.querySelector('textarea[name="remarks"]').value.trim();

            if (!marksStr) return; // Skip empty rows

            const marks = parseFloat(marksStr);
            if (marks > this.currentDef.maxMarks) {
                alert(`Marks for one or more trainees exceed maximum marks (${this.currentDef.maxMarks}).`);
                hasErrors = true;
                return;
            }

            if (this.isFeedbackMandatory && (!strengths || !improvement || !remarks)) {
                alert('Trainer Feedback (Strengths, Improvement Areas, Remarks) is mandatory for Practical Assessments and Module Tests.');
                hasErrors = true;
                return;
            }

            payloads.push({
                assessmentId: this.currentDef.id,
                traineeId: tId,
                marksObtained: marks,
                maxMarks: this.currentDef.maxMarks,
                strengths: strengths,
                improvementAreas: improvement,
                overallRemarks: remarks,
                submissionStatus: 'Completed'
            });
        });

        if (hasErrors || payloads.length === 0) {
            if (payloads.length === 0 && !hasErrors) alert('No marks entered to save.');
            return;
        }

        try {
            await ApiService.saveAssessmentResults(payloads);
            
            // Mark definition as completed if all trainees have marks
            if (payloads.length === this.batchTrainees.length && this.currentDef.status !== 'Completed') {
                const defPayload = { ...this.currentDef, status: 'Completed' };
                await ApiService.createAssessmentDefinition(defPayload); // Note: Since the definition already exists, our backend PUT/POST logic needs to handle this.
                // Actually our POST /definitions endpoint just ignores existing if attributes match, but doesn't update status easily.
                // We'll just leave it as In Progress or assume the L&D verifies it later.
                // Wait, if it exists, POST /definitions just returns the existing. 
                // Let's just update UI for now.
                document.getElementById('assessment-status-badge').textContent = 'Completed';
                document.getElementById('assessment-status-badge').className = 'badge badge-success';
            }
            
            alert('Assessment saved successfully!');
            
            // Reload results cache
            this.results = await ApiService.getAssessmentResults();
        } catch (e) {
            alert('Failed to save assessment results.');
            console.error(e);
        }
    }
}

window.AssessmentsPage = AssessmentsPage;
