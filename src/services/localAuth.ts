/**
 * Local Authentication Service
 * Replaces InsForge/Supabase authentication with simple local auth
 */

interface User {
    id: string;
    email: string;
    role: string;
    full_name?: string;
}

class LocalAuth {
    private currentUser: User | null = null;

    async getCurrentUser() {
        // Check localStorage for user session
        const userStr = localStorage.getItem('currentUser');
        const isAdmin = localStorage.getItem('isAdmin') === 'true';

        if (userStr) {
            try {
                this.currentUser = JSON.parse(userStr);
            } catch (e) {
                console.error("Failed to parse user data", e);
                this.currentUser = null;
            }
        } else {
            // No user logged in - strict check, ignore loose isAdmin flag to prevent ghost sessions
            this.currentUser = null;
            if (isAdmin) {
                // If isAdmin is True but no user data, it's a corrupt state. Clear it.
                localStorage.removeItem('isAdmin');
            }
        }

        return {
            data: { user: this.currentUser },
            error: null
        };
    }

    async signIn(email: string, password: string) {
        try {
            const response = await fetch('http://localhost:8011/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Login failed');
            }

            const data = await response.json();
            const user = data.user;

            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            if (user.role) {
                localStorage.setItem('userRole', user.role);
            }

            if (user.role === 'admin') {
                localStorage.setItem('isAdmin', 'true');
            } else {
                localStorage.removeItem('isAdmin');
            }

            return {
                data: { user },
                error: null
            };
        } catch (error: any) {
            console.error('Login error:', error);
            return {
                data: null,
                error: { message: error.message || 'Failed to login' }
            };
        }
    }

    async register(email: string, password: string, fullName: string) {
        try {
            const response = await fetch('http://localhost:8011/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password, full_name: fullName }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Registration failed');
            }

            const data = await response.json();
            const user = data.user;

            // Auto-login after register
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));

            return {
                data: { user },
                error: null
            };
        } catch (error: any) {
            console.error('Registration error:', error);
            return {
                data: null,
                error: { message: error.message || 'Failed to register' }
            };
        }
    }

    async signOut() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('userRole');

        return {
            data: null,
            error: null
        };
    }
}

// Export singleton instance
export const localAuth = new LocalAuth();
export default localAuth;
