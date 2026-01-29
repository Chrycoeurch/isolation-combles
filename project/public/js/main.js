document.addEventListener('DOMContentLoaded', function() {
  // État global de l'application
  let formData = {};
  let currentStep = 1;
  const TOTAL_STEPS = 3;

  // Données des matériaux avec leurs icônes
  const materiaux = {
    'laine-de-verre': { nom: 'Laine de verre', prix: 18, icon: 'layers' },
    'laine-de-roche': { nom: 'Laine de roche', prix: 26, icon: 'layers' },
    'plume-laine-mouton': { nom: 'Plume - Laine de mouton', prix: 27, icon: 'feather' },
    'lin-chanvre': { nom: 'Lin - Chanvre', prix: 34, icon: 'sprout' },
    'fibre-de-bois': { nom: 'Fibre de bois', prix: 38, icon: 'trees' },
    'polyurethane': { nom: 'Polyuréthane', prix: 65, icon: 'box' },
    'liege': { nom: 'Liège', prix: 85, icon: 'puzzle' }
  };

  const PRIX_POSE = 50;

  // Générateur HTML pour l'étape 1
  function generateStep1HTML() {
    return `
      <div class="form-container">
        <form class="step-form" data-next-step="2">
          <div class="question-block">
            <h2>Quel type d'habitation possédez-vous ?</h2>
            <div class="cards-container">
              <label class="card">
                <input type="radio" name="habitation" value="maison" required>
                <div class="card-content">
                  <div class="icon"><i data-lucide="home"></i></div>
                  <h3>Maison individuelle</h3>
                </div>
              </label>
              <label class="card">
                <input type="radio" name="habitation" value="appartement">
                <div class="card-content">
                  <div class="icon"><i data-lucide="building-2"></i></div>
                  <h3>Appartement/Hôtel</h3>
                </div>
              </label>
              <label class="card">
                <input type="radio" name="habitation" value="autre">
                <div class="card-content">
                  <div class="icon"><i data-lucide="warehouse"></i></div>
                  <h3>Autre</h3>
                </div>
              </label>
            </div>
          </div>

          <div class="question-block">
            <h2>Quelle méthode d'isolation souhaitez-vous utiliser ?</h2>
            <div class="cards-container">
              <label class="card">
                <input type="radio" name="methode" value="combles-perdus" required>
                <div class="card-content">
                  <div class="icon"><i data-lucide="home"></i></div>
                  <h3>Isolation des combles perdus</h3>
                  <p>Non aménagés</p>
                </div>
              </label>
              <label class="card">
                <input type="radio" name="methode" value="combles-amenages">
                <div class="card-content">
                  <div class="icon"><i data-lucide="home-check"></i></div>
                  <h3>Isolation des combles aménagés</h3>
                  <p>Habitables</p>
                </div>
              </label>
            </div>
          </div>

          <div class="btn-container">
            <button type="submit" class="btn-next">Suivant <i data-lucide="arrow-right"></i></button>
          </div>
        </form>
      </div>
    `;
  }

  // Générateur HTML pour l'étape 2
  function generateStep2HTML() {
    return `
      <div class="form-container">
        <form class="step-form" data-next-step="3">
          <h2>Quel type de matériel d'isolation souhaitez-vous utiliser ?</h2>
          
          <div class="cards-container">
            ${Object.entries(materiaux).map(([key, materiau]) => `
              <label class="card">
                <input type="radio" name="materiau" value="${key}" required>
                <div class="card-content">
                  <div class="price">${materiau.prix}€/m²</div>
                  <div class="icon"><i data-lucide="${materiau.icon}"></i></div>
                  <h3>${materiau.nom}</h3>
                </div>
              </label>
            `).join('')}
          </div>

          <div class="btn-container">
            <button type="button" class="btn-back" data-prev-step="1">
              <i data-lucide="arrow-left"></i> Retour
            </button>
            <button type="submit" class="btn-next">
              Suivant <i data-lucide="arrow-right"></i>
            </button>
          </div>
        </form>
      </div>
    `;
  }

  // Générateur HTML pour l'étape 3
  function generateStep3HTML() {
    return `
      <div class="form-container">
        <form class="step-form" data-next-step="4">
          <input type="hidden" name="materiau" value="${formData.materiau || 'laine-de-verre'}">
          
          <div class="question-block">
            <h2>Quelle est la surface à isoler (en m²) ?</h2>
            <div class="input-group">
              <input type="number" name="surface" required min="1" step="1">
              <span class="unit">m²</span>
            </div>
          </div>

          <div class="question-block">
            <h2>Souhaitez-vous inclure la pose dans votre projet ?</h2>
            <div class="cards-container">
              <label class="card">
                <input type="radio" name="pose" value="oui" required>
                <div class="card-content">
                  <div class="icon"><i data-lucide="hard-hat"></i></div>
                  <h3>Oui, je suis intéressé</h3>
                  <p>Prix de la pose : ${PRIX_POSE}€/m²</p>
                </div>
              </label>
              <label class="card">
                <input type="radio" name="pose" value="non">
                <div class="card-content">
                  <div class="icon"><i data-lucide="wrench"></i></div>
                  <h3>Non merci</h3>
                  <p>Je m'occupe de la pose</p>
                </div>
              </label>
            </div>
          </div>

          <div class="btn-container">
            <button type="button" class="btn-back" data-prev-step="2">
              <i data-lucide="arrow-left"></i> Retour
            </button>
            <button type="submit" class="btn-calculate">
              <i data-lucide="calculator"></i> Calculer mon projet
            </button>
          </div>
        </form>
      </div>
    `;
  }

  // Générateur HTML pour la page de résultat
  function generateResultHTML(prix) {
    return `
      <div class="result-container">
        <div class="white-card">
          <h2><i data-lucide="lightbulb"></i> Estimation du coût de votre isolation</h2>
          
          <div class="estimates">
            <div class="estimate">
              <span class="estimate-label">Estimation basse</span>
              <span class="estimate-value">${prix.prixBas} €</span>
            </div>
            <div class="estimate highlight">
              <span class="estimate-label">Estimation moyenne</span>
              <span class="estimate-value">${prix.prixMoyen} €</span>
            </div>
            <div class="estimate">
              <span class="estimate-label">Estimation haute</span>
              <span class="estimate-value">${prix.prixHaut} €</span>
            </div>
          </div>

          <div class="notes">
            <p class="note-title">Note importante :</p>
            <ul>
              <li><i data-lucide="info"></i> La configuration exacte de votre terrain peut influencer le coût final</li>
              <li><i data-lucide="info"></i> L'accessibilité du chantier peut nécessiter des ajustements</li>
              <li><i data-lucide="info"></i> Une étude de sol peut être nécessaire</li>
              <li><i data-lucide="info"></i> Les prix des matériaux peuvent varier selon la période</li>
            </ul>
          </div>

          <p class="contact-prompt">Pour obtenir un devis précis adapté à votre situation, contactez nos experts :</p>

          <button class="btn-primary">
            Obtenir mon devis personnalisé <i data-lucide="arrow-right"></i>
          </button>

          <div class="info-alert">
            <p><i data-lucide="lightbulb"></i> Cette estimation inclut déjà une réduction moyenne de 30% d'aides. Nos experts vous accompagnent dans vos démarches !</p>
          </div>
        </div>

        <div class="white-card" id="section-devis">
          <h2><i data-lucide="handshake"></i> Obtenez votre devis gratuit</h2>
          <p class="subtitle">Nos experts certifiés sont à votre disposition pour étudier votre projet en détail :</p>

          <div class="contact-options">
            <div class="contact-option">
              <div class="icon"><i data-lucide="phone"></i></div>
              <div>
                <h3>Être rappelé gratuitement</h3>
                <p>Un expert vous contacte sous 24h</p>
              </div>
            </div>

            <div class="contact-option">
              <div class="icon"><i data-lucide="clipboard-list"></i></div>
              <div>
                <h3>Devis en ligne gratuit</h3>
                <p>Recevez votre devis sous 48h</p>
              </div>
            </div>
          </div>

          <div class="trust-points">
            <h3>Pourquoi faire confiance à nos experts ?</h3>
            <ul>
              <li><i data-lucide="check"></i> Étude technique gratuite et sans engagement</li>
              <li><i data-lucide="check"></i> Devis détaillé et transparent</li>
              <li><i data-lucide="check"></i> Accompagnement pour vos aides financières</li>
              <li><i data-lucide="check"></i> Garantie décennale et assurance incluses</li>
            </ul>
          </div>
        </div>

        <button id="reset-form" class="btn-back">
          <i data-lucide="refresh-ccw"></i> Nouvelle estimation
        </button>
      </div>
    `;
  }

  // Fonction pour afficher une étape
  function showStep(step) {
    currentStep = step;
    const mainContent = document.querySelector('main');
    let content = '';

    // Mettre à jour la barre de progression
    document.querySelector('.progress-info span:first-child').textContent = `Étape ${step} sur ${TOTAL_STEPS}`;
    document.querySelector('.progress-info span:last-child').textContent = `${Math.round((step / TOTAL_STEPS) * 100)}% complété`;
    document.querySelector('.progress-fill').style.width = `${(step / TOTAL_STEPS) * 100}%`;

    // Générer le contenu approprié
    switch(step) {
      case 1:
        content = generateStep1HTML();
        break;
      case 2:
        content = generateStep2HTML();
        break;
      case 3:
        content = generateStep3HTML();
        break;
      case 'result':
        content = generateResultHTML(calculatePrice(formData));
        document.querySelector('.progress-container').style.display = 'none';
        break;
    }

    // Injecter le contenu et réinitialiser les gestionnaires d'événements
    mainContent.innerHTML = content;
    lucide.createIcons(); // Recréer les icônes Lucide
    initializeFormHandlers();
  }

  // Fonction pour initialiser les gestionnaires d'événements
  function initializeFormHandlers() {
    // Gestion des cartes sélectionnables
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
      card.addEventListener('click', function() {
        const radio = this.querySelector('input[type="radio"]');
        radio.checked = true;
      });
    });

    // Gestion des formulaires
    const form = document.querySelector('.step-form');
    if (form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        const formElements = new FormData(this);
        formElements.forEach((value, key) => {
          formData[key] = value;
        });

        const nextStep = this.dataset.nextStep;
        if (nextStep === '4') {
          showStep('result');
        } else {
          showStep(parseInt(nextStep));
        }
      });
    }

    // Gestion des boutons retour
    const backButtons = document.querySelectorAll('.btn-back');
    backButtons.forEach(btn => {
      btn.addEventListener('click', function() {
        const prevStep = this.dataset.prevStep;
        if (prevStep) {
          showStep(parseInt(prevStep));
        } else {
          formData = {};
          showStep(1);
        }
      });
    });

    // Gestion du bouton reset
    const resetButton = document.getElementById('reset-form');
    if (resetButton) {
      resetButton.addEventListener('click', function() {
        formData = {};
        showStep(1);
      });
    }

    // Gestion du défilement vers la section devis
    const devisButton = document.querySelector('.btn-primary');
    if (devisButton) {
      devisButton.addEventListener('click', function() {
        const devisSection = document.getElementById('section-devis');
        if (devisSection) {
          devisSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }

  // Fonction pour calculer le prix
  function calculatePrice(data) {
    const prixMateriau = materiaux[data.materiau].prix;
    const surface = parseInt(data.surface);
    const avecPose = data.pose === 'oui';
    
    const prixBase = (prixMateriau + (avecPose ? PRIX_POSE : 0)) * surface;
    
    return {
      prixBas: Math.round(prixBase * 0.9),
      prixMoyen: Math.round(prixBase),
      prixHaut: Math.round(prixBase * 1.1)
    };
  }

  // Initialisation de l'application
  showStep(1);
});