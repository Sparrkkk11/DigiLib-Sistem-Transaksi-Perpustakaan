import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AuthLayout from '../../layouts/AuthLayout';
import FormForgot from '../../components/fragments/auth/FormForgot';

const ForgotPassword = () => {
    useDocumentTitle("Lupa Password");

    return (
        <AuthLayout imagePosition='none' backTo="/login-user">
            <FormForgot/>
        </AuthLayout>
    );
};

export default ForgotPassword;