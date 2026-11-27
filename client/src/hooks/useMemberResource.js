import { useCallback, useEffect, useState } from 'react';
import { memberRequest } from '../services/memberService';

export default function useMemberResource(endpoint) {
    const [state, setState] = useState({ endpoint: null, data: null, error: '', status: null });
    const [version, setVersion] = useState(0);
    const refresh = useCallback(() => setVersion(current => current + 1), []);
    useEffect(() => {
        const controller = new AbortController();
        memberRequest(endpoint, { signal: controller.signal }).then(data => {
            if (!controller.signal.aborted) setState({ endpoint, data, error: '', status: null });
        }).catch(error => {
            if (!controller.signal.aborted) setState(previous => ({ endpoint, data: previous.endpoint === endpoint ? previous.data : null, error: error.message, status: error.status }));
        });
        return () => controller.abort();
    }, [endpoint, version]);
    const isCurrent = state.endpoint === endpoint;
    return { data: isCurrent ? state.data : null, loading: !isCurrent, error: isCurrent ? state.error : '', status: isCurrent ? state.status : null, refresh };
}
