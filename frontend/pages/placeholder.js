class PlaceholderPage {
    static async render(title) {
        return `
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">${title}</h2>
                </div>
                <div>
                    <p style="color: var(--color-text-secondary);">This is a placeholder page for ${title}. Business logic and real data will be implemented in Phase 2.</p>
                </div>
            </div>
        `;
    }
}

window.PlaceholderPage = PlaceholderPage;
