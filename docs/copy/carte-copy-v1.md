# /carte — copy v1 (approved v1.5)

- **Status:** Approved v1.5, 2026-12-09 (Mauricio, post-launch design 1). v1.5: the Shamanicca WORK line puts the own-project wording first; a LinkedIn row joins the closing contact block after email and “Text me” (URL in `CARTE_CONTACT`, same as the site footer). v1.4 (2026-12-03; O-4 closed, AC-G4 passed): confirm.backAfterSuccess for the post-success back button. v1.3: chips.work becomes a link to the WORK section; the phone row opens a text message. v1.2: Privacy and consent lines are aligned with the approved site copy, FR typography matches the live site, the phone number uses one format, and the newsletter is hidden until phase 5e. Written with Claude, approved by Mauricio. This file is the source the Dev uses for the `carte.*` dictionary keys. If Mauricio edits copy, he edits this file.
- **Variants:** FR = Québec French (vous) · EN = North American English · ES = neutral Latin American Spanish (tú, like the Magneto ES site).
- **BUILD / FIX / CARE lines are not here:** they come from the CMS, as on the home page.

## Typography rules (match the live site's FR-CA copy)

- **Straight apostrophe `'`** in all three languages, as on the rest of the site.
- **FR, Québec usage (as the site already does):** a non-breaking space (U+00A0) before `:` and `!` and inside `« »`; **no space** before `?` and `;`.
- ES uses opening `¿ ¡`.

## Keys

