import React from "react";
import Reading from "../../assets/reading.jpeg";
import useDocumentTitle from '../../hooks/useDocumentTitle';
import FormLogin from "../../components/fragments/auth/FormLogin";
import AuthLayout from "../../layouts/AuthLayout";

const LoginUser = () => {
    useDocumentTitle("Masuk User");

    return (
        <AuthLayout imageSrc={Reading} imagePosition="right">
            <FormLogin type="user" />
        </AuthLayout>
    );
}

export default LoginUser;