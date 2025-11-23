/**
 * API Service Layer
 * Centralized API client for all backend communication
 */

const API_BASE_URL = 'http://localhost:5000';

// ============ Auth State ============
let accessToken: string | null = null;
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

// ============ Helper Functions ============

const getAuthHeaders = (): HeadersInit => {
    return {
        'Content-Type': 'application/json',
        ...(accessToken && { 'Authorization': `Bearer ${accessToken}` })
    };
};

const handleResponse = async (response: Response, originalRequest?: () => Promise<Response>) => {
    if (!response.ok) {
        // Handle 401 Unauthorized - attempt refresh
        if (response.status === 401 && !response.url.includes('/auth/login')) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(token => {
                    if (originalRequest) return originalRequest();
                    return response; // Fallback
                });
            }

            isRefreshing = true;

            try {
                const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include'
                });

                if (refreshResponse.ok) {
                    const data = await refreshResponse.json();
                    accessToken = data.access_token;
                    processQueue(null, accessToken);
                    isRefreshing = false;
                    if (originalRequest) return originalRequest();
                } else {
                    throw new Error('Session expired');
                }
            } catch (err) {
                processQueue(err, null);
                isRefreshing = false;
                accessToken = null;
                window.location.href = '/login';
                throw new Error('Session expired. Please login again.');
            }
        }

        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(error.error || `HTTP ${response.status}`);
    }
    return response.json();
};

// ============ Auth API ============

export const authAPI = {
    login: async (email: string, password: string) => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
            credentials: 'include'
        });

        // We handle response manually here to extract token
        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Login failed' }));
            throw new Error(error.error || 'Login failed');
        }

        const data = await response.json();
        if (data.access_token) {
            accessToken = data.access_token;
        }
        return data;
    },

    register: async (email: string, password: string, name: string, role: string) => {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name, role }),
            credentials: 'include'
        });
        // Register doesn't return token usually, just success
        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Registration failed' }));
            throw new Error(error.error || 'Registration failed');
        }
        return response.json();
    },

    logout: async () => {
        await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        accessToken = null;
    },

    // Try to restore session on app load
    init: async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
                method: 'POST',
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                accessToken = data.access_token;
                return true;
            }
        } catch (e) {
            // Ignore error, just means not logged in
        }
        return false;
    }
};

// ============ Doctors API ============

// ============ Doctors API ============

export const doctorsAPI = {
    getAll: async (search?: string, specialty?: string) => {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (specialty) params.append('specialty', specialty);

        const request = () => fetch(`${API_BASE_URL}/api/doctors?${params}`, {
            headers: getAuthHeaders(),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    },

    getById: async (id: number) => {
        const request = () => fetch(`${API_BASE_URL}/api/doctors/${id}`, {
            headers: getAuthHeaders(),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    }
};

// ============ Appointments API ============

export const appointmentsAPI = {
    getAll: async (status?: 'upcoming' | 'past' | 'all', limit?: number) => {
        const params = new URLSearchParams();
        if (status) params.append('status', status);
        if (limit) params.append('limit', limit.toString());

        const request = () => fetch(`${API_BASE_URL}/api/appointments?${params}`, {
            headers: getAuthHeaders(),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    },

    create: async (appointmentData: {
        doctor_id: number;
        start_time: string;
        end_time: string;
        type?: 'video' | 'in-person';
    }) => {
        const request = () => fetch(`${API_BASE_URL}/api/appointments`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(appointmentData),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    },

    update: async (id: number, updates: { status?: string; notes?: string }) => {
        const request = () => fetch(`${API_BASE_URL}/api/appointments/${id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(updates),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    },

    cancel: async (id: number) => {
        const request = () => fetch(`${API_BASE_URL}/api/appointments/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    }
};

// ============ Medical Records API ============

export const recordsAPI = {
    getAll: async (type?: string, search?: string) => {
        const params = new URLSearchParams();
        if (type) params.append('type', type);
        if (search) params.append('search', search);

        const request = () => fetch(`${API_BASE_URL}/api/records?${params}`, {
            headers: getAuthHeaders(),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    },

    getById: async (id: number) => {
        const request = () => fetch(`${API_BASE_URL}/api/records/${id}`, {
            headers: getAuthHeaders(),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    }
};

// ============ Profile API ============

export const profileAPI = {
    get: async () => {
        const request = () => fetch(`${API_BASE_URL}/api/profile`, {
            headers: getAuthHeaders(),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    },

    update: async (profileData: {
        name?: string;
        email?: string;
        phone?: string;
        address?: string;
    }) => {
        const request = () => fetch(`${API_BASE_URL}/api/profile`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(profileData),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    }
};

// ============ Settings API ============

export const settingsAPI = {
    get: async () => {
        const request = () => fetch(`${API_BASE_URL}/api/settings`, {
            headers: getAuthHeaders(),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    },

    update: async (settings: {
        email_notifications?: boolean;
        sms_notifications?: boolean;
        appointment_reminders?: boolean;
        marketing_updates?: boolean;
    }) => {
        const request = () => fetch(`${API_BASE_URL}/api/settings`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(settings),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    }
};

// ============ Dashboard API ============

export const dashboardAPI = {
    getStats: async () => {
        const request = () => fetch(`${API_BASE_URL}/api/dashboard/stats`, {
            headers: getAuthHeaders(),
            credentials: 'include'
        });
        return handleResponse(await request(), request);
    }
};
