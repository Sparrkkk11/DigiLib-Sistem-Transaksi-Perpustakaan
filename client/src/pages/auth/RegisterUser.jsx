import Reading from "../../assets/login-reading.jpg";
import useDocumentTitle from '../../hooks/useDocumentTitle';
import LoginLayout from '../../layouts/LoginLayout';
import FormRegister from '../../components/fragments/auth/FormRegister';

const RegisterUser = () => {
    useDocumentTitle("Daftar Anggota");

    return (
        <LoginLayout imageSrc={Reading} type="user" backTo="/login-user" backLabel="Kembali ke halaman masuk" imageQuote={<>Bergabung dan mulai<br />menjelajahi ribuan koleksi buku.</>}>
            <FormRegister />
        </LoginLayout>
    )
};

export default RegisterUser;
