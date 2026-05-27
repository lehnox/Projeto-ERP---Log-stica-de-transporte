import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Combustivel from './pages/Combustivel';
import KPIs from './pages/KPIs';
import Manutencoes from './pages/Manutencoes';
import RankingVeiculos from './pages/RankingVeiculos';
import Organograma from './pages/Organograma';
import RankingMotoristas from './pages/RankingMotoristas';
import Rankings from './pages/Rankings';
import GerenciamentoFrota from './pages/GerenciamentoFrota';
import GeradorRota from './pages/GeradorRota';
import Roteirizacao from './pages/Roteirizacao';
import GerenciarUsuarios from './pages/GerenciarUsuarios';
import ImportarPlanilha from './pages/ImportarPlanilha';
import Perfil from './pages/Perfil';
import RotaExtra from './pages/RotaExtra';
import RPA from './pages/RPA';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/combustivel" element={<Combustivel />} />
                        <Route path="/kpis" element={<KPIs />} />
                        <Route path="/manutencoes" element={<Manutencoes />} />
                        <Route path="/ranking-veiculos" element={<Rankings />} />
                        <Route path="/organograma" element={<Organograma />} />
                        <Route path="/ranking-motoristas" element={<RankingMotoristas />} />
                        <Route path="/gerenciamento-frota" element={<GerenciamentoFrota />} />
                        <Route path="/gerador-rota" element={<Roteirizacao />} />
                        <Route path="/gerenciar-usuarios" element={<GerenciarUsuarios />} />
                        <Route path="/importar-planilha" element={<ImportarPlanilha />} />
                        <Route path="/perfil" element={<Perfil />} />
                        <Route path="/rota-extra" element={<RotaExtra />} />
                        <Route path="/rpa" element={<RPA />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                    </Layout>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Router>
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

