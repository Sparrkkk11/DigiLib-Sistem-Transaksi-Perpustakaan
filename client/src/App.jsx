import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { installServerErrorRedirect } from './services/serverError';
import ToasterConfig from './components/common/ToasterConfig';
import AppRoutes from './routes/AppRoutes';

const App = () => {
  const navigate = useNavigate();

  useEffect(() => installServerErrorRedirect(navigate), [navigate]);

  return (
    <>
      <ToasterConfig />
      
      <AppRoutes />
    </>
  )
}

export default App
