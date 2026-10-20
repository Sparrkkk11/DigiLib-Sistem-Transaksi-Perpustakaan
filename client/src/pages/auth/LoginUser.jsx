import Reading from "../../assets/login-reading.jpg";
import useDocumentTitle from '../../hooks/useDocumentTitle';
import FormLogin from "../../components/fragments/auth/FormLogin";
import LoginLayout from "../../layouts/LoginLayout";

const LoginUser = () => {
    useDocumentTitle("Masuk Anggota");

    return (
        <LoginLayout imageSrc={Reading} type="user">
            <FormLogin type="user" />
        </LoginLayout>
    );
}

export default LoginUser;
