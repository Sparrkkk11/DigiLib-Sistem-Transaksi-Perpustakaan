import React from 'react';
import Reading from "../../assets/reading.jpeg";
import useDocumentTitle from '../../hooks/useDocumentTitle';
import AuthLayout from '../../layouts/AuthLayout';
import FormRegister from '../../components/fragments/auth/FormRegister';

const RegisterUser = () => {
    useDocumentTitle("Daftar");

    return (
        <AuthLayout imageSrc={Reading} imagePosition="right">
            <FormRegister />
        </AuthLayout>
    )
};

export default RegisterUser;