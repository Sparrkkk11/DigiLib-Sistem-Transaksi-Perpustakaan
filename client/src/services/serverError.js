const SERVER_ERROR_EVENT = "digilib:server-error";

const currentPath = () => window.location.pathname + window.location.search + window.location.hash;

export const reportServerError = (from) => {
    window.dispatchEvent(new CustomEvent(SERVER_ERROR_EVENT, { detail: { from } }));
};

export const installServerErrorRedirect = (navigate) => {
    const handleServerError = ({ detail }) => {
        // Ignore late responses from a page the user has already left.
        if (window.location.pathname === "/server-error" || detail?.from !== currentPath()) return;

        navigate("/server-error", { replace: true, state: { from: detail.from } });
    };

    window.addEventListener(SERVER_ERROR_EVENT, handleServerError);
    return () => window.removeEventListener(SERVER_ERROR_EVENT, handleServerError);
};

export const retryFailedPage = (from) => {
    if (typeof from === "string") {
        try {
            const target = new URL(from, window.location.origin);
            if (target.origin === window.location.origin && target.pathname !== "/server-error") {
                // Reload the original page without resubmitting a failed POST/PUT/DELETE.
                window.location.replace(target.pathname + target.search + target.hash);
                return;
            }
        } catch {
            // A malformed retry address falls back to reloading the error page.
        }
    }

    window.location.reload();
};
