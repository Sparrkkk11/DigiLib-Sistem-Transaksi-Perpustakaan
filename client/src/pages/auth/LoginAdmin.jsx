import React from "react";
import Administration from "../../assets/administration.jpg"
import useDocumentTitle from '../../hooks/useDocumentTitle';
import FormLogin from "../../components/fragments/auth/FormLogin";
import AuthLayout from "../../layouts/AuthLayout";

const LoginAdmin = () => {
    useDocumentTitle("Masuk Admin");

    return (
        <AuthLayout imageSrc={Administration} imagePosition="left">
            <FormLogin type="admin" />
        </AuthLayout>
    );
}

export default LoginAdmin;