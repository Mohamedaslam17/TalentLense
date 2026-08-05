class BootcampsPage {
    static async render() {
        setTimeout(() => this.loadData(), 0);
        return `
            <div class="card">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h2 class="card-title">Bootcamps</h2>
                    <button class="btn btn-primary" onclick="BootcampsPage.openModal()">+ Add Bootcamp</button>
                </div>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Type</th>
                                <th>Timeline</th>
                                <th>Duration</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="bootcamps-table-body">
                            <tr><td colspan="6" style="text-align: center;">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    static async loadData() {
        try {
            const data = await ApiService.getBootcamps();
            this.currentData = data;
            const tbody = document.getElementById('bootcamps-table-body');
            
            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">No bootcamps found.</td></tr>`;
                return;
            }

            tbody.innerHTML = data.map(b => `
                <tr>
                    <td>
                        <div style="font-weight: 500;">${b.name}</div>
                        <div style="font-size: var(--font-size-small); color: var(--color-text-secondary);">${b.technologies.join(', ')}</div>
                    </td>
                    <td>${b.type}</td>
                    <td>${b.startDate} to ${b.endDate}</td>
                    <td>${b.duration}</td>
                    <td><span class="badge ${b.status === 'Completed' ? 'badge-success' : 'badge-warning'}">${b.status}</span></td>
                    <td>
                        <i class="ms-Icon ms-Icon--Edit" style="cursor: pointer; margin-right: 8px; color: var(--color-brand-primary);" onclick="BootcampsPage.openModal(${b.id})" title="Edit"></i>
                        <i class="ms-Icon ms-Icon--Delete" style="cursor: pointer; color: var(--color-error);" onclick="BootcampsPage.delete(${b.id})" title="Delete"></i>
                    </td>
                </tr>
            `).join('');
        } catch (error) {
            document.getElementById('bootcamps-table-body').innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--color-error);">Failed to load data.</td></tr>`;
        }
    }

    static openModal(id = null) {
        let b = null;
        if (id) {
            b = this.currentData.find(x => x.id === id);
        }

        const content = `
            <form id="bootcamp-form">
                <div class="form-group">
                    <label class="form-label">Bootcamp Name</label>
                    <input type="text" class="form-control" id="b-name" value="${b ? b.name : ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Description</label>
                    <input type="text" class="form-control" id="b-desc" value="${b ? b.description : ''}" required>
                </div>
                <div class="grid grid-cols-2">
                    <div class="form-group">
                        <label class="form-label">Type</label>
                        <select class="form-control" id="b-type">
                            <option ${b && b.type === 'Freshers' ? 'selected' : ''}>Freshers</option>
                            <option ${b && b.type === 'Lateral' ? 'selected' : ''}>Lateral</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Status</label>
                        <select class="form-control" id="b-status">
                            <option ${b && b.status === 'Upcoming' ? 'selected' : ''}>Upcoming</option>
                            <option ${b && b.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option ${b && b.status === 'Completed' ? 'selected' : ''}>Completed</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Technologies (comma separated)</label>
                    <input type="text" class="form-control" id="b-tech" value="${b ? b.technologies.join(', ') : ''}" required>
                </div>
                <div class="grid grid-cols-2">
                    <div class="form-group">
                        <label class="form-label">Start Date</label>
                        <input type="date" class="form-control" id="b-start" value="${b ? b.startDate : ''}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">End Date</label>
                        <input type="date" class="form-control" id="b-end" value="${b ? b.endDate : ''}" required>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Duration</label>
                    <input type="text" class="form-control" id="b-duration" value="${b ? b.duration : ''}" required>
                </div>
            </form>
        `;

        Modal.show({
            title: id ? 'Edit Bootcamp' : 'Add Bootcamp',
            size: 'md',
            content: content,
            onSave: async () => {
                const form = document.getElementById('bootcamp-form');
                if (!form.reportValidity()) throw new Error('Invalid form');
                
                const payload = {
                    name: document.getElementById('b-name').value,
                    description: document.getElementById('b-desc').value,
                    type: document.getElementById('b-type').value,
                    technologies: document.getElementById('b-tech').value.split(',').map(t => t.trim()),
                    startDate: document.getElementById('b-start').value,
                    endDate: document.getElementById('b-end').value,
                    duration: document.getElementById('b-duration').value,
                    status: document.getElementById('b-status').value,
                    totalBatches: b ? b.totalBatches : 0,
                    totalTrainers: b ? b.totalTrainers : 0,
                    totalTrainees: b ? b.totalTrainees : 0
                };

                if (id) {
                    await ApiService.update('bootcamps', id, payload);
                } else {
                    await ApiService.create('bootcamps', payload);
                }
                this.loadData();
            }
        });
    }

    static async delete(id) {
        if (confirm('Are you sure you want to delete this bootcamp?')) {
            try {
                await ApiService.delete('bootcamps', id);
                this.loadData();
            } catch (e) {
                alert('Failed to delete');
            }
        }
    }
}

window.BootcampsPage = BootcampsPage;
