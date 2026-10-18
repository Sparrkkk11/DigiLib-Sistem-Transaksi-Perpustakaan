import { reportServerError } from "./serverError.js";

export const apiFetch = async (input, options) => {
    const from = window.location.pathname + window.location.search + window.location.hash;
    const response = await fetch(input, options);

    // Check the status before parsing: a 500 response may contain HTML, not JSON.
    if (response.status === 500) {
        reportServerError(from);
        const error = new Error("Terjadi kesalahan pada server. Silakan coba lagi.");
        error.status = response.status;
        throw error;
    }

    return response;
};
