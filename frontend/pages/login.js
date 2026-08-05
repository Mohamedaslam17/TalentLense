class LoginPage {
    static async render() {
        setTimeout(() => this.initEvents(), 0);
        return `
            <div style="display: flex; height: 100vh; align-items: center; justify-content: center; background-color: var(--color-bg-base);">
                <div class="card" style="width: 400px; padding: var(--spacing-xl);">
                    <div style="text-align: center; margin-bottom: var(--spacing-lg);">
                        <h1 style="color: var(--color-brand-primary); margin-bottom: var(--spacing-xs);">TalentLense</h1>
                        <p style="color: var(--color-text-secondary); margin: 0;">Sign in to your account</p>
                    </div>
                    
                    <form id="login-form">
                        <div class="form-group">
                            <label class="form-label">Role</label>
                            <select class="form-control" id="login-role" required>
                                <option value="" disabled selected>Select Role</option>
                                <option value="Admin">Admin / L&D</option>
                                <option value="Trainer">Trainer</option>
                                <option value="Trainee">Trainee</option>
                            </select>
                        </div>
                        <div class="form-group" id="user-profile-group" style="display: none;">
                            <label class="form-label">User Profile</label>
                            <select class="form-control" id="login-user">
                                <option value="">Loading...</option>
                            </select>
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: var(--spacing-md);">Sign In</button>
                    </form>
                </div>
            </div>
        `;
    }

    static initEvents() {
        const roleSelect = document.getElementById('login-role');
        const userGroup = document.getElementById('user-profile-group');
        const userSelect = document.getElementById('login-user');

        roleSelect.addEventListener('change', async (e) => {
            const role = e.target.value;
            userGroup.style.display = role === 'Admin' ? 'none' : 'block';
            
            if (role === 'Admin') {
                userSelect.innerHTML = '<option value="">N/A</option>';
            } else if (role === 'Trainer') {
                userSelect.innerHTML = '<option value="">Loading trainers...</option>';
                const trainers = await ApiService.getTrainers();
                userSelect.innerHTML = trainers.map(t => `<option value="${t.id}">${t.trainerName}</option>`).join('');
            } else if (role === 'Trainee') {
                userSelect.innerHTML = '<option value="">Loading trainees...</option>';
                const trainees = await ApiService.getTrainees();
                userSelect.innerHTML = trainees.map(t => `<option value="${t.id}">${t.name} (${t.employeeId})</option>`).join('');
            }
        });

        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const role = roleSelect.value;
            const userId = userSelect.value;
            const userName = userSelect.options[userSelect.selectedIndex]?.text || 'Administrator';
            
            localStorage.setItem('userRole', role);
            if (role !== 'Admin') {
                localStorage.setItem('userId', userId);
                localStorage.setItem('userName', userName);
            } else {
                localStorage.removeItem('userId');
                localStorage.setItem('userName', 'Administrator');
            }

            window.AppRouter.navigate('/');
        });
    }
}

window.LoginPage = LoginPage;
