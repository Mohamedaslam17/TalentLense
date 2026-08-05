class BatchesPage {
    static async render() {
        setTimeout(() => this.loadData(), 0);
        return `
            <div class="card">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h2 class="card-title">Batches</h2>
                    <button class="btn btn-primary" onclick="BatchesPage.openModal()">+ Add Batch</button>
                </div>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Batch Code</th>
                                <th>Name</th>
                                <th>Bootcamp</th>
                                <th>Timeline</th>
                                <th>Trainer</th>
                                <th>Trainees</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="batches-table-body">
                            <tr><td colspan="8" style="text-align: center;">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    static async loadData() {
        try {
            const [batches, bootcamps] = await Promise.all([
                ApiService.getBatches(),
                ApiService.getBootcamps()
            ]);
            
            this.currentData = batches;
            this.bootcamps = bootcamps;
            
            const tbody = document.getElementById('batches-table-body');
            
            if (batches.length === 0) {
                tbody.innerHTML = `<tr><td colspan="8" style="text-align: center;">No batches found.</td></tr>`;
                return;
            }

            tbody.innerHTML = batches.map(b => {
                const bootcamp = bootcamps.find(x => x.id == b.bootcampId);
                const bootcampName = bootcamp ? bootcamp.name : 'Unknown';
                return `
                <tr>
                    <td style="font-weight: 500;">${b.batchCode}</td>
                    <td>${b.batchName}</td>
                    <td>${bootcampName}</td>
                    <td>${b.startDate} to ${b.endDate}</td>
                    <td>${b.trainer}</td>
                    <td>${b.numberOfTrainees}</td>
                    <td><span class="badge ${b.status === 'Completed' ? 'badge-success' : 'badge-warning'}">${b.status}</span></td>
                    <td>
                        <i class="ms-Icon ms-Icon--Edit" style="cursor: pointer; margin-right: 8px; color: var(--color-brand-primary);" onclick="BatchesPage.openModal(${b.id})" title="Edit"></i>
                        <i class="ms-Icon ms-Icon--Delete" style="cursor: pointer; color: var(--color-error);" onclick="BatchesPage.delete(${b.id})" title="Delete"></i>
                    </td>
                </tr>
            `}).join('');
        } catch (error) {
            document.getElementById('batches-table-body').innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--color-error);">Failed to load data.</td></tr>`;
        }
    }

    static openModal(id = null) {
        let b = null;
        if (id) {
            b = this.currentData.find(x => x.id === id);
        }

        const bootcampOptions = this.bootcamps.map(bc => 
            `<option value="${bc.id}" ${b && b.bootcampId == bc.id ? 'selected' : ''}>${bc.name}</option>`
        ).join('');

        const content = `
            <form id="batch-form">
                <div class="grid grid-cols-2">
                    <div class="form-group">
                        <label class="form-label">Batch Code</label>
                        <input type="text" class="form-control" id="b-code" value="${b ? b.batchCode : ''}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Batch Name</label>
                        <input type="text" class="form-control" id="b-name" value="${b ? b.batchName : ''}" required>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Bootcamp</label>
                    <select class="form-control" id="b-bootcamp" required>
                        ${bootcampOptions}
                    </select>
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
                <div class="grid grid-cols-2">
                    <div class="form-group">
                        <label class="form-label">Trainer</label>
                        <input type="text" class="form-control" id="b-trainer" value="${b ? b.trainer : ''}" required>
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
                    <label class="form-label">Number of Trainees</label>
                    <input type="number" class="form-control" id="b-trainees" value="${b ? b.numberOfTrainees : 0}" required>
                </div>
            </form>
        `;

        Modal.show({
            title: id ? 'Edit Batch' : 'Add Batch',
            size: 'md',
            content: content,
            onSave: async () => {
                const form = document.getElementById('batch-form');
                if (!form.reportValidity()) throw new Error('Invalid form');
                
                const payload = {
                    batchCode: document.getElementById('b-code').value,
                    batchName: document.getElementById('b-name').value,
                    bootcampId: parseInt(document.getElementById('b-bootcamp').value),
                    startDate: document.getElementById('b-start').value,
                    endDate: document.getElementById('b-end').value,
                    trainer: document.getElementById('b-trainer').value,
                    numberOfTrainees: parseInt(document.getElementById('b-trainees').value),
                    status: document.getElementById('b-status').value
                };

                if (id) {
                    await ApiService.update('batches', id, payload);
                } else {
                    await ApiService.create('batches', payload);
                }
                this.loadData();
            }
        });
    }

    static async delete(id) {
        if (confirm('Are you sure you want to delete this batch?')) {
            try {
                await ApiService.delete('batches', id);
                this.loadData();
            } catch (e) {
                alert('Failed to delete');
            }
        }
    }
}

window.BatchesPage = BatchesPage;