| Key | FR | EN | ES |
|---|---|---|---|
| meta.title | Mauricio Bayuelo · Magneto | Mauricio Bayuelo · Magneto | Mauricio Bayuelo · Magneto |
| meta.description | Fondateur de Magneto, consultation web à Montréal. Enregistrez mon contact et recevez 3 idées concrètes pour votre site. | Founder of Magneto, a Montreal web consultancy. Save my contact and get 3 concrete ideas for your website. | Fundador de Magneto, consultoría web en Montreal. Guarda mi contacto y recibe 3 ideas concretas para tu sitio web. |
| portraitAlt | Mauricio Bayuelo | Mauricio Bayuelo | Mauricio Bayuelo |
| role | Fondateur de Magneto · Montréal | Founder of Magneto · Montréal | Fundador de Magneto · Montreal |
| statement | Stratégie, conception et développement de sites web pour les entreprises de services. | Website strategy, design and development for service businesses. | Estrategia, diseño y desarrollo de sitios web para empresas de servicios. |
| chips.languages | FR · EN · ES | FR · EN · ES | FR · EN · ES |
| chips.work (rendered as an in-page link to the WORK section) | Voir mes réalisations ↓ | See my work ↓ | Ver mis proyectos ↓ |
| saveContact | Enregistrer mon contact | Save my contact | Guardar mi contacto |
| offer.eyebrow | Gratuit · 5 jours ouvrables | Free · 5 business days | Gratis · 5 días hábiles |
| offer.title | 3 idées concrètes pour améliorer votre site. | 3 concrete ideas to improve your website. | 3 ideas concretas para mejorar tu sitio web. |
| offer.noSite | Pas encore de site? Je vous envoie plutôt les éléments essentiels qu'il doit contenir. | No website yet? I'll send you the essentials your first site needs instead. | ¿Aún no tienes sitio web? Te envío los elementos esenciales que debe tener. |
| offer.cta | Recevoir mes idées | Get my ideas | Recibir mis ideas |
| bookCall | Réserver un appel | Book a call | Reservar una llamada |
| services.heading | Ce que je fais | What I do | Lo que hago |
| work.heading | Réalisations | Work | Proyectos |
| work.swipeHint | Glissez → | Swipe → | Desliza → |
| work.listLabel | Réalisations | Work | Proyectos |
| work.seeAll | Voir toutes les réalisations | See all work | Ver todos los proyectos |
| work.imageAlt | Page d'accueil du site {title} | {title} website homepage | Página de inicio del sitio de {title} |
| work.lines.dangel | Site trilingue pour un professionnel du bien-être à Montréal. | A trilingual website for a Montreal wellness professional. | Sitio trilingüe para un profesional del bienestar en Montreal. |
| work.lines.trepied | Site pour un studio de production vidéo montréalais. | A website for a Montreal video production studio. | Sitio para un estudio de producción de video en Montreal. |
| work.lines.shamanicca | Projet Magneto · boutique en ligne et blogue | Magneto project · online shop and blog | Proyecto de Magneto · tienda en línea y blog |
| closing.title | Commençons par en parler. | Let's start with a conversation. | Empecemos por conversar. |
| closing.body | Vous travaillez directement avec moi, de la stratégie jusqu'à la mise en ligne. | You work directly with me, from strategy to launch. | Trabajas directamente conmigo, desde la estrategia hasta el lanzamiento. |
| closing.bookCall | Réserver un appel | Book a call | Reservar una llamada |
| closing.emailAction | Écrire | Email | Escribir |
| closing.phoneDisplay | 514-415-4887 | 514-415-4887 | 514-415-4887 |
| closing.phoneAction | Texto | Text me | Envíame un mensaje |
| closing.linkedinLabel (visible row label; opens in a new tab) | LinkedIn | LinkedIn | LinkedIn |
| closing.linkedinName (accessible name of the LinkedIn row) | Mauricio Bayuelo sur LinkedIn | Mauricio Bayuelo on LinkedIn | Mauricio Bayuelo en LinkedIn |
| closing.vcardLabel | Enregistrer mon contact | Save my contact | Guardar mi contacto |
| closing.vcardAction | vCard | vCard | vCard |
| footer.copyright | © Magneto | © Magneto | © Magneto |
| confirm.statusTitle | Mon contact est prêt | My contact is ready | Mi contacto está listo |
| confirm.statusBody | Sur iPhone, ajoutez-le depuis l'aperçu. Sur Android, ouvrez le fichier téléchargé. | On iPhone, add it from the preview. On Android, open the downloaded file. | En iPhone, agrégalo desde la vista previa. En Android, abre el archivo descargado. |
| confirm.title | Et pendant qu'on y est : 3 idées concrètes pour votre site? | While you're here: want 3 concrete ideas for your website? | Ya que estás aquí: ¿quieres 3 ideas concretas para tu sitio web? |
| confirm.back | Non merci, revenir à la page | No thanks, back to the page | No, gracias, volver a la página |
| confirm.backAfterSuccess | Revenir à la page | Back to the page | Volver a la página |
| form.websiteLabel | Votre site web | Your website | Tu sitio web |
| form.websitePlaceholder | exemple.com | example.com | ejemplo.com |
| form.noSiteLabel | Je n'ai pas encore de site | I don't have a website yet | Aún no tengo sitio web |
| form.emailLabel | Courriel | Email | Correo electrónico |
| form.emailPlaceholder | vous@exemple.com | you@example.com | tu@ejemplo.com |
| form.newsletterLabel | J'aimerais aussi recevoir à l'occasion des courriels de Magneto Web Consulting sur des conseils et des services liés aux sites web. Je peux me désabonner en tout temps. | I'd also like occasional emails from Magneto Web Consulting about website tips and services. I can unsubscribe at any time. | También quiero recibir de vez en cuando correos de Magneto Web Consulting con consejos y servicios para sitios web. Puedo darme de baja en cualquier momento. |
| form.privacyLine | Vos idées vous sont envoyées par courriel. Les demander ne vous abonne pas aux courriels promotionnels. | Your ideas are sent by email. Requesting them does not subscribe you to marketing emails. | Tus ideas se envían por correo electrónico. Pedirlas no te suscribe a correos promocionales. |
| form.privacyLineWithNewsletter (use from phase 5e) | Vos idées vous sont envoyées par courriel. Les demander ne vous abonne pas aux courriels promotionnels; l'infolettre est facultative. | Your ideas are sent by email. Requesting them does not subscribe you to marketing emails; the newsletter is optional. | Tus ideas se envían por correo electrónico. Pedirlas no te suscribe a correos promocionales; el boletín es opcional. |
| form.identificationLine | Magneto Web Consulting · 10-6295, rue Boyer, Montréal (Québec) H2S 2J2 · contact@magnetomarketing.co | Magneto Web Consulting · 10-6295 Boyer Street, Montreal, QC H2S 2J2 · contact@magnetomarketing.co | Magneto Web Consulting · 10-6295 rue Boyer, Montreal, QC H2S 2J2 · contact@magnetomarketing.co |
| form.privacyLinkText | Politique de confidentialité | Privacy policy | Política de privacidad |
| form.submit | Recevoir mes idées | Get my ideas | Recibir mis ideas |
| form.submitting | Envoi en cours… | Sending… | Enviando… |
| form.successTitle | C'est noté, merci ! | Got it, thanks! | ¡Listo, gracias! |
| form.successBody | Vos idées arriveront à {email} d'ici 5 jours ouvrables. | Your ideas will reach {email} within 5 business days. | Tus ideas llegarán a {email} en un plazo de 5 días hábiles. |
| form.errors.website | Entrez l'adresse de votre site (ex. : exemple.com), ou cochez « Je n'ai pas encore de site ». | Enter your website address (e.g. example.com), or tick “I don't have a website yet.” | Escribe la dirección de tu sitio (ej.: ejemplo.com) o marca «Aún no tengo sitio web». |
| form.errors.email | Entrez un courriel valide (ex. : vous@exemple.com). | Enter a valid email (e.g. you@example.com). | Escribe un correo válido (ej.: tu@ejemplo.com). |
| form.errors.generic | L'envoi n'a pas fonctionné. Réessayez, ou écrivez-moi à contact@magnetomarketing.co. | Something went wrong. Try again, or email me at contact@magnetomarketing.co. | No se pudo enviar. Inténtalo de nuevo o escríbeme a contact@magnetomarketing.co. |
| form.errors.network | Pas de connexion. Vérifiez votre réseau et réessayez. | No connection. Check your network and try again. | Sin conexión. Revisa tu red e inténtalo de nuevo. |
| vcard.title | Fondateur | Founder | Fundador |
| vcard.note | Sites web pour les entreprises de services à Montréal · FR · EN · ES | Websites for Montreal service businesses · FR · EN · ES | Sitios web para empresas de servicios en Montreal · FR · EN · ES |

