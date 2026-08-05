class TrainersPage {
    static async render() {
        setTimeout(() => this.loadData(), 0);
        return `
            <div class="card">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h2 class="card-title">Trainers</h2>
                    <button class="btn btn-primary" onclick="TrainersPage.openModal()">+ Add Trainer</button>
                </div>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Name / Email</th>
                                <th>Employee ID</th>
                                <th>Tech & Modules</th>
                                <th>Assignments</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="trainers-table-body">
                            <tr><td colspan="6" style="text-align: center;">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    static async loadData() {
        try {
            const [trainers, bootcamps, batches] = await Promise.all([
                ApiService.getTrainers(),
                ApiService.getBootcamps(),
                ApiService.getBatches()
            ]);
            
            this.currentData = trainers;
            this.bootcamps = bootcamps;
            this.batches = batches;
            
            const tbody = document.getElementById('trainers-table-body');
            
            if (trainers.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">No trainers found.</td></tr>`;
                return;
            }

            tbody.innerHTML = trainers.map(t => {
                const assignedBootcampNames = t.assignedBootcamp.map(id => {
                    const bc = bootcamps.find(b => b.id === id);
                    return bc ? bc.name : id;
                });
                const assignedBatchNames = t.assignedBatch.map(id => {
                    const ba = batches.find(b => b.id === id);
                    return ba ? ba.batchName : id;
                });
                
                return `
                <tr>
                    <td>
                        <div style="font-weight: 500;">${t.trainerName}</div>
                        <a href="mailto:${t.email}" style="font-size: var(--font-size-small); color: var(--color-brand-primary); text-decoration: none;">${t.email}</a>
                    </td>
                    <td>${t.employeeId}</td>
                    <td>
                        <div style="font-size: var(--font-size-small);"><strong>Tech:</strong> ${t.technologies.join(', ')}</div>
                        <div style="font-size: var(--font-size-small);"><strong>Mods:</strong> ${t.assignedModules ? t.assignedModules.join(', ') : 'None'}</div>
                    </td>
                    <td>
                        <div style="font-size: var(--font-size-small);"><strong>Bootcamps:</strong> ${assignedBootcampNames.join(', ')}</div>
                        <div style="font-size: var(--font-size-small);"><strong>Batches:</strong> ${assignedBatchNames.join(', ')}</div>
                    </td>
                    <td><span class="badge ${t.status === 'Active' ? 'badge-success' : 'badge-warning'}">${t.status}</span></td>
                    <td>
                        <i class="ms-Icon ms-Icon--Edit" style="cursor: pointer; margin-right: 8px; color: var(--color-brand-primary);" onclick="TrainersPage.openModal(${t.id})" title="Edit"></i>
                        <i class="ms-Icon ms-Icon--Delete" style="cursor: pointer; color: var(--color-error);" onclick="TrainersPage.delete(${t.id})" title="Delete"></i>
                    </td>
                </tr>
            `}).join('');
        } catch (error) {
            document.getElementById('trainers-table-body').innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--color-error);">Failed to load data.</td></tr>`;
        }
    }

    static openModal(id = null) {
        let t = null;
        if (id) {
            t = this.currentData.find(x => x.id === id);
        }

        const content = `
            <form id="trainer-form">
                <div class="grid grid-cols-2">
                    <div class="form-group">
                        <label class="form-label">Trainer Name</label>
                        <input type="text" class="form-control" id="t-name" value="${t ? t.trainerName : ''}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Employee ID</label>
                        <input type="text" class="form-control" id="t-emp-id" value="${t ? t.employeeId : ''}" required>
                    </div>
                </div>
                <div class="grid grid-cols-2">
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-control" id="t-email" value="${t ? t.email : ''}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Status</label>
                        <select class="form-control" id="t-status">
                            <option ${t && t.status === 'Active' ? 'selected' : ''}>Active</option>
                            <option ${t && t.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Technologies (comma separated)</label>
                    <input type="text" class="form-control" id="t-tech" value="${t ? t.technologies.join(', ') : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Assigned Modules (comma separated)</label>
                    <input type="text" class="form-control" id="t-modules" value="${t && t.assignedModules ? t.assignedModules.join(', ') : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Assigned Bootcamps (IDs, comma separated)</label>
                    <input type="text" class="form-control" id="t-bootcamps" value="${t ? t.assignedBootcamp.join(', ') : ''}" placeholder="e.g. 1, 2">
                </div>
                <div class="form-group">
                    <label class="form-label">Assigned Batches (IDs, comma separated)</label>
                    <input type="text" class="form-control" id="t-batches" value="${t ? t.assignedBatch.join(', ') : ''}" placeholder="e.g. 1, 2, 3">
                </div>
            </form>
        `;

        Modal.show({
            title: id ? 'Edit Trainer' : 'Add Trainer',
            size: 'md',
            content: content,
            onSave: async () => {
                const form = document.getElementById('trainer-form');
                if (!form.reportValidity()) throw new Error('Invalid form');
                
                const parseIds = (str) => str ? str.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n)) : [];

                const payload = {
                    trainerName: document.getElementById('t-name').value,
                    employeeId: document.getElementById('t-emp-id').value,
                    email: document.getElementById('t-email').value,
                    status: document.getElementById('t-status').value,
                    technologies: document.getElementById('t-tech').value.split(',').map(x => x.trim()),
                    assignedModules: document.getElementById('t-modules').value.split(',').map(x => x.trim()),
                    assignedBootcamp: parseIds(document.getElementById('t-bootcamps').value),
                    assignedBatch: parseIds(document.getElementById('t-batches').value)
                };

                if (id) {
                    await ApiService.update('trainers', id, payload);
                } else {
                    await ApiService.create('trainers', payload);
                }
                this.loadData();
            }
        });
    }

    static async delete(id) {
        if (confirm('Are you sure you want to delete this trainer?')) {
            try {
                await ApiService.delete('trainers', id);
                this.loadData();
            } catch (e) {
                alert('Failed to delete');
            }
        }
    }
}

window.TrainersPage = TrainersPage;
