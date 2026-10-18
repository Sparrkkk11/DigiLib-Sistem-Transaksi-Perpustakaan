import { apiFetch } from "../../services/apiFetch.js";
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AuthLayout from '../../layouts/AuthLayout';
import StatusCard from '../../components/fragments/auth/StatusCard';

const Waiting = ({ type }) => {
    useDocumentTitle(type === "approval" ? "Tunggu Persetujuan" : "Tunggu Reset Password");

    const { identifier } = useParams();
    const socket = useSocket();
    const [status, setStatus] = useState('pending');

    useEffect(() => {
        if (!socket) return;
        socket.emit("join_room", identifier);

        const eventName = type === "approval" ? "account_status" : "reset_status";

        socket.on(eventName, (data) => {
            if (data.approved) setStatus('approved');
            if (data.rejected) setStatus('rejected');
        });

        const checkStatus = async () => {
            try {
                const endpoint = type === "approval" ? `registration-status` : `reset-status`;
                const res = await apiFetch(`http://localhost:5000/api/auth/${endpoint}/${identifier}`);
                if (res.status === 404) {
                    setStatus('rejected');
                } else if (res.ok) {
                    const data = await res.json();
                    if (data.approved) setStatus('approved');
                }
            } catch (error) { console.error(error); }
        };

        const interval = setInterval(() => {
            if (status === 'pending') checkStatus();
        }, 3000);

        return () => { socket.off(eventName); clearInterval(interval); };
    }, [socket, identifier, status, type]);

    return (
        <AuthLayout imagePosition="none" backTo={type === "approval" ? "/register-user" : "/login-user"}>
            <StatusCard type={type} status={status} />
        </AuthLayout>
    );
};

export default Waiting;
