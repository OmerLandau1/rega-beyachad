from pathlib import Path
p=Path('index.html'); s=p.read_text(encoding='utf-8-sig')
s=s.replace('style.css?v=2','style.css?v=3')
s=s.replace('<li class="nav-item"><a class="nav-link" href="#about">איך זה עובד?</a></li>','<li class="nav-item"><a class="nav-link" href="#home">פתיחה</a></li>')
s=s.replace('href="#onboarding">התאמה אישית','href="#onboarding">בירור והצעות')
s=s.replace('href="#feedback">משוב','href="#feedback">סיום ומשוב')
a=s.index('    <section id="about"'); b=s.index('    <section id="onboarding"',a); s=s[:a]+s[b:]
s=s.replace('<div class="section-heading"><p class="eyebrow">התאמה אישית</p><h2 id="onboarding-title">מה מתאים לכם עכשיו?</h2><p>כדאי קודם לשאול את מי שממתין איתכם מה הוא או היא מעדיפים.</p></div>', '''<div class="section-heading"><p class="eyebrow">בירור רצון המטופל</p><h2 id="onboarding-title">מה מתאים לכם עכשיו?</h2><p>כדאי קודם לשאול את מי שממתין איתכם מה הוא או היא מעדיפים.</p><p>מבררים מה המטופל רוצה כרגע, ולא מניחים שפעילות תמיד תהיה מתאימה.</p></div>
        <div class="choice-panel">''')
s=s.replace('          <button class="btn btn-primary mt-3" type="submit">הצגת הצעות מותאמות</button>\n','').replace('          <p id="preferences-error" class="form-message error-message" role="alert" hidden>יש לבחור תשובה כדי להמשיך.</p>\n','')
s=s.replace('        <div id="recommendation" class="mt-4" hidden>', '''        <div class="activity-guidance" aria-labelledby="activity-guidance-title"><h3 id="activity-guidance-title">בחירת פעילות מתאימה</h3><p>בוחרים פעילות קצרה, שקטה, בישיבה ובלי להפריע לממתינים אחרים.</p></div>
        <div id="recommendation" hidden>''')
s=s.replace('<ol class="ask-steps"><li>שואלים</li><li>מקשיבים</li><li>בוחרים בהתאם</li></ol>', '''<ol class="ask-steps">
              <li><span class="step-number" aria-hidden="true">1</span><div><h4>שואלים</h4><p>מקום להסבר מאושר.</p></div></li>
              <li><span class="step-number" aria-hidden="true">2</span><div><h4>מקשיבים</h4><p>מקום להסבר מאושר.</p></div></li>
              <li><span class="step-number" aria-hidden="true">3</span><div><h4>בוחרים בהתאם</h4><p>מקום להסבר מאושר.</p></div></li>
            </ol>''')
s=s.replace('    <section id="learning"','    <section id="learning"',1)
# Close the shared choice panel before its containing section.
a=s.index('    <section id="learning"'); s=s[:a].rstrip().removesuffix('</section>').rstrip()+'\n      </div>\n    </section>\n\n'+s[a:]
s=s.replace('<div class="container narrow-content">','<div class="container">')
s=s.replace('        <h3 id="case-1-title" tabindex="-1">פעילות משותפת בישיבה</h3>', '''        <div class="case-heading"><img class="case-illustration" src="assets/illustrations/people-shared-activity.png" width="724" height="724" alt="מטופל ומלווה מתבוננים יחד בתמונה" loading="lazy"><h3 id="case-1-title" tabindex="-1">פעילות משותפת בישיבה</h3></div>
        <p>אתם ממתינים יחד. המטופל מעוניין בפעילות משותפת אך מעדיף להישאר בישיבה.</p>''')
