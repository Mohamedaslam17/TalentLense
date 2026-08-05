class Sidebar {
    static getMenuItems() {
        return [
            { name: 'Dashboard', path: '/', icon: 'ViewDashboard' },
            { name: 'Bootcamps', path: '/bootcamps', icon: 'Education' },
            { name: 'Batches', path: '/batches', icon: 'GroupList' },
            { name: 'Trainers', path: '/trainers', icon: 'People' },
            { name: 'Trainees', path: '/trainees', icon: 'ReadingMode' },
            { name: 'Assessments', path: '/assessments', icon: 'TestBeaker' },
            { name: 'Reports', path: '/reports', icon: 'BarChart4' },
            { name: 'Talent Intelligence', path: '/intelligence', icon: 'BrainBowl' },
            { name: 'Settings', path: '/settings', icon: 'Settings' }
        ];
    }

    static render(currentPath) {
        const items = this.getMenuItems().map(item => `
            <a href="${item.path}" class="nav-item ${currentPath === item.path ? 'active' : ''}" data-link>
                <i class="ms-Icon ms-Icon--${item.icon}" aria-hidden="true"></i>
                <span class="nav-text">${item.name}</span>
            </a>
        `).join('');

        return `
            <nav class="sidebar" id="app-sidebar">
                <div class="sidebar-logo">
                    TalentLense
                </div>
                <div class="sidebar-nav">
                    ${items}
                </div>
            </nav>
        `;
    }

    static attachEvents() {
        // Example: toggle sidebar if needed. Not currently implemented in layout but ready.
    }
}

window.Sidebar = Sidebar;
