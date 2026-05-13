import { RouterProvider } from 'react-router';
import { Toaster } from 'sonner';
import { router } from './routes';
import { AuthProvider } from './context/AuthContext';
import { SimulationProvider } from './context/SimulationContext';

export default function App() {
  return (
    <AuthProvider>
      <SimulationProvider>
        <RouterProvider router={router} />
        <Toaster
          position="top-right"
          theme="dark"
          richColors
          closeButton
          toastOptions={{
            style: { background: '#0f1629', border: '1px solid #1a2540', color: '#e2e8f0' },
          }}
        />
      </SimulationProvider>
    </AuthProvider>
  );
}