s=s.replace('אתם ממתינים יחד. המטופל מעוניין בפעילות משותפת אך מעדיף להישאר בישיבה. מה תציעו?</legend>','מה תציעו?</legend>')
s=s.replace('<p id="practice-result" class="form-message" role="status" aria-live="polite" tabindex="-1"></p>', '''<div id="practice-result" class="practice-feedback" role="status" aria-live="polite" tabindex="-1" hidden><span id="practice-result-symbol" class="feedback-symbol" aria-hidden="true"></span><div><h4 id="practice-result-title"></h4><p id="practice-result-text"></p></div></div>''')
a=s.index('        <article class="practice-slide" aria-labelledby="case-2-title"'); b=s.index('        </div>\n        <div class="carousel-navigation"',a)
s=s[:a]+'''        <article class="practice-slide" aria-labelledby="case-2-title" hidden>
          <div class="case-heading"><img class="case-illustration" src="assets/illustrations/people-quiet-waiting.png" width="724" height="724" alt="מטופלת נחה לצד מלווה שקורא בשקט" loading="lazy"><h3 id="case-2-title" tabindex="-1">המטופל מעדיף שקט</h3></div>
          <p class="placeholder-notice">מציין מקום — מקרה 2 טרם הושלם ואינו נבדק.</p>
          <blockquote class="speech-bubble">[דברי המטופל — להשלמה]</blockquote>
          <fieldset disabled aria-describedby="case-2-note"><legend class="h6">[שאלה לבחירת תגובה אחת — להשלמה]</legend>
            <div class="form-check"><input class="form-check-input" type="radio" name="case-2" id="case-2-a"><label class="form-check-label" for="case-2-a">[תגובה ראשונה — להשלמה]</label></div>
            <div class="form-check"><input class="form-check-input" type="radio" name="case-2" id="case-2-b"><label class="form-check-label" for="case-2-b">[תגובה שנייה — להשלמה]</label></div>
          </fieldset>
          <button class="btn btn-primary mt-3" type="button" disabled>בדיקת תשובה — לא זמינה</button>
          <div class="content-placeholder" id="case-2-note">מקום למשוב מותאם לאחר השלמת התוכן.</div>
        </article>
        <article class="practice-slide" aria-labelledby="case-3-title" hidden>
          <div class="case-heading"><img class="case-illustration" src="assets/illustrations/people-leaving-for-appointment.png" width="724" height="724" alt="מטופלת ומלווה מתארגנות לקראת התור" loading="lazy"><h3 id="case-3-title" tabindex="-1">הפסקת פעילות</h3></div>
          <p class="placeholder-notice">מציין מקום — מקרה 3 טרם הושלם ואינו נבדק.</p>
          <p>[תיאור המקרה — להשלמה]</p>
          <fieldset disabled aria-describedby="case-3-note"><legend class="h6">[שאלה לבחירה מרובה — להשלמה]</legend>
            <p>אפשר לסמן כמה תשובות לאחר השלמת התוכן.</p>
            <div class="form-check"><input class="form-check-input" type="checkbox" id="case-3-a"><label class="form-check-label" for="case-3-a">[אפשרות ראשונה — להשלמה]</label></div>
            <div class="form-check"><input class="form-check-input" type="checkbox" id="case-3-b"><label class="form-check-label" for="case-3-b">[אפשרות שנייה — להשלמה]</label></div>
          </fieldset>
          <button class="btn btn-primary mt-3" type="button" disabled>בדיקת תשובה — לא זמינה</button>
          <div class="content-placeholder" id="case-3-note">מקום למשוב מותאם לאחר השלמת התוכן.</div>
        </article>
'''+s[b:]
s=s.replace('<fieldset class="mb-3"><legend class="h6">האם תנסו', '<fieldset class="mb-3 feedback-intent"><legend class="h6">האם תנסו')
s=s.replace('איתכם?</legend><div class="form-check"><input class="form-check-input" type="radio" name="will-try"', 'איתכם?</legend><div class="feedback-options"><div class="form-check"><input class="form-check-input" type="radio" name="will-try"')
s=s.replace('for="will-try-no">לא</label></div></fieldset>', 'for="will-try-no">לא</label></div></div></fieldset>')
p.write_text(s,encoding='utf-8')
