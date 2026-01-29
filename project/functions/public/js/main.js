document.addEventListener('DOMContentLoaded', function() {
  // Gestion des cartes sélectionnables
  const cards = document.querySelectorAll('.card');
  cards.forEach(card => {
    card.addEventListener('click', function() {
      const radio = this.querySelector('input[type="radio"]');
      radio.checked = true;
    });
  });

  // Gestion des formulaires
  const forms = document.querySelectorAll('.step-form');
  forms.forEach(form => {
    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      const formData = new FormData(this);
      const data = Object.fromEntries(formData.entries());
      const nextStep = this.dataset.nextStep;

      if (nextStep === '4') {
        try {
          const response = await fetch('/api/calculate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
          });
          
          if (response.ok) {
            const result = await response.json();
            window.location.href = `/result?prix=${encodeURIComponent(JSON.stringify(result))}`;
          }
        } catch (error) {
          console.error('Erreur:', error);
        }
      } else if (nextStep === '3') {
        const materiau = formData.get('materiau');
        window.location.href = `/step${nextStep}?materiau=${materiau}`;
      } else {
        window.location.href = `/step${nextStep}`;
      }
    });
  });

  // Gestion des boutons retour
  const backButtons = document.querySelectorAll('.btn-back');
  backButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      const prevStep = this.dataset.prevStep || '1';
      window.location.href = prevStep === '1' ? '/' : `/step${prevStep}`;
    });
  });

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
});