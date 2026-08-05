class Modal {
    static show({ title, content, onSave, saveText = 'Save', size = 'md' }) {
        // Remove existing modal if any
        this.close();

        const modalHtml = `
            <div class="modal-overlay" id="app-modal">
                <div class="modal-content modal-${size}">
                    <div class="modal-header">
                        <h3 class="modal-title">${title}</h3>
                        <i class="ms-Icon ms-Icon--Cancel modal-close" onclick="Modal.close()" style="cursor: pointer;"></i>
                    </div>
                    <div class="modal-body">
                        ${content}
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="Modal.close()">Cancel</button>
                        ${onSave ? `<button class="btn btn-primary" id="modal-save-btn">${saveText}</button>` : ''}
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHtml);

        if (onSave) {
            document.getElementById('modal-save-btn').addEventListener('click', async (e) => {
                const btn = e.target;
                btn.disabled = true;
                btn.innerHTML = 'Saving...';
                try {
                    await onSave();
                    this.close();
                } catch (error) {
                    console.error("Save failed", error);
                    alert("Error saving data");
                    btn.disabled = false;
                    btn.innerHTML = saveText;
                }
            });
        }
    }

    static close() {
        const modal = document.getElementById('app-modal');
        if (modal) {
            modal.remove();
        }
    }
}

window.Modal = Modal;
