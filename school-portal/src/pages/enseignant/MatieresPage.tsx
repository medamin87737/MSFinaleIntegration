import SimpleRefPage from './SimpleRefPage';
import { MatieresAffectationCard } from '../../components/MatiereSalleCards';
import { useEnseignantApi } from '../../hooks/useEnseignantApi';

export default function MatieresPage() {
  const client = useEnseignantApi();

  return (
    <>
      <SimpleRefPage title="Matières" resourcePath="/matieres" singular="matière" />
      <MatieresAffectationCard client={client} title="Carte matière → salle et temps de séance" />
    </>
  );
}
