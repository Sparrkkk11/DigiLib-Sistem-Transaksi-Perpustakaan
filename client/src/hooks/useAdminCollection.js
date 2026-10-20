import { useCallback, useEffect, useState } from 'react';
import { adminRequest } from '../services/adminService';

export default function useAdminCollection(endpoint) {
    const [state, setState] = useState({ data: [], loading: true, error: '' });
    const [version, setVersion] = useState(0);
    const refresh = useCallback(() => setVersion(value => value + 1), []);
    useEffect(() => {
        const controller = new AbortController();
        adminRequest(endpoint, { signal: controller.signal }).then(data => {
            if (!controller.signal.aborted) setState({ data, loading: false, error: '' });
        }).catch(error => {
            if (!controller.signal.aborted) setState(current => ({ ...current, loading: false, error: error.message }));
        });
        return () => controller.abort();
    }, [endpoint, version]);
    return { ...state, refresh };
}
