import api from "../api"

export async function googleSignUp(id_token) {
    try {
        const response = await api.post("/auth/google", { id_token });
        return { success: true, data: response.data };
    } catch (err) {
        console.log("Api Query Error: ", err)
        return {
            success: false,
            error: err.message
        };
    }
}

export async function Logout() {
    try {
        const response = await api.post("/auth/logout");
        return { success: true, message: response.message };
    } catch (err) {
        const errorData = err.response?.data || {};
        return {
            success: false,
            error: {
                message: errorData.message || "Logout failed",
                email: errorData.email,
                auth_provider: errorData.auth_provider
            }
        };
    }
}

