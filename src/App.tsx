import { BrowserRouter } from 'react-router';
import { AuthProvider } from './context/AuthContext';
import RutasApp from './routes/RutasApp';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RutasApp />
      </BrowserRouter>
    </AuthProvider>
  );
}