import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SWRConfig } from 'swr';
import UseEffectDashboard from './implementations/useEffect/UseEffectDashboard';
import ReactQueryDashboard from './implementations/react-query/ReactQueryDashboard';
import SWRDashboard from './implementations/swr/SWRDashboard';

const queryClient = new QueryClient();

function Home() {
  return (
    <div className="home">
      <h1>Data Fetching Dashboard Comparison</h1>
      <p>Choose an implementation to view:</p>
      <ul>
        <li><Link to="/useeffect">useEffect (manual fetch)</Link></li>
        <li><Link to="/react-query">React Query (TanStack Query)</Link></li>
        <li><Link to="/swr">SWR</Link></li>
      </ul>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SWRConfig value={{ revalidateOnFocus: true }}>
        <BrowserRouter>
          <nav style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
            <Link to="/" style={{ marginRight: 12 }}>Home</Link>
            <Link to="/useeffect" style={{ marginRight: 12 }}>useEffect</Link>
            <Link to="/react-query" style={{ marginRight: 12 }}>React Query</Link>
            <Link to="/swr">SWR</Link>
          </nav>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/useeffect" element={<UseEffectDashboard />} />
            <Route path="/react-query" element={<ReactQueryDashboard />} />
            <Route path="/swr" element={<SWRDashboard />} />
          </Routes>
        </BrowserRouter>
      </SWRConfig>
    </QueryClientProvider>
  );
}
