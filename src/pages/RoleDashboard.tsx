import { useEffect, useState } from 'react';
import { authService, User } from '../services/auth';
import ConsumerDashboard from './ConsumerDashboard';
import HomePage from './HomePage';

export default function RoleDashboard() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(authService.getCurrentUser());
  }, []);

  const role = user?.role;
  const isConsumerOrDistributor = role === 'consumer' || role === 'distributor';

  if (isConsumerOrDistributor) {
    return <ConsumerDashboard />;
  }
  return <HomePage />;
}
