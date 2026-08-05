class TopNav {
    static render(pageTitle) {
        const userName = localStorage.getItem('userName') || 'Administrator';
        const userRole = localStorage.getItem('userRole') || 'Admin / L&D';

        return `
            <nav class="topnav">
                <div class="breadcrumb">
                    <span class="topnav-title" style="font-weight: 600; font-size: var(--font-size-large);">${pageTitle}</span>
                </div>
                <div class="topnav-actions">
                    <div class="user-profile" style="display: flex; align-items: center; gap: var(--spacing-sm);">
                        <div style="text-align: right;">
                            <div style="font-weight: 500;">${userName}</div>
                            <div style="font-size: var(--font-size-small); color: var(--color-text-secondary);">${userRole}</div>
                        </div>
                        <i class="ms-Icon ms-Icon--Contact" style="font-size: 24px; color: var(--color-brand-primary);"></i>
                    </div>
                </div>
            </nav>
        `;
    }
}

window.TopNav = TopNav;
