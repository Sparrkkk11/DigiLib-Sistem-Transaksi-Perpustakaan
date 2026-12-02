import { Outlet } from 'react-router-dom';
import UserNavbar from '../components/fragments/UserNavbar';

const UserLayout = () => {
    return (
        <div className="flex min-h-svh flex-col bg-[#f6f4ee] font-jakarta text-[#14231b] lg:flex-row">
            <UserNavbar />
            <main className="min-w-0 flex-1 pb-24 lg:pb-0">
                <Outlet /> 
            </main>
        </div>
    );
};

export default UserLayout;
