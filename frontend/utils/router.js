class Router {
    constructor() {
        this.routes = {
            '/': { render: () => DashboardPage.render(), name: 'Dashboard' },
            '/login': { render: () => LoginPage.render(), name: 'Login' },
            '/bootcamps': { render: () => BootcampsPage.render(), name: 'Bootcamps' },
            '/batches': { render: () => BatchesPage.render(), name: 'Batches' },
            '/trainers': { render: () => TrainersPage.render(), name: 'Trainers' },
            '/trainees': { render: () => TraineesPage.render(), name: 'Trainees' },
            '/trainee-profile': { render: (id) => TraineeProfilePage.render(id), name: 'Trainee Profile' },
            '/assessments': { render: () => AssessmentsPage.render(), name: 'Assessments' },
            '/reports': { render: () => PlaceholderPage.render('Reports'), name: 'Reports' },
            '/intelligence': { render: () => PlaceholderPage.render('Talent Intelligence'), name: 'Talent Intelligence' },
            '/settings': { render: () => PlaceholderPage.render('Settings'), name: 'Settings' }
        };

        window.addEventListener('popstate', () => this.handleRoute());
        document.body.addEventListener('click', e => {
            if (e.target.matches('[data-link]')) {
                e.preventDefault();
                this.navigate(e.target.getAttribute('href'));
            }
        });
    }

    navigate(path) {
        window.history.pushState({}, '', path);
        this.handleRoute();
    }

    async handleRoute() {
        const url = new URL(window.location.href);
        const path = url.pathname;
        const searchParams = url.searchParams;
        const route = this.routes[path] || this.routes['/'];
        
        const root = document.getElementById('app-root');
        
        if (path === '/login') {
            root.innerHTML = await route.render();
        } else {
            // Check if App Shell is already rendered
            const existingContainer = document.querySelector('.app-container');
            const id = searchParams.get('id');

            if (existingContainer) {
                // Update only the page content and dynamic shell parts
                const pageContent = document.querySelector('.page-content');
                pageContent.innerHTML = await route.render(id);
                
                const topnavTitle = document.querySelector('.topnav-title');
                if (topnavTitle) topnavTitle.textContent = route.name;
                
                // Update sidebar active state
                document.querySelectorAll('.nav-item').forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('href') === path) {
                        item.classList.add('active');
                    }
                });
            } else {
                // Initial render of the App Shell
                root.innerHTML = `
                    <div class="app-container">
                        ${Sidebar.render(path)}
                        <div class="main-wrapper">
                            ${TopNav.render(route.name)}
                            <div class="page-content">
                                ${await route.render(id)}
                            </div>
                        </div>
                    </div>
                `;
                Sidebar.attachEvents();
            }
        }
    }
}

// Initialize Router when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.AppRouter = new Router();
    window.AppRouter.handleRoute();
});
