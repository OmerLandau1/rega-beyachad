// Starter interactions for the prototype. Expand these in later development stages.

const preferencesForm = document.querySelector('#preferences-form');
const recommendation = document.querySelector('#recommendation');
const recommendationText = document.querySelector('#recommendation-text');
const preferencesError = document.querySelector('#preferences-error');

preferencesForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const selected = preferencesForm.querySelector('input[name="preference"]:checked');
  if (!selected) {
    preferencesError.hidden = false;
    recommendation.hidden = true;
    return;
  }

  preferencesError.hidden = true;
  const recommendations = {
    together: 'אפשר להציע להתבונן יחד בתמונה ולשתף זיכרון קצר. ודאו שהפעילות נעימה ומתאימה לשניכם.',
    quiet: 'אם המטופל מעדיף שקט, כבדו את הבחירה. המלווה יכול לעיין באופן אישי בתוכן שקט.',
    unsure: 'לפני שמציעים פעילות, כדאי לשאול: "מתאים לך שנעשה משהו קטן יחד, או שעדיף לנוח?"'
  };
  recommendationText.textContent = recommendations[selected.value];
  recommendation.hidden = false;
  recommendation.focus();
});

const practiceForm = document.querySelector('#practice-form');
const practiceResult = document.querySelector('#practice-result');
practiceForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const selected = practiceForm.querySelector('input[name="activity"]:checked');
  if (!selected) {
    practiceResult.textContent = 'כדי לבדוק את התשובה, בחרו אפשרות אחת.';
  } else if (selected.value === 'photo') {
    practiceResult.textContent = 'נכון! פעילות משותפת, שקטה ובישיבה מאפשרת גם להפסיק כשמגיע התור.';
  } else {
    practiceResult.textContent = 'לא בדיוק. חשבו על פעילות משותפת שמתאימה לישיבה ולא מפריעה לסביבה. אפשר לנסות שוב.';
  }
  practiceResult.focus();
});

const feedbackForm = document.querySelector('#feedback-form');
const feedbackResult = document.querySelector('#feedback-result');
feedbackForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const usefulness = feedbackForm.querySelector('#usefulness').value;
  const intent = feedbackForm.querySelector('input[name="will-try"]:checked');
  if (!usefulness || !intent) {
    feedbackResult.textContent = 'נא למלא את שתי שאלות החובה לפני הסיום.';
  } else {
    // This prototype does not transmit or persist feedback data.
    feedbackResult.textContent = 'תודה על המשוב! זו גרסת הדגמה, ולכן התשובות אינן נשמרות.';
  }
  feedbackResult.focus();
});
