import { Routes, Route } from "react-router-dom";

import Home from '../pages/public/Home';
import NotFound from "../pages/public/NotFound";
import ServerError from "../pages/public/ServerError";
import PublicLayout from "../layouts/PublicLayout";
import LoginUser from "../pages/auth/LoginUser";
import LoginAdmin from "../pages/auth/LoginAdmin";
import AdminDashboard from "../pages/admin/dashboard/AdminDashboard";
import AdminLayout from "../layouts/AdminLayout";
import DataBuku from "../pages/admin/books/DataBuku";
import DataAnggota from "../pages/admin/members/DataAnggota";
import UserLayout from "../layouts/UserLayout";
import Discover from "../pages/user/Dashboard/Discover";
import Genre from "../pages/user/Dashboard/Genre";
import Favorit from "../pages/user/Dashboard/Favorit";
import BookDetail from "../pages/user/Dashboard/BookDetail";
import Request from "../pages/admin/request/Request";
import DataTransaksi from "../pages/admin/transactions/DataTransaksi";
import UserTransaksi from "../pages/user/Dashboard/UserTransaksi";
import FastTransaction from "../pages/user/Dashboard/FastTransaction";
import RegisterUser from "../pages/auth/RegisterUser";
import Waiting from "../pages/auth/Waiting";
import ForgotPassword from "../pages/auth/ForgotPassword";
import GenreBooks from "../pages/user/Dashboard/GenreBooks";
import ProtectedRoute from "./ProtectedRoute";

const AppRoutes = () => {
    return (
        <Routes>
            <Route element={<PublicLayout />}>
                <Route index element={<Home />} />
                <Route path="/server-error" element={<ServerError />} />
                <Route path="*" element={<NotFound />} />
            </Route>

            {/* auth */}
            <Route path="/login-user" element={<LoginUser />} />
            <Route path="/login-admin" element={<LoginAdmin />} />
            <Route path="/register-user" element={<RegisterUser />} />
            <Route path="/waiting-approval/:email" element={<Waiting type="approval" />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/waiting-reset/:email" element={<Waiting type="reset" />} />

            <Route path="/admin" element={<ProtectedRoute roleRequired="ADMIN"><AdminLayout /></ProtectedRoute>}>
                <Route path="dashboard" element={<AdminDashboard />} /> 
                <Route path="buku" element={<DataBuku />} />
                <Route path="anggota" element={<DataAnggota />} />
                <Route path="request" element={<Request />} />
                <Route path="transaksi" element={<DataTransaksi />} />
            </Route>

            <Route path="/user/dashboard" element={<ProtectedRoute roleRequired="MEMBER"><UserLayout /></ProtectedRoute>}>
                <Route path="discover" element={<Discover />} />
                <Route path="genre" element={<Genre />} />
                <Route path="favorit" element={<Favorit />} />
                <Route path="transaksi" element={<UserTransaksi />} />
                <Route path="fast-transaction" element={<FastTransaction />} />
            </Route>
            <Route path="/user" element={<ProtectedRoute roleRequired="MEMBER"><UserLayout /></ProtectedRoute>}>
                <Route path="book/:id" element={<BookDetail />} />
                <Route path="genre/:id" element={<GenreBooks />} />
            </Route>
        </Routes>
    )
}

export default AppRoutes;
