import type { ReactElement } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Landing from './pages/Landing';
import EtudiantLogin from './pages/etudiant/LoginPage';
import EtudiantLayout from './layouts/EtudiantLayout';
import EtudiantDashboard from './pages/etudiant/DashboardPage';
import EtudiantClassePage from './pages/etudiant/ClassePage';
import EtudiantMatieresPage from './pages/etudiant/MatieresPage';
import EtudiantNotesPage from './pages/etudiant/NotesEtudiantPage';
import EnseignantLogin from './pages/enseignant/LoginPage';
import EnseignantLayout from './layouts/EnseignantLayout';
import EnseignantDashboard from './pages/enseignant/DashboardPage';
import EtudiantsPage from './pages/enseignant/EtudiantsPage';
import ClassesPage from './pages/enseignant/ClassesPage';
import MatieresPage from './pages/enseignant/MatieresPage';
import SallesPage from './pages/enseignant/SallesPage';
import NotesPage from './pages/enseignant/NotesPage';
import EnseignantsPage from './pages/enseignant/EnseignantsPage';

function GuardEtudiant({ children }: { children: ReactElement }) {
  const { userKind } = useAuth();
  if (userKind !== 'etudiant') return <Navigate to="/login/etudiant" replace />;
  return children;
}

function GuardEnseignant({ children }: { children: ReactElement }) {
  const { userKind } = useAuth();
  if (userKind !== 'enseignant') return <Navigate to="/login/enseignant" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login/etudiant" element={<EtudiantLogin />} />
      <Route path="/login/enseignant" element={<EnseignantLogin />} />

      <Route
        path="/etudiant"
        element={
          <GuardEtudiant>
            <EtudiantLayout />
          </GuardEtudiant>
        }
      >
        <Route index element={<EtudiantDashboard />} />
        <Route path="classe" element={<EtudiantClassePage />} />
        <Route path="matieres" element={<EtudiantMatieresPage />} />
        <Route path="notes" element={<EtudiantNotesPage />} />
      </Route>

      <Route
        path="/enseignant"
        element={
          <GuardEnseignant>
            <EnseignantLayout />
          </GuardEnseignant>
        }
      >
        <Route index element={<EnseignantDashboard />} />
        <Route path="etudiants" element={<EtudiantsPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="matieres" element={<MatieresPage />} />
        <Route path="salles" element={<SallesPage />} />
        <Route path="notes" element={<NotesPage />} />
        <Route path="enseignants" element={<EnseignantsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