## Notes for the Dev

- **Headings and eyebrows are written in sentence case** ("Ce que je fais", "Gratuit · 5 jours ouvrables"). Make them uppercase with CSS (`text-transform: uppercase`), not in the text: screen readers can spell out uppercase text letter by letter.
- **`confirm.statusBody` intentionally doesn't name the iOS button.** Its label changes with the iOS language and version.

## Open for Mauricio (before final approval)

- [x] FR vous, ES tú — approved for now (Mauricio, 2026-12-03). ES will move to **usted** later; when it does, change every ES key in this file in one pass.
- [x] Trépied is a client (Mauricio, 2026-12-03).
- [x] Privacy and consent lines now reuse the **approved site copy** (Notion “Magneto's Page Copy” EN / FR-CA / ES, lead-magnet download form): the newsletter checkbox wording, the privacy-line pattern and the identification line. Not legal advice.
- [x] **Newsletter hidden until phase 5e** (Mauricio, 2026-12-03). Until then: don't render `form.newsletterLabel` or `form.identificationLine` (the identification line belongs to the consent request), and use `form.privacyLine`. From phase 5e: render both and switch to `form.privacyLineWithNewsletter`.
- [x] **One phone format, `514-415-4887`,** in all three languages (the QA tool treats a space between digit groups as a thousands separator). The `tel:` link is still `+15144154887`.
- [x] **The `#ideas` view uses the same `confirm.title` as `#saved`.** No new key is added.
- [x] **v1.3 (Mauricio, 2026-12-03):** the hero's second chip is now a link to the WORK section, not a list of client names. The phone row opens a text message (`sms:`) instead of a call; the vCard keeps the number as a mobile (CELL) number.
