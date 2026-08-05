class TraineesPage {
    static async render() {
        setTimeout(() => this.loadData(), 0);
        return `
            <div class="card" style="margin-bottom: var(--spacing-md);">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h2 class="card-title">Trainees</h2>
                    <button class="btn btn-primary" onclick="TraineesPage.openModal()">+ Add Trainee</button>
                </div>
                <div style="display: flex; gap: var(--spacing-md); margin-bottom: var(--spacing-md);">
                    <input type="text" class="form-control" id="search-input" placeholder="Search by name, email or ID..." onkeyup="TraineesPage.applyFilters()" style="flex: 1;">
                    <select class="form-control" id="filter-status" onchange="TraineesPage.applyFilters()" style="width: 200px;">
                        <option value="All">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="At Risk">At Risk</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th style="cursor:pointer;" onclick="TraineesPage.sort('employeeId')">Emp ID ⇅</th>
                                <th style="cursor:pointer;" onclick="TraineesPage.sort('name')">Name ⇅</th>
                                <th>Email</th>
                                <th style="cursor:pointer;" onclick="TraineesPage.sort('experience')">Experience ⇅</th>
                                <th>Technologies</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="trainees-table-body">
                            <tr><td colspan="7" style="text-align: center;">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    static async loadData() {
        try {
            const [trainees, bootcamps, batches] = await Promise.all([
                ApiService.getTrainees(),
                ApiService.getBootcamps(),
                ApiService.getBatches()
            ]);
            
            this.allData = trainees;
            this.currentData = [...trainees];
            this.bootcamps = bootcamps;
            this.batches = batches;
            this.sortKey = 'name';
            this.sortAsc = true;
            
            this.renderTable();
        } catch (error) {
            document.getElementById('trainees-table-body').innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--color-error);">Failed to load data.</td></tr>`;
        }
    }

    static applyFilters() {
        const search = document.getElementById('search-input').value.toLowerCase();
        const status = document.getElementById('filter-status').value;

        this.currentData = this.allData.filter(t => {
            const matchSearch = t.name.toLowerCase().includes(search) || t.email.toLowerCase().includes(search) || t.employeeId.toLowerCase().includes(search);
            const matchStatus = status === 'All' || t.status === status;
            return matchSearch && matchStatus;
        });

        this.sort(this.sortKey, false); // re-apply sort without toggling direction
    }

    static sort(key, toggle = true) {
        if (toggle) {
            if (this.sortKey === key) this.sortAsc = !this.sortAsc;
            else this.sortAsc = true;
        }
        this.sortKey = key;

        this.currentData.sort((a, b) => {
            if (a[key] < b[key]) return this.sortAsc ? -1 : 1;
            if (a[key] > b[key]) return this.sortAsc ? 1 : -1;
            return 0;
        });

        this.renderTable();
    }

    static renderTable() {
        const tbody = document.getElementById('trainees-table-body');
        
        if (this.currentData.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align: center;">No trainees found.</td></tr>`;
            return;
        }

        tbody.innerHTML = this.currentData.map(t => {
            return `
            <tr>
                <td>${t.employeeId}</td>
                <td style="font-weight: 500;">
                    <a href="/trainee-profile?id=${t.id}" data-link style="color: var(--color-brand-primary); text-decoration: none;">
                        ${t.name}
                    </a>
                </td>
                <td>${t.email}</td>
                <td>${t.experience}</td>
                <td>${t.technologies.join(', ')}</td>
                <td><span class="badge ${t.status === 'Active' ? 'badge-success' : 'badge-warning'}">${t.status}</span></td>
                <td>
                    <i class="ms-Icon ms-Icon--Edit" style="cursor: pointer; margin-right: 8px; color: var(--color-brand-primary);" onclick="TraineesPage.openModal(${t.id})" title="Edit"></i>
                    <i class="ms-Icon ms-Icon--Delete" style="cursor: pointer; color: var(--color-error);" onclick="TraineesPage.delete(${t.id})" title="Delete"></i>
                </td>
            </tr>
        `}).join('');
    }

    static openModal(id = null) {
        let t = null;
        if (id) {
            t = this.allData.find(x => x.id === id);
        }

        const bootcampOptions = this.bootcamps.map(bc => 
            `<option value="${bc.id}" ${t && t.assignedBootcamp == bc.id ? 'selected' : ''}>${bc.name}</option>`
        ).join('');

        const batchOptions = this.batches.map(ba => 
            `<option value="${ba.id}" ${t && t.assignedBatch == ba.id ? 'selected' : ''}>${ba.batchName}</option>`
        ).join('');

        const content = `
            <form id="trainee-form">
                <div class="grid grid-cols-2">
                    <div class="form-group">
                        <label class="form-label">Employee ID</label>
                        <input type="text" class="form-control" id="tr-emp-id" value="${t ? t.employeeId : ''}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Name</label>
                        <input type="text" class="form-control" id="tr-name" value="${t ? t.name : ''}" required>
                    </div>
                </div>
                <div class="grid grid-cols-2">
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-control" id="tr-email" value="${t ? t.email : ''}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Experience Level</label>
                        <input type="text" class="form-control" id="tr-exp" value="${t ? t.experience : ''}" required>
                    </div>
                </div>
                <div class="grid grid-cols-2">
                    <div class="form-group">
                        <label class="form-label">Assigned Bootcamp</label>
                        <select class="form-control" id="tr-bootcamp">
                            <option value="">None</option>
                            ${bootcampOptions}
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Assigned Batch</label>
                        <select class="form-control" id="tr-batch">
                            <option value="">None</option>
                            ${batchOptions}
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Technologies (comma separated)</label>
                    <input type="text" class="form-control" id="tr-tech" value="${t ? t.technologies.join(', ') : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Status</label>
                    <select class="form-control" id="tr-status">
                        <option ${t && t.status === 'Active' ? 'selected' : ''}>Active</option>
                        <option ${t && t.status === 'At Risk' ? 'selected' : ''}>At Risk</option>
                        <option ${t && t.status === 'Completed' ? 'selected' : ''}>Completed</option>
                    </select>
                </div>
            </form>
        `;

        Modal.show({
            title: id ? 'Edit Trainee' : 'Add Trainee',
            size: 'md',
            content: content,
            onSave: async () => {
                const form = document.getElementById('trainee-form');
                if (!form.reportValidity()) throw new Error('Invalid form');
                
                const payload = {
                    employeeId: document.getElementById('tr-emp-id').value,
                    name: document.getElementById('tr-name').value,
                    email: document.getElementById('tr-email').value,
                    experience: document.getElementById('tr-exp').value,
                    assignedBootcamp: parseInt(document.getElementById('tr-bootcamp').value) || null,
                    assignedBatch: parseInt(document.getElementById('tr-batch').value) || null,
                    technologies: document.getElementById('tr-tech').value.split(',').map(x => x.trim()),
                    status: document.getElementById('tr-status').value
                };

                if (id) {
                    await ApiService.update('trainees', id, payload);
                } else {
                    await ApiService.create('trainees', payload);
                }
                this.loadData();
            }
        });
    }

    static async delete(id) {
        if (confirm('Are you sure you want to delete this trainee?')) {
            try {
                await ApiService.delete('trainees', id);
                this.loadData();
            } catch (e) {
                alert('Failed to delete');
            }
        }
    }
}

window.TraineesPage = TraineesPage;
