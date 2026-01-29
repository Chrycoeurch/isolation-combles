const express = require('express');
const path = require('path');
const app = express();

// Configuration
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Données des matériaux
const materiaux = {
  'laine-de-verre': { nom: 'Laine de verre', prix: 18 },
  'laine-de-roche': { nom: 'Laine de roche', prix: 26 },
  'plume-laine-mouton': { nom: 'Plume - Laine de mouton', prix: 27 },
  'lin-chanvre': { nom: 'Lin - Chanvre', prix: 34 },
  'fibre-de-bois': { nom: 'Fibre de bois', prix: 38 },
  'polyurethane': { nom: 'Polyuréthane', prix: 65 },
  'liege': { nom: 'Liège', prix: 85 }
};

const PRIX_POSE = 50;
const TOTAL_STEPS = 3;

// Route unique pour toute l'application
app.get('*', (req, res) => {
  const path = req.path.toLowerCase();
  let step = 1;
  let template = 'step1';
  let data = { materiaux };

  // Gestion des différentes étapes via l'URL
  if (path.includes('step2')) {
    step = 2;
    template = 'step2';
  } else if (path.includes('step3')) {
    step = 3;
    template = 'step3';
    const materiau = req.query.materiau || 'laine-de-verre';
    data = { 
      ...data,
      materiau,
      materiauInfo: materiaux[materiau],
      PRIX_POSE
    };
  } else if (path.includes('result')) {
    template = 'result';
    try {
      const prix = JSON.parse(decodeURIComponent(req.query.prix || '{}'));
      data = {
        ...data,
        prixBas: prix.prixBas || 0,
        prixMoyen: prix.prixMoyen || 0,
        prixHaut: prix.prixHaut || 0
      };
    } catch (e) {
      data = { ...data, prixBas: 0, prixMoyen: 0, prixHaut: 0 };
    }
  }

  res.render('layout', {
    template,
    currentPage: step,
    totalPages: TOTAL_STEPS,
    title: "Estimez le coût de vôtre isolation des combles en quelques minutes",
    ...data
  });
});

// API pour le calcul des prix
app.post('/api/calculate', (req, res) => {
  const { materiau, surface, pose } = req.body;
  
  if (!materiau || !surface || !materiaux[materiau]) {
    return res.status(400).json({ error: 'Données invalides' });
  }

  const prixMateriau = materiaux[materiau].prix;
  const avecPose = pose === 'oui';
  const surfaceNum = parseInt(surface);
  
  const prixBase = (prixMateriau + (avecPose ? PRIX_POSE : 0)) * surfaceNum;
  
  res.json({
    prixBas: Math.round(prixBase * 0.9),
    prixMoyen: Math.round(prixBase),
    prixHaut: Math.round(prixBase * 1.1)
  });
});

const port = process.env.PORT || 3000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Serveur démarré sur le port ${port}`);
});