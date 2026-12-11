import AdminAuthApp from './features/auth/AdminAuthApp';

export function App() {
  // Every Admin route uses the real Owner authentication flow.
  return <AdminAuthApp />;
}

export default App;
