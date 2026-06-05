import { LoginForm } from '@/components/auth/LoginForm';

const AdminLogin = () => {
  return (
    <LoginForm
      title="Welcome to Admin Console."
      portalLabel="Admin Portal"
      apiEndpoint="/auth/login"
      redirectPath="/dashboard"
    />
  );
};

export default AdminLogin;