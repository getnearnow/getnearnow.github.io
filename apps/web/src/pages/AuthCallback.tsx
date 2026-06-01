import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import api from '@/lib/api';

export default function AuthCallback() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) { navigate('/auth'); return; }

    // Temporarily set token to fetch user
    useAuthStore.setState({ token });
    api.get('/auth/me').then(({ data }) => {
      setAuth(token, data.user);
      navigate('/home');
    }).catch(() => navigate('/auth'));
  }, [navigate, setAuth]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="live-dot scale-150" />
    </div>
  );
}
