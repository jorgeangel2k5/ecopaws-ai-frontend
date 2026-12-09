import { Outlet } from 'react-router';
import NavbarApp from './Navbar';
import FooterApp from './Footer';

function Layout() {
  return (
    <div className="min-h-screen flex flex-col justify-between">
      <NavbarApp />
      <main className="flex-grow">
        <Outlet />
      </main>
      <FooterApp />
    </div>
  );
}

export default Layout;