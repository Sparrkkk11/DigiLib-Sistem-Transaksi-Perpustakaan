import { Outlet } from 'react-router-dom';
import AdminNavbar from '../components/fragments/admin/AdminNavbar';

const AdminLayout = () => {
    return (
        <div className="flex min-h-svh flex-col bg-[#f6f4ee] font-jakarta text-[#14231b] lg:flex-row">
            <AdminNavbar />

            <div className="min-w-0 flex-1 pb-22 lg:pb-0">
                <Outlet /> 
            </div>
        </div>
    );
};

export default AdminLayout;
