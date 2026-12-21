import { useEffect, useState } from 'react';
import type { SyntheticEvent } from 'react';
import './App.css';

type StatutFormation = 'Planifiée' | 'En cours' | 'Terminée';
type PageActive = 'dashboard' | 'catalogue' | 'planning' | 'parametres';
type ModeAffichage = 'grille' | 'tableau';

interface Formation {
  id: number;
  nom: string;
  description: string;
  date_debut: string;
  duree_heures: number;
  prix: number | string;
  statut: StatutFormation;
}

interface FormationPayload {
  nom: string;
  description: string;
  date_debut: string;
  duree_heures: number;
  prix: number;
  statut: StatutFormation;
}

const API_URL = 'http://127.0.0.1:8000/api/formations';

const formulaireVide: FormationPayload = {
  nom: '',
  description: '',
  date_debut: '',
  duree_heures: 20,
  prix: 0,
  statut: 'Planifiée',
};

export default function App() {
  const [pageActive, setPageActive] = useState<PageActive>('dashboard');
  const [modeAffichage, setModeAffichage] = useState<ModeAffichage>('grille');
  const [formations, setFormations] = useState<Formation[]>([]);
  const [recherche, setRecherche] = useState('');
  const [filtreStatut, setFiltreStatut] = useState<string>('Tous');
  const [chargement, setChargement] = useState(true);
  const [messageSucces, setMessageSucces] = useState('');
  const [erreurGlobale, setErreurGlobale] = useState('');

  // Modales
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [idEnEdition, setIdEnEdition] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormationPayload>(formulaireVide);
  const [erreursValidation, setErreursValidation] = useState<Record<string, string[]>>({});
  const [formationSelectionnee, setFormationSelectionnee] = useState<Formation | null>(null);

  // Paramètres du centre
  const [nomCentre, setNomCentre] = useState('FormaHub Academy');
  const [devise, setDevise] = useState('DH');
  const [dureeParDefaut, setDureeParDefaut] = useState(20);
  const [statutParDefaut, setStatutParDefaut] = useState<StatutFormation>('Planifiée');

  const chargerFormations = async (terme = recherche) => {
    try {
      setChargement(true);
      setErreurGlobale('');
      const url = terme.trim()
        ? `${API_URL}?recherche=${encodeURIComponent(terme.trim())}`
        : API_URL;

      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Erreur serveur');
      }

      const data: Formation[] = await response.json();
      setFormations(data);
    } catch {
      setErreurGlobale(
        'Impossible de charger les formations. Vérifiez que Laravel tourne sur http://127.0.0.1:8000.'
      );
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerFormations('');
  }, []);

  const handleRecherche = (e: SyntheticEvent) => {
    e.preventDefault();
    chargerFormations(recherche);
  };

  const ouvrirAjout = () => {
    setIdEnEdition(null);
    setFormData({
      ...formulaireVide,
      duree_heures: dureeParDefaut,
      statut: statutParDefaut,
    });
    setErreursValidation({});
    setAfficherFormulaire(true);
  };

  const ouvrirModification = (formation: Formation) => {
    setIdEnEdition(formation.id);
    setFormData({
      nom: formation.nom,
      description: formation.description,
      date_debut: formation.date_debut,
      duree_heures: Number(formation.duree_heures),
      prix: Number(formation.prix),
      statut: formation.statut,
    });
    setErreursValidation({});
    setAfficherFormulaire(true);
  };

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setErreursValidation({});
    setErreurGlobale('');

    try {
      const url = idEnEdition === null ? API_URL : `${API_URL}/${idEnEdition}`;
      const method = idEnEdition === null ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.status === 422) {
        const data = await response.json();
        setErreursValidation(data.errors || {});
        return;
      }

      if (!response.ok) {
        throw new Error('Erreur enregistrement');
      }

      setMessageSucces(
        idEnEdition === null
          ? 'Nouvelle formation enregistrée avec succès.'
          : 'Formation mise à jour avec succès.'
      );
      setAfficherFormulaire(false);
      await chargerFormations();
    } catch {
      setErreurGlobale("Une erreur s'est produite lors de l'enregistrement.");
    }
  };

  const handleSuppression = async (formation: Formation) => {
    if (!window.confirm(`Voulez-vous supprimer la formation "${formation.nom}" ?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${formation.id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Erreur suppression');
      }

      setMessageSucces('Formation supprimée avec succès.');
      await chargerFormations();
    } catch {
      setErreurGlobale('Impossible de supprimer cette formation.');
    }
  };

  const badgeStatut = (statut: StatutFormation) => {
    if (statut === 'Terminée') return 'bg-success-subtle text-success border border-success-subtle';
    if (statut === 'En cours') return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
    return 'bg-info-subtle text-info-emphasis border border-info-subtle';
  };

  // Statistiques et calculs pour les graphes
  const totalFormations = formations.length;
  const totalPlanifiees = formations.filter((f) => f.statut === 'Planifiée').length;
  const totalEnCours = formations.filter((f) => f.statut === 'En cours').length;
  const totalTerminees = formations.filter((f) => f.statut === 'Terminée').length;
  const totalHeures = formations.reduce((acc, f) => acc + Number(f.duree_heures), 0);
  const valeurCatalogue = formations.reduce((acc, f) => acc + Number(f.prix), 0);
  const prixMoyen = totalFormations > 0 ? valeurCatalogue / totalFormations : 0;
  const coutHoraireMoyen = totalHeures > 0 ? valeurCatalogue / totalHeures : 0;

  // Calculs pour le Donut Chart SVG
  const rayon = 54;
  const circonference = 2 * Math.PI * rayon;
  const pctPlanifiees = totalFormations > 0 ? totalPlanifiees / totalFormations : 0;
  const pctEnCours = totalFormations > 0 ? totalEnCours / totalFormations : 0;
  const pctTerminees = totalFormations > 0 ? totalTerminees / totalFormations : 0;

  const arcPlanifiees = pctPlanifiees * circonference;
  const arcEnCours = pctEnCours * circonference;
  const arcTerminees = pctTerminees * circonference;

  // Données pour le Bar Chart (Top 5 par durée)
  const topDurees = [...formations]
    .sort((a, b) => Number(b.duree_heures) - Number(a.duree_heures))
    .slice(0, 5);
  const maxDuree = topDurees.length > 0 ? Math.max(...topDurees.map((f) => Number(f.duree_heures))) : 1;

  // Filtrage pour Catalogue
  const formationsFiltrees =
    filtreStatut === 'Tous'
      ? formations
      : formations.filter((f) => f.statut === filtreStatut);

  // Tri chronologique pour Planning
  const planningTrie = [...formations].sort((a, b) =>
    a.date_debut.localeCompare(b.date_debut)
  );

  return (
    <div className="min-vh-100 d-flex flex-column">
      {/* Topbar Moderne */}
      <nav className="topbar-modern py-3">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-2">
            <span className="brand-badge">FH</span>
            <div>
              <div className="fw-bold lh-1">{nomCentre}</div>
              <small className="text-muted">Plateforme de formations</small>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-1 bg-light p-1 rounded-pill border">
            <button
              className={`nav-pill-btn ${pageActive === 'dashboard' ? 'active' : ''}`}
              onClick={() => setPageActive('dashboard')}
            >
              Dashboard
            </button>
            <button
              className={`nav-pill-btn ${pageActive === 'catalogue' ? 'active' : ''}`}
              onClick={() => setPageActive('catalogue')}
            >
              Catalogue
            </button>
            <button
              className={`nav-pill-btn ${pageActive === 'planning' ? 'active' : ''}`}
              onClick={() => setPageActive('planning')}
            >
              Planning
            </button>
            <button
              className={`nav-pill-btn ${pageActive === 'parametres' ? 'active' : ''}`}
              onClick={() => setPageActive('parametres')}
            >
              Paramètres
            </button>
          </div>

          <button className="btn btn-brand px-3 py-2" onClick={ouvrirAjout}>
            + Nouvelle formation
          </button>
        </div>
      </nav>

      {/* Contenu principal */}
      <main className="container py-4 flex-grow-1">
        {messageSucces && (
          <div className="alert alert-success alert-dismissible fade show rounded-4 shadow-sm">
            {messageSucces}
            <button type="button" className="btn-close" onClick={() => setMessageSucces('')} />
          </div>
        )}
        {erreurGlobale && (
          <div className="alert alert-danger alert-dismissible fade show rounded-4 shadow-sm">
            {erreurGlobale}
            <button type="button" className="btn-close" onClick={() => setErreurGlobale('')} />
          </div>
        )}

        {/* ================= PAGE 1 : DASHBOARD ANIMÉ ================= */}
        {pageActive === 'dashboard' && (
          <div className="animate-fade-up">
            {/* Hero Banner */}
            <div className="hero-banner p-4 p-md-5 mb-4 shadow-sm">
              <div className="row align-items-center">
                <div className="col-lg-8">
                  <span className="badge bg-white bg-opacity-25 text-white mb-2 px-3 py-2 rounded-pill">
                    Tableau de bord analytique
                  </span>
                  <h2 className="fw-bold mb-2">Pilotez votre centre de formation</h2>
                  <p className="mb-0 text-white-50">
                    Suivez en temps réel vos sessions planifiées, votre volume horaire et la valeur de votre catalogue.
                  </p>
                </div>
                <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
                  <button
                    className="btn btn-light fw-semibold rounded-pill px-4 me-2"
                    onClick={() => setPageActive('catalogue')}
                  >
                    Explorer le catalogue
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Cartes KPI */}
            <div className="row g-3 mb-4">
              <div className="col-sm-6 col-xl-3">
                <div className="modern-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <span className="text-muted fw-semibold small">Total formations</span>
                    <span className="kpi-icon bg-primary-subtle text-primary">#</span>
                  </div>
                  <div className="fs-2 fw-bold">{totalFormations}</div>
                  <div className="small text-muted mt-1">{totalPlanifiees} planifiée(s)</div>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div className="modern-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <span className="text-muted fw-semibold small">Sessions en cours</span>
                    <span className="kpi-icon bg-warning-subtle text-warning-emphasis">⚡</span>
                  </div>
                  <div className="fs-2 fw-bold">{totalEnCours}</div>
                  <div className="small text-muted mt-1">{totalTerminees} terminée(s)</div>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div className="modern-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <span className="text-muted fw-semibold small">Volume horaire</span>
                    <span className="kpi-icon bg-info-subtle text-info-emphasis">⏱</span>
                  </div>
                  <div className="fs-2 fw-bold">{totalHeures} h</div>
                  <div className="small text-muted mt-1">Cumul du catalogue</div>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div className="modern-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <span className="text-muted fw-semibold small">Valeur catalogue</span>
                    <span className="kpi-icon bg-success-subtle text-success">◈</span>
                  </div>
                  <div className="fs-2 fw-bold">
                    {valeurCatalogue.toLocaleString('fr-FR')} {devise}
                  </div>
                  <div className="small text-muted mt-1">
                    Moy. {prixMoyen.toFixed(0)} {devise} / formation
                  </div>
                </div>
              </div>
            </div>

            {/* Graphes animés */}
            <div className="row g-4 mb-4">
              {/* Graphique 1 : Donut SVG Répartition par statut */}
              <div className="col-lg-5">
                <div className="modern-card p-4 h-100">
                  <h6 className="fw-bold mb-1">Répartition par statut</h6>
                  <p className="text-muted small mb-4">Proportion des formations selon leur avancement</p>

                  <div className="d-flex flex-column flex-sm-row align-items-center justify-content-around gap-4">
                    <svg width="150" height="150" viewBox="0 0 140 140">
                      <circle
                        cx="70"
                        cy="70"
                        r={rayon}
                        fill="transparent"
                        stroke="#e2e8f0"
                        strokeWidth="16"
                      />
                      {totalFormations > 0 && (
                        <>
                          <circle
                            className="donut-segment"
                            cx="70"
                            cy="70"
                            r={rayon}
                            fill="transparent"
                            stroke="#0ea5e9"
                            strokeWidth="16"
                            strokeDasharray={`${arcPlanifiees} ${circonference}`}
                            strokeDashoffset={0}
                            transform="rotate(-90 70 70)"
                          />
                          <circle
                            className="donut-segment"
                            cx="70"
                            cy="70"
                            r={rayon}
                            fill="transparent"
                            stroke="#f59e0b"
                            strokeWidth="16"
                            strokeDasharray={`${arcEnCours} ${circonference}`}
                            strokeDashoffset={-arcPlanifiees}
                            transform="rotate(-90 70 70)"
                          />
                          <circle
                            className="donut-segment"
                            cx="70"
                            cy="70"
                            r={rayon}
                            fill="transparent"
                            stroke="#10b981"
                            strokeWidth="16"
                            strokeDasharray={`${arcTerminees} ${circonference}`}
                            strokeDashoffset={-(arcPlanifiees + arcEnCours)}
                            transform="rotate(-90 70 70)"
                          />
                        </>
                      )}
                      <text
                        x="70"
                        y="67"
                        textAnchor="middle"
                        className="fw-bold"
                        style={{ fontSize: '22px', fill: '#0f172a' }}
                      >
                        {totalFormations}
                      </text>
                      <text
                        x="70"
                        y="85"
                        textAnchor="middle"
                        style={{ fontSize: '11px', fill: '#64748b' }}
                      >
                        Sessions
                      </text>
                    </svg>

                    <div className="d-flex flex-column gap-3">
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="rounded-circle d-inline-block"
                          style={{ width: 12, height: 12, backgroundColor: '#0ea5e9' }}
                        />
                        <span className="small fw-semibold">
                          Planifiées : {totalPlanifiees} ({Math.round(pctPlanifiees * 100)}%)
                        </span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="rounded-circle d-inline-block"
                          style={{ width: 12, height: 12, backgroundColor: '#f59e0b' }}
                        />
                        <span className="small fw-semibold">
                          En cours : {totalEnCours} ({Math.round(pctEnCours * 100)}%)
                        </span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="rounded-circle d-inline-block"
                          style={{ width: 12, height: 12, backgroundColor: '#10b981' }}
                        />
                        <span className="small fw-semibold">
                          Terminées : {totalTerminees} ({Math.round(pctTerminees * 100)}%)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Graphique 2 : Barres animées Top Durées */}
              <div className="col-lg-7">
                <div className="modern-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                      <h6 className="fw-bold mb-1">Top formations par volume horaire</h6>
                      <p className="text-muted small mb-0">Comparaison des durées les plus importantes</p>
                    </div>
                    <span className="badge bg-light text-dark border">Top 5</span>
                  </div>

                  {chargement ? (
                    <p className="text-muted text-center my-4">Chargement des données...</p>
                  ) : topDurees.length === 0 ? (
                    <p className="text-muted text-center my-4">Aucune formation à afficher.</p>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {topDurees.map((f) => {
                        const largeur = Math.max(8, (Number(f.duree_heures) / maxDuree) * 100);
                        return (
                          <div key={f.id}>
                            <div className="d-flex justify-content-between small mb-1">
                              <span className="fw-semibold text-truncate me-2">{f.nom}</span>
                              <span className="text-muted fw-bold">{f.duree_heures} h</span>
                            </div>
                            <div className="chart-bar-track">
                              <div className="chart-bar-fill" style={{ width: `${largeur}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= PAGE 2 : CATALOGUE ================= */}
        {pageActive === 'catalogue' && (
          <div className="animate-fade-up">
            {/* Barre de filtres */}
            <div className="modern-card p-3 mb-4">
              <div className="row g-3 align-items-center">
                <div className="col-lg-5">
                  <form onSubmit={handleRecherche} className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Rechercher par nom de formation..."
                      value={recherche}
                      onChange={(e) => setRecherche(e.target.value)}
                    />
                    <button type="submit" className="btn btn-brand">
                      Chercher
                    </button>
                    {recherche && (
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => {
                          setRecherche('');
                          chargerFormations('');
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </form>
                </div>

                <div className="col-lg-5 d-flex flex-wrap gap-1">
                  {['Tous', 'Planifiée', 'En cours', 'Terminée'].map((st) => (
                    <button
                      key={st}
                      className={`btn btn-sm rounded-pill ${
                        filtreStatut === st ? 'btn-dark' : 'btn-outline-secondary'
                      }`}
                      onClick={() => setFiltreStatut(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="col-lg-2 text-lg-end">
                  <div className="btn-group btn-group-sm">
                    <button
                      className={`btn ${
                        modeAffichage === 'grille' ? 'btn-dark' : 'btn-outline-secondary'
                      }`}
                      onClick={() => setModeAffichage('grille')}
                    >
                      Cartes
                    </button>
                    <button
                      className={`btn ${
                        modeAffichage === 'tableau' ? 'btn-dark' : 'btn-outline-secondary'
                      }`}
                      onClick={() => setModeAffichage('tableau')}
                    >
                      Tableau
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {chargement ? (
              <p className="text-center my-5 text-muted">Chargement du catalogue...</p>
            ) : formationsFiltrees.length === 0 ? (
              <div className="modern-card p-5 text-center text-muted">
                Aucune formation ne correspond à votre recherche.
              </div>
            ) : modeAffichage === 'grille' ? (
              /* Affichage en Grille de cartes */
              <div className="row g-4">
                {formationsFiltrees.map((formation) => (
                  <div key={formation.id} className="col-md-6 col-xl-4">
                    <div className="modern-card p-4 h-100 d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <span className={`badge rounded-pill px-3 py-2 ${badgeStatut(formation.statut)}`}>
                          {formation.statut}
                        </span>
                        <span className="fw-bold text-primary fs-5">
                          {formation.prix} {devise}
                        </span>
                      </div>

                      <h5 className="fw-bold mt-2 mb-2">{formation.nom}</h5>
                      <p className="text-muted small flex-grow-1">
                        {formation.description.length > 110
                          ? `${formation.description.slice(0, 110)}...`
                          : formation.description}
                      </p>

                      <div className="d-flex justify-content-between small text-secondary bg-light rounded-3 p-2 mb-3">
                        <span>Début : <strong>{formation.date_debut}</strong></span>
                        <span>Durée : <strong>{formation.duree_heures} h</strong></span>
                      </div>

                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-outline-primary btn-sm flex-grow-1"
                          onClick={() => setFormationSelectionnee(formation)}
                        >
                          Détails
                        </button>
                        <button
                          className="btn btn-outline-warning btn-sm"
                          onClick={() => ouvrirModification(formation)}
                        >
                          Modifier
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleSuppression(formation)}
                        >
                          Suppr.
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Affichage en Tableau */
              <div className="modern-card p-3 table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Nom</th>
                      <th>Date début</th>
                      <th>Durée</th>
                      <th>Prix</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formationsFiltrees.map((formation) => (
                      <tr key={formation.id}>
                        <td>#{formation.id}</td>
                        <td className="fw-semibold">{formation.nom}</td>
                        <td>{formation.date_debut}</td>
                        <td>{formation.duree_heures} h</td>
                        <td className="fw-bold">
                          {formation.prix} {devise}
                        </td>
                        <td>
                          <span className={`badge rounded-pill ${badgeStatut(formation.statut)}`}>
                            {formation.statut}
                          </span>
                        </td>
                        <td className="text-nowrap">
                          <button
                            className="btn btn-outline-primary btn-sm me-1"
                            onClick={() => setFormationSelectionnee(formation)}
                          >
                            Voir
                          </button>
                          <button
                            className="btn btn-outline-warning btn-sm me-1"
                            onClick={() => ouvrirModification(formation)}
                          >
                            Modifier
                          </button>
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleSuppression(formation)}
                          >
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ================= PAGE 3 : PLANNING CHRONOLOGIQUE ================= */}
        {pageActive === 'planning' && (
          <div className="animate-fade-up">
            <div className="modern-card p-4">
              <h5 className="fw-bold mb-1">Planning chronologique des sessions</h5>
              <p className="text-muted small mb-4">
                Toutes vos formations classées par date de démarrage.
              </p>

              {planningTrie.length === 0 ? (
                <p className="text-muted text-center py-4">Aucune session planifiée.</p>
              ) : (
                <div className="d-flex flex-column gap-4">
                  {planningTrie.map((f) => (
                    <div key={f.id} className="timeline-item">
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                        <span className="badge bg-dark rounded-pill">{f.date_debut}</span>
                        <span className={`badge rounded-pill ${badgeStatut(f.statut)}`}>
                          {f.statut}
                        </span>
                      </div>
                      <h6 className="fw-bold mb-1">{f.nom}</h6>
                      <p className="text-muted small mb-2">{f.description}</p>
                      <div className="small text-secondary">
                        Durée : <strong>{f.duree_heures} heures</strong> • Tarif :{' '}
                        <strong>
                          {f.prix} {devise}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= PAGE 4 : PARAMÈTRES & INDICATEURS ================= */}
        {pageActive === 'parametres' && (
          <div className="row g-4 animate-fade-up">
            <div className="col-lg-7">
              <div className="modern-card p-4">
                <h5 className="fw-bold mb-3">Préférences du centre</h5>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Nom de l'académie</label>
                  <input
                    type="text"
                    className="form-control"
                    value={nomCentre}
                    onChange={(e) => setNomCentre(e.target.value)}
                  />
                </div>
                <div className="row">
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Devise</label>
                    <select
                      className="form-select"
                      value={devise}
                      onChange={(e) => setDevise(e.target.value)}
                    >
                      <option value="DH">DH (Dirham)</option>
                      <option value="€">€ (Euro)</option>
                      <option value="$">$ (Dollar)</option>
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Durée par défaut</label>
                    <input
                      type="number"
                      min={1}
                      className="form-control"
                      value={dureeParDefaut}
                      onChange={(e) => setDureeParDefaut(Number(e.target.value))}
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Statut par défaut</label>
                    <select
                      className="form-select"
                      value={statutParDefaut}
                      onChange={(e) => setStatutParDefaut(e.target.value as StatutFormation)}
                    >
                      <option value="Planifiée">Planifiée</option>
                      <option value="En cours">En cours</option>
                      <option value="Terminée">Terminée</option>
                    </select>
                  </div>
                </div>
                <button
                  className="btn btn-brand px-4"
                  onClick={() => setMessageSucces('Préférences enregistrées avec succès.')}
                >
                  Enregistrer
                </button>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="modern-card p-4 h-100">
                <h5 className="fw-bold mb-3">Indicateurs financiers</h5>
                <div className="d-flex flex-column gap-3">
                  <div className="p-3 bg-light rounded-3">
                    <div className="small text-muted">Prix moyen par formation</div>
                    <div className="fs-4 fw-bold text-primary">
                      {prixMoyen.toFixed(2)} {devise}
                    </div>
                  </div>
                  <div className="p-3 bg-light rounded-3">
                    <div className="small text-muted">Coût horaire moyen</div>
                    <div className="fs-4 fw-bold text-success">
                      {coutHoraireMoyen.toFixed(2)} {devise} / heure
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modale Ajout / Modification */}
      {afficherFormulaire && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 overflow-hidden">
              <div className="modal-header text-white" style={{ background: 'linear-gradient(135deg, #0f766e, #4f46e5)' }}>
                <h5 className="modal-title fw-bold">
                  {idEnEdition ? 'Modifier la formation' : 'Créer une nouvelle formation'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setAfficherFormulaire(false)}
                />
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nom de la formation</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.nom}
                      onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                      required
                    />
                    {erreursValidation.nom && (
                      <div className="text-danger small">{erreursValidation.nom[0]}</div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Description</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                    />
                    {erreursValidation.description && (
                      <div className="text-danger small">{erreursValidation.description[0]}</div>
                    )}
                  </div>

                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label fw-semibold">Date de début</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.date_debut}
                        onChange={(e) => setFormData({ ...formData, date_debut: e.target.value })}
                        required
                      />
                      {erreursValidation.date_debut && (
                        <div className="text-danger small">{erreursValidation.date_debut[0]}</div>
                      )}
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label fw-semibold">Durée (heures)</label>
                      <input
                        type="number"
                        min={1}
                        className="form-control"
                        value={formData.duree_heures}
                        onChange={(e) =>
                          setFormData({ ...formData, duree_heures: Number(e.target.value) })
                        }
                        required
                      />
                      {erreursValidation.duree_heures && (
                        <div className="text-danger small">{erreursValidation.duree_heures[0]}</div>
                      )}
                    </div>

                    <div className="col-md-4 mb-3">
                      <label className="form-label fw-semibold">Prix ({devise})</label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        className="form-control"
                        value={formData.prix}
                        onChange={(e) => setFormData({ ...formData, prix: Number(e.target.value) })}
                        required
                      />
                      {erreursValidation.prix && (
                        <div className="text-danger small">{erreursValidation.prix[0]}</div>
                      )}
                    </div>
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold">Statut</label>
                    <select
                      className="form-select"
                      value={formData.statut}
                      onChange={(e) =>
                        setFormData({ ...formData, statut: e.target.value as StatutFormation })
                      }
                      required
                    >
                      <option value="Planifiée">Planifiée</option>
                      <option value="En cours">En cours</option>
                      <option value="Terminée">Terminée</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setAfficherFormulaire(false)}
                  >
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-brand px-4">
                    {idEnEdition ? 'Mettre à jour' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modale Détails */}
      {formationSelectionnee && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 overflow-hidden">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">Fiche formation</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setFormationSelectionnee(null)}
                />
              </div>
              <div className="modal-body p-4">
                <span className={`badge rounded-pill mb-2 ${badgeStatut(formationSelectionnee.statut)}`}>
                  {formationSelectionnee.statut}
                </span>
                <h4 className="fw-bold">{formationSelectionnee.nom}</h4>
                <p className="text-muted">{formationSelectionnee.description}</p>
                <hr />
                <div className="row text-center g-2">
                  <div className="col-4">
                    <div className="p-2 bg-light rounded-3">
                      <div className="small text-muted">Début</div>
                      <div className="fw-bold">{formationSelectionnee.date_debut}</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2 bg-light rounded-3">
                      <div className="small text-muted">Durée</div>
                      <div className="fw-bold">{formationSelectionnee.duree_heures} h</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2 bg-light rounded-3">
                      <div className="small text-muted">Tarif</div>
                      <div className="fw-bold">
                        {formationSelectionnee.prix} {devise}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer bg-light">
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() => setFormationSelectionnee(null)}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
