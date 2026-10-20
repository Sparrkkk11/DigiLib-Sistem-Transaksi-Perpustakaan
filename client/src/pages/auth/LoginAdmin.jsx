import Administration from "../../assets/administration.jpg"
import useDocumentTitle from '../../hooks/useDocumentTitle';
import FormLogin from "../../components/fragments/auth/FormLogin";
import LoginLayout from "../../layouts/LoginLayout";

const LoginAdmin = () => {
    useDocumentTitle("Masuk Admin");

    return (
        <LoginLayout imageSrc={Administration} type="admin">
            <FormLogin type="admin" />
        </LoginLayout>
    );
}

export default LoginAdmin;
