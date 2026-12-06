/* Textes visibles de KlirProspect. Français par défaut, anglais au choix.
   La clé de t() est la chaîne française affichée. Les valeurs métier
   (codes d'étape, signaux enregistrés, exports) ne passent pas par ici. */
(function () {
  "use strict";
  var KEY = "klir.lang";
  var PAIRS = [
  [
    "Tableau de bord",
    "Dashboard"
  ],
  [
    "Prospection",
    "Prospecting"
  ],
  [
    "Nouvelle recherche",
    "New search"
  ],
  [
    "Historique",
    "History"
  ],
  [
    "Prospects",
    "Prospects"
  ],
  [
    "Radar de prospects",
    "Prospect radar"
  ],
  [
    "Listes intelligentes",
    "Smart lists"
  ],
  [
    "Client idéal",
    "Ideal customer"
  ],
  [
    "Profil client idéal",
    "Ideal customer profile"
  ],
  [
    "CRM",
    "CRM"
  ],
  [
    "Entreprises",
    "Companies"
  ],
  [
    "Contacts",
    "Contacts"
  ],
  [
    "Pistes",
    "Leads"
  ],
  [
    "Affaires",
    "Deals"
  ],
  [
    "Activités",
    "Activities"
  ],
  [
    "Klir IA",
    "Klir AI"
  ],
  [
    "Assistant IA",
    "AI assistant"
  ],
  [
    "Copilote commercial",
    "Sales copilot"
  ],
  [
    "Relances",
    "Outreach"
  ],
  [
    "Messages",
    "Messages"
  ],
  [
    "Campagnes",
    "Campaigns"
  ],
  [
    "Klir Web IA",
    "Klir Web AI"
  ],
  [
    "Projets",
    "Projects"
  ],
  [
    "Audits",
    "Audits"
  ],
  [
    "Propositions",
    "Proposals"
  ],
  [
    "Modèles",
    "Templates"
  ],
  [
    "Dossiers",
    "Files"
  ],
  [
    "Mon compte",
    "My account"
  ],
  [
    "Session locale",
    "Local session"
  ],
  [
    "Abonnement",
    "Subscription"
  ],
  [
    "Tarifs",
    "Pricing"
  ],
  [
    "Analytique",
    "Analytics"
  ],
  [
    "Réglages",
    "Settings"
  ],
  [
    "Outils",
    "Tools"
  ],
  [
    "Importation",
    "Import"
  ],
  [
    "Administration",
    "Administration"
  ],
  [
    "Mon profil",
    "My profile"
  ],
  [
    "Site",
    "Site"
  ],
  [
    "Se déconnecter",
    "Sign out"
  ],
  [
    "Demander à Klir",
    "Ask Klir"
  ],
  [
    "Langue",
    "Language"
  ],
  [
    "Menu",
    "Menu"
  ],
  [
    "Notifications",
    "Notifications"
  ],
  [
    "Connexion",
    "Sign in"
  ],
  [
    "Inscription",
    "Sign up"
  ],
  [
    "Démo",
    "Demo"
  ],
  [
    "Accueil",
    "Home"
  ],
  [
    "Guide",
    "Guide"
  ],
  [
    "Offre",
    "Offer"
  ],
  [
    "Version",
    "Version"
  ],
  [
    "Retour",
    "Back"
  ],
  [
    "← Retour",
    "← Back"
  ],
  [
    "Fermer",
    "Close"
  ],
  [
    "Enregistrer",
    "Save"
  ],
  [
    "Annuler",
    "Cancel"
  ],
  [
    "Supprimer",
    "Delete"
  ],
  [
    "Ajouter",
    "Add"
  ],
  [
    "Créer",
    "Create"
  ],
  [
    "Ouvrir",
    "Open"
  ],
  [
    "Voir",
    "View"
  ],
  [
    "Rechercher",
    "Search"
  ],
  [
    "Envoyer",
    "Send"
  ],
  [
    "Analyser",
    "Analyze"
  ],
  [
    "Relancer",
    "Run again"
  ],
  [
    "Fusionner",
    "Merge"
  ],
  [
    "Archiver",
    "Archive"
  ],
  [
    "Approuver",
    "Approve"
  ],
  [
    "Rejeter",
    "Reject"
  ],
  [
    "Partager",
    "Share"
  ],
  [
    "Planifier",
    "Schedule"
  ],
  [
    "Journaliser",
    "Log"
  ],
  [
    "Générer",
    "Generate"
  ],
  [
    "Exécuter",
    "Run"
  ],
  [
    "Ignorer",
    "Dismiss"
  ],
  [
    "Copier",
    "Copy"
  ],
  [
    "Restaurer",
    "Restore"
  ],
  [
    "Appliquer",
    "Apply"
  ],
  [
    "Acheter",
    "Buy"
  ],
  [
    "Confiance",
    "Confidence"
  ],
  [
    "Collecte",
    "Collected"
  ],
  [
    "Intent",
    "Intent"
  ],
  [
    "Signaux",
    "Signals"
  ],
  [
    "Étape",
    "Stage"
  ],
  [
    "Note",
    "Note"
  ],
  [
    "Notes",
    "Notes"
  ],
  [
    "Ville",
    "City"
  ],
  [
    "Secteur",
    "Sector"
  ],
  [
    "Taille",
    "Size"
  ],
  [
    "Zone",
    "Area"
  ],
  [
    "Industrie",
    "Industry"
  ],
  [
    "Entreprise",
    "Company"
  ],
  [
    "Fiche",
    "Record"
  ],
  [
    "Total",
    "Total"
  ],
  [
    "Solde",
    "Balance"
  ],
  [
    "Forfait",
    "Plan"
  ],
  [
    "Recherche",
    "Search"
  ],
  [
    "Fréquence",
    "Frequency"
  ],
  [
    "Quotidienne",
    "Daily"
  ],
  [
    "Hebdomadaire",
    "Weekly"
  ],
  [
    "Description",
    "Description"
  ],
  [
    "Méthode",
    "Method"
  ],
  [
    "Route",
    "Route"
  ],
  [
    "Endpoints",
    "Endpoints"
  ],
  [
    "Organisation",
    "Organization"
  ],
  [
    "Utilisateur",
    "User"
  ],
  [
    "Jobs",
    "Jobs"
  ],
  [
    "Sélection",
    "Selection"
  ],
  [
    "Priorité :",
    "Priority:"
  ],
  [
    "Tri",
    "Sort"
  ],
  [
    "Compte :",
    "Account:"
  ],
  [
    "Source :",
    "Source:"
  ],
  [
    "Canal",
    "Channel"
  ],
  [
    "Email",
    "Email"
  ],
  [
    "Appel",
    "Call"
  ],
  [
    "SMS",
    "SMS"
  ],
  [
    "LinkedIn",
    "LinkedIn"
  ],
  [
    "Réunion",
    "Meeting"
  ],
  [
    "Services",
    "Services"
  ],
  [
    "Contact",
    "Contact"
  ],
  [
    "Avis",
    "Reviews"
  ],
  [
    "Réalisations",
    "Work"
  ],
  [
    "Aperçu",
    "Preview"
  ],
  [
    "Preview",
    "Preview"
  ],
  [
    "Workflow",
    "Workflow"
  ],
  [
    "Sections",
    "Sections"
  ],
  [
    "Versions",
    "Versions"
  ],
  [
    "Style",
    "Style"
  ],
  [
    "Package",
    "Package"
  ],
  [
    "Pages :",
    "Pages:"
  ],
  [
    "Police",
    "Font"
  ],
  [
    "Desktop",
    "Desktop"
  ],
  [
    "Mobile",
    "Mobile"
  ],
  [
    "HTTPS",
    "HTTPS"
  ],
  [
    "DNS",
    "DNS"
  ],
  [
    "GET",
    "GET"
  ],
  [
    "POST",
    "POST"
  ],
  [
    "Opp",
    "Opp"
  ],
  [
    "Q/R",
    "Q/R"
  ],
  [
    "COMPTE",
    "ACCOUNT"
  ],
  [
    "CET APPAREIL",
    "THIS DEVICE"
  ],
  [
    "Draft",
    "Draft"
  ],
  [
    "Haut",
    "Top"
  ],
  [
    "Bas",
    "Bottom"
  ],
  [
    "Avant",
    "Before"
  ],
  [
    "Après",
    "After"
  ],
  [
    "Edit",
    "Edit"
  ],
  [
    "View",
    "View"
  ],
  [
    "Approve",
    "Approve"
  ],
  [
    "Aller au contenu",
    "Skip to content"
  ],
  [
    "JavaScript est requis pour cette démonstration.",
    "JavaScript is required for this demo."
  ],
  [
    "Klir Prospect — Prospection assistée",
    "Klir Prospect — Assisted prospecting"
  ],
  [
    "KlirProspect aide les petites agences et les entreprises de services à rechercher des entreprises locales et organiser leurs suivis. Pilote en préparation.",
    "KlirProspect helps small agencies and service businesses search for local companies and organize their follow-ups. Pilot in preparation."
  ],
  [
    "Recherchez des entreprises locales, sélectionnez les fiches utiles et préparez vos suivis. Démonstration disponible, pilote payant en préparation.",
    "Search for local companies, select the useful records and prepare your follow-ups. Demo available, paid pilot in preparation."
  ],
  [
    "Navigation principale",
    "Main navigation"
  ],
  [
    "Période de facturation",
    "Billing period"
  ],
  [
    "Fermer votre session sur cet appareil",
    "Sign out on this device"
  ],
  [
    "Voir mon profil",
    "View my profile"
  ],
  [
    "Compte connecté",
    "Signed-in account"
  ],
  [
    "Session de compte connectée.",
    "Signed-in account session."
  ],
  [
    "Démonstration locale. Cette session n’interroge pas OpenStreetMap.",
    "Local demo. This session does not query OpenStreetMap."
  ],
  [
    "Crédits",
    "Credits"
  ],
  [
    "Crédits : recherche 5 + 1 par 10 résultats demandés, seulement si la collecte est complète et contient des fiches. Enrichissement 2, message IA 1. L'export ne débite pas de crédit. Forfaits et packs : menu Abonnement.",
    "Credits: search 5 + 1 per 10 requested results, only if collection is complete and contains records. Enrichment 2, AI message 1. Export does not use a credit. Plans and packs: Subscription menu."
  ],
  [
    "Que voulez-vous faire ?",
    "What do you want to do?"
  ],
  [
    "Chargement…",
    "Loading…"
  ],
  [
    "Chargement de l'historique…",
    "Loading history…"
  ],
  [
    "by Klirline",
    "by Klirline"
  ],
  [
    "Ask Klir AI",
    "Ask Klir"
  ],
  [
    "Ask Klir AI...",
    "Ask Klir…"
  ],
  [
    "New Search",
    "New search"
  ],
  [
    "Dashboard",
    "Dashboard"
  ],
  [
    "Prospect Radar",
    "Prospect radar"
  ],
  [
    "Smart Lists",
    "Smart lists"
  ],
  [
    "ICP Builder",
    "Ideal customer profile"
  ],
  [
    "Companies",
    "Companies"
  ],
  [
    "Leads",
    "Leads"
  ],
  [
    "Deals",
    "Deals"
  ],
  [
    "Activities",
    "Activities"
  ],
  [
    "AI Assistant",
    "AI assistant"
  ],
  [
    "Sales Copilot",
    "Sales copilot"
  ],
  [
    "Campaigns",
    "Campaigns"
  ],
  [
    "Projects",
    "Projects"
  ],
  [
    "Proposals",
    "Proposals"
  ],
  [
    "Templates",
    "Templates"
  ],
  [
    "Analytics",
    "Analytics"
  ],
  [
    "Settings",
    "Settings"
  ],
  [
    "Import",
    "Import"
  ],
  [
    "Démonstration locale",
    "Local demo"
  ],
  [
    "Les données restent limitées à cet onglet.",
    "Data stays limited to this tab."
  ],
  [
    "Créer un compte vérifié",
    "Create a verified account"
  ],
  [
    "Effacer et quitter",
    "Clear and leave"
  ],
  [
    "Nom affiché",
    "Display name"
  ],
  [
    "Les recherches, prospects et données CRM de ce compte sont enregistrés. Connectez-vous avec le même compte sur un autre ordinateur pour retrouver les mêmes informations.",
    "Searches, prospects and CRM data for this account are saved. Sign in with the same account on another computer to find the same information."
  ],
  [
    "Resynchroniser mes données",
    "Resync my data"
  ],
  [
    "Resynchronisation…",
    "Resyncing…"
  ],
  [
    "Supprimer définitivement le compte",
    "Permanently delete the account"
  ],
  [
    "Le mot de passe est redemandé, les sessions sont révoquées, puis le compte Auth, son profil et ses données sont supprimés.",
    "Your password is requested again, sessions are revoked, then the Auth account, its profile and its data are deleted."
  ],
  [
    "Mot de passe actuel",
    "Current password"
  ],
  [
    "Écrivez SUPPRIMER",
    "Type SUPPRIMER"
  ],
  [
    "Supprimer mon compte",
    "Delete my account"
  ],
  [
    "Recherchez des restaurants et des cafés, puis organisez vos suivis.",
    "Search for restaurants and cafés, then organize your follow-ups."
  ],
  [
    "Recherchez des entreprises locales et organisez vos suivis.",
    "Search for local companies and organize your follow-ups."
  ],
  [
    "Voir l'interface sans recherche",
    "View the interface without a search"
  ],
  [
    "Lire les limites",
    "Read the limits"
  ],
  [
    "La démonstration n'interroge pas Overture • Session limitée à cet onglet",
    "The demo does not query Overture • Session limited to this tab"
  ],
  [
    "La démonstration n'interroge aucune source • Session limitée à cet onglet",
    "The demo does not query any source • Session limited to this tab"
  ],
  [
    "Périmètre du pilote",
    "Pilot scope"
  ],
  [
    "Maximum 40 fiches par recherche. Un champ vide reste vide. Aucun nom, téléphone ou courriel n'est inventé.",
    "Maximum 40 records per search. An empty field stays empty. No name, phone or email is invented."
  ],
  [
    "Un score n'est pas une vérification",
    "A score is not a verification"
  ],
  [
    "Une mention « à revoir » ou « non vérifiée » n'établit ni la taille, ni l'indépendance, ni un besoin commercial.",
    "A “to review” or “not verified” note establishes neither size, nor independence, nor a commercial need."
  ],
  [
    "Gardez une liste de travail",
    "Keep a working list"
  ],
  [
    "Ajoutez les fiches au CRM avec une note et une prochaine action. Cela ne contacte aucune entreprise.",
    "Add records to the CRM with a note and a next action. This does not contact any company."
  ],
  [
    "Préparez, n'envoyez pas",
    "Prepare, do not send"
  ],
  [
    "Aucun courriel commercial n'est envoyé pendant cet essai.",
    "No commercial email is sent during this trial."
  ],
  [
    "Achat fermé",
    "Purchasing closed"
  ],
  [
    "Préparer la première recherche",
    "Prepare the first search"
  ],
  [
    "Le guide décrit le segment, les trois cercles et l'enregistrement. Le pilote payant n'est pas ouvert.",
    "The guide describes the segment, the three circles and saving. The paid pilot is not open."
  ],
  [
    "Lire le guide de l'essai",
    "Read the trial guide"
  ],
  [
    "Offre et données",
    "Offer and data"
  ],
  [
    "Repérez des entreprises",
    "Find companies"
  ],
  [
    "Priorisez sans confondre le score",
    "Prioritize without mistaking the score"
  ],
  [
    "Un score aide à examiner une fiche. Il ne prouve pas un recrutement, une expansion ou une vérification du contact.",
    "A score helps you review a record. It does not prove hiring, expansion or that a contact was verified."
  ],
  [
    "Ajoutez les fiches à un pipeline local. Cela ne contacte aucune entreprise.",
    "Add records to a local pipeline. This does not contact any company."
  ],
  [
    "Un brouillon de message reste dans l'application. Aucun courriel commercial n'est envoyé.",
    "A message draft stays in the application. No commercial email is sent."
  ],
  [
    "Pilote commercial",
    "Commercial pilot"
  ],
  [
    "Préparer votre première utilisation",
    "Prepare your first use"
  ],
  [
    "Lire le guide de démarrage",
    "Read the getting-started guide"
  ],
  [
    "Essai gratuit accompagné — 15 minutes",
    "Guided free trial — 15 minutes"
  ],
  [
    "Cinq utilisateurs, achat fermé. Restaurants et cafés accueillant du public, restauration rapide comprise. Ni taille, ni indépendance, ni besoin commercial établis.",
    "Five users, purchasing closed. Restaurants and cafés open to the public, including fast food. Size, independence and commercial need are not established."
  ],
  [
    "Trois cercles de 2,2 km seulement : Montréal (45.5017, −73.5673), Laval (45.6066, −73.7124), Québec (46.8139, −71.2080). Source Overture 2026-10-21.0 ; pas les villes entières.",
    "Three 2.2 km circles only: Montreal (45.5017, −73.5673), Laval (45.6066, −73.7124), Quebec City (46.8139, −71.2080). Overture source 2026-10-21.0; not the whole cities."
  ],
  [
    "Connectez-vous à votre propre compte Test, puis demandez 10 restaurants dans une des trois zones.",
    "Sign in to your own Test account, then request 10 restaurants in one of the three areas."
  ],
  [
    "Lisez « à revoir » ou « non vérifiée » avant de sélectionner jusqu’à trois candidats. Champs vides et absence d’annotation ne constituent pas une preuve.",
    "Read “to review” or “not verified” before selecting up to three candidates. Empty fields and a missing note are not proof."
  ],
  [
    "Ajoutez au CRM une note et une prochaine action documentaire. Rechargez pour vérifier l’enregistrement.",
    "Add a note and a documentary next action to the CRM. Reload to check that it was saved."
  ],
  [
    "Exportez le suivi CSV et retrouvez l’annotation, la provenance et votre note.",
    "Export the CSV follow-up and find the note, the provenance and your comment."
  ],
  [
    "Expliquez les difficultés rencontrées et si vous souhaiteriez réutiliser l’outil.",
    "Explain the difficulties you met and whether you would use the tool again."
  ],
  [
    "Récupération des résultats par reçu : 90 jours ; reçus conservés. Les notes et suivis du compte ne sont pas effacés par un changement de catalogue.",
    "Result recovery by receipt: 90 days; receipts are kept. Account notes and follow-ups are not erased by a catalog change."
  ],
  [
    "Commencer avec l’accompagnant",
    "Start with the guide"
  ],
  [
    "Première recherche et premier prospect enregistré",
    "First search and first saved prospect"
  ],
  [
    "La démonstration présente une interface vide et ne lance aucune recherche réelle. Pour rechercher, vous devez utiliser un compte autorisé dans le pilote de test.",
    "The demo shows an empty interface and does not run a real search. To search, you must use an account authorized in the test pilot."
  ],
  [
    "Définir la recherche",
    "Define the search"
  ],
  [
    "Vérifier les paramètres et les crédits",
    "Check the parameters and credits"
  ],
  [
    "Examiner les résultats",
    "Review the results"
  ],
  [
    "Enregistrer et organiser",
    "Save and organize"
  ],
  [
    "Préparer un suivi",
    "Prepare a follow-up"
  ],
  [
    "Exporter et retrouver le travail",
    "Export and find the work again"
  ],
  [
    "Données et limites",
    "Data and limits"
  ],
  [
    "Forfaits et support",
    "Plans and support"
  ],
  [
    "Explorer la démonstration",
    "Explore the demo"
  ],
  [
    "Lire les règles des crédits",
    "Read the credit rules"
  ],
  [
    "Offre, crédits et données",
    "Offer, credits and data"
  ],
  [
    "Prix d'une recherche",
    "Price of a search"
  ],
  [
    "Limites d'usage",
    "Usage limits"
  ],
  [
    "Ce qui reste inconnu",
    "What stays unknown"
  ],
  [
    "Répétition",
    "Repeat"
  ],
  [
    "Un double envoi de la même action de recherche ou de radar ne débite pas une seconde fois. Une nouvelle recherche, même avec le même texte, est une nouvelle action.",
    "Sending the same search or radar action twice does not charge a second time. A new search, even with the same text, is a new action."
  ],
  [
    "Pilote",
    "Pilot"
  ],
  [
    "Paiement et support",
    "Payment and support"
  ],
  [
    "Version servie",
    "Served version"
  ],
  [
    "Lecture de la version…",
    "Reading the version…"
  ],
  [
    "Sans carte de crédit.",
    "No credit card."
  ],
  [
    "Confidentialité",
    "Privacy"
  ],
  [
    "Installer l’application",
    "Install the app"
  ],
  [
    "Les comptes ne sont pas encore disponibles sur cette version. Vous pouvez explorer la démonstration sans recherche réelle.",
    "Accounts are not available in this version yet. You can explore the demo without a real search."
  ],
  [
    "Déjà inscrit ?",
    "Already registered?"
  ],
  [
    "Créer un compte",
    "Create an account"
  ],
  [
    "Créer mon compte",
    "Create my account"
  ],
  [
    "E-mail",
    "Email"
  ],
  [
    "Mot de passe",
    "Password"
  ],
  [
    "Renvoyer l’e-mail de vérification",
    "Resend the verification email"
  ],
  [
    "Mot de passe oublié ?",
    "Forgot password?"
  ],
  [
    "Mot de passe oublié",
    "Forgot password"
  ],
  [
    "Si le compte existe, un lien de récupération sera envoyé.",
    "If the account exists, a recovery link will be sent."
  ],
  [
    "Ouvrez le lien reçu par courriel (seul le plus récent fonctionne), puis choisissez un nouveau mot de passe dans l’application. Ne partagez jamais ce lien.",
    "Open the link you receive by email (only the most recent one works), then choose a new password in the application. Never share this link."
  ],
  [
    "Envoyer le lien",
    "Send the link"
  ],
  [
    "Session de récupération requise",
    "Recovery session required"
  ],
  [
    "Se connecter",
    "Sign in"
  ],
  [
    "Demander un lien",
    "Request a link"
  ],
  [
    "Nouveau mot de passe",
    "New password"
  ],
  [
    "Mot de passe (12 caractères minimum)",
    "Password (12 characters minimum)"
  ],
  [
    "Mettre à jour",
    "Update"
  ],
  [
    "Lien non valide",
    "Invalid link"
  ],
  [
    "Demander un nouveau lien",
    "Request a new link"
  ],
  [
    "Retour à la connexion",
    "Back to sign-in"
  ],
  [
    "Supabase non configuré",
    "Supabase is not configured"
  ],
  [
    "Le lien ne peut pas être validé tant que les variables publiques de build sont absentes.",
    "The link cannot be validated while the public build variables are missing."
  ],
  [
    "Essayer la démo",
    "Try the demo"
  ],
  [
    "Lien invalide",
    "Invalid link"
  ],
  [
    "Ce lien est absent ou déjà utilisé.",
    "This link is missing or already used."
  ],
  [
    "Le lien a été retiré de l’adresse. Cliquez pour terminer, afin qu’un préchargement de messagerie ne consomme pas le jeton.",
    "The link was removed from the address. Click to finish, so a mail prefetch does not consume the token."
  ],
  [
    "Bienvenue — configurons Klir Prospect",
    "Welcome — let’s set up Klir Prospect"
  ],
  [
    "Nom de l'entreprise",
    "Company name"
  ],
  [
    "Localisation",
    "Location"
  ],
  [
    "Que vendez-vous ?",
    "What do you sell?"
  ],
  [
    "Créer ma première recherche →",
    "Create my first search →"
  ],
  [
    "Continuer vers Stripe Checkout (mode test)",
    "Continue to Stripe Checkout (test mode)"
  ],
  [
    "Paiement de démonstration indisponible",
    "Demo payment unavailable"
  ],
  [
    "Offre régionale, crédits et données",
    "Regional offer, credits and data"
  ],
  [
    "Achat fermé hors prévisualisation de test. Le pilote accompagné reste en préparation ; les crédits affichés sont des unités de test.",
    "Purchasing is closed outside the test preview. The guided pilot is still being prepared; the credits shown are test units."
  ],
  [
    "Pilote accompagné — démonstration",
    "Guided pilot — demo"
  ],
  [
    "Connectez-vous",
    "Sign in"
  ],
  [
    "Source et couverture",
    "Source and coverage"
  ],
  [
    "Crédits et limites actuels",
    "Current credits and limits"
  ],
  [
    "Services et conditions",
    "Services and terms"
  ],
  [
    "Guide de l'essai",
    "Trial guide"
  ],
  [
    "Vérifier la connexion serveur",
    "Check the server connection"
  ],
  [
    "Lancer un cycle",
    "Run a cycle"
  ],
  [
    "Connexion serveur",
    "Server connection"
  ],
  [
    "Contrôle de la session actuelle vers le runner de Test. Il ne lance pas de recherche, n’active pas le moteur et ne débite aucun crédit.",
    "Check of the current session against the Test runner. It does not start a search, does not turn the engine on and does not debit any credit."
  ],
  [
    "Recherche régionale Overture",
    "Regional Overture search"
  ],
  [
    "Restaurants et cafés dans les trois cercles de 2,2 km de Montréal, Laval et Québec. Maximum 40 fiches ; annotations, provenances et licences conservées. Achat fermé.",
    "Restaurants and cafés in the three 2.2 km circles of Montreal, Laval and Quebec City. Maximum 40 records; notes, provenance and licenses are kept. Purchasing closed."
  ],
  [
    "Données de session",
    "Session data"
  ],
  [
    "Conservées uniquement dans cet onglet. Aucune donnée personnelle n'est écrite dans localStorage.",
    "Kept only in this tab. No personal data is written to localStorage."
  ],
  [
    "Effacer cette session",
    "Clear this session"
  ],
  [
    "Mon ICP — client idéal",
    "My ICP — ideal customer"
  ],
  [
    "Sans secteur précis, les recherches couvrent tous les domaines. L'ICP sert au Radar et aux Smart Lists.",
    "Without a specific sector, searches cover every field. The ICP is used by Radar and Smart Lists."
  ],
  [
    "Tous les secteurs",
    "All sectors"
  ],
  [
    "Budget potentiel",
    "Potential budget"
  ],
  [
    "Services / besoin",
    "Services / need"
  ],
  [
    "Signaux recherchés",
    "Signals sought"
  ],
  [
    "Enregistrer mon ICP",
    "Save my ICP"
  ],
  [
    "Construire une recherche depuis mon ICP",
    "Build a search from my ICP"
  ],
  [
    "Surveillance",
    "Watch"
  ],
  [
    "Lancer le scan Radar (5 crédits)",
    "Run the Radar scan (5 credits)"
  ],
  [
    "Configuration du Radar",
    "Radar settings"
  ],
  [
    "Pourquoi ce prospect ?",
    "Why this prospect?"
  ],
  [
    "Action recommandée :",
    "Recommended action:"
  ],
  [
    "Ajouter au CRM",
    "Add to CRM"
  ],
  [
    "Aucune opportunité pour l'instant. Lancez un scan.",
    "No opportunity yet. Run a scan."
  ],
  [
    "Listes dynamiques recalculées à chaque visite à partir de vos filtres.",
    "Dynamic lists recalculated on each visit from your filters."
  ],
  [
    "Liste personnalisée",
    "Custom list"
  ],
  [
    "Pertinence min",
    "Minimum relevance"
  ],
  [
    "Qualité min",
    "Minimum quality"
  ],
  [
    "(tous)",
    "(all)"
  ],
  [
    "(toutes)",
    "(all)"
  ],
  [
    "Créer ma liste",
    "Create my list"
  ],
  [
    "Import de listes",
    "List import"
  ],
  [
    "Fichier CSV",
    "CSV file"
  ],
  [
    "API & Webhooks (locale)",
    "API & webhooks (local)"
  ],
  [
    "Simulation locale : mêmes contrats que la future API publique. Clé requise pour tester.",
    "Local simulation: the same contracts as the future public API. A key is required to test."
  ],
  [
    "Clé API",
    "API key"
  ],
  [
    "lancer une recherche",
    "start a search"
  ],
  [
    "lister prospects",
    "list prospects"
  ],
  [
    "ajouter au CRM",
    "add to CRM"
  ],
  [
    "créer campagne",
    "create a campaign"
  ],
  [
    "Console de test",
    "Test console"
  ],
  [
    "GET recherches",
    "GET searches"
  ],
  [
    "GET opportunités",
    "GET opportunities"
  ],
  [
    "Webhooks (événements futurs)",
    "Webhooks (future events)"
  ],
  [
    "Rien.",
    "Nothing."
  ],
  [
    "Bonjour",
    "Hello"
  ],
  [
    "Découvrez le parcours KlirProspect",
    "See how KlirProspect works"
  ],
  [
    "Cette démonstration montre une interface vide. Elle ne contient aucun prospect réel et ne lance aucune recherche OpenStreetMap.",
    "This demo shows an empty interface. It contains no real prospect and does not run an OpenStreetMap search."
  ],
  [
    "Ouvrez",
    "Open"
  ],
  [
    "Consulter les limites et les règles de crédits",
    "See the limits and credit rules"
  ],
  [
    "Voici vos opportunités commerciales.",
    "Here are your commercial opportunities."
  ],
  [
    "Opportunités détectées",
    "Detected opportunities"
  ],
  [
    "Voir les opportunités →",
    "See opportunities →"
  ],
  [
    "Aucune opportunité. Lancez le",
    "No opportunity. Run the"
  ],
  [
    "Radar",
    "Radar"
  ],
  [
    "Votre ICP",
    "Your ICP"
  ],
  [
    "Trouver des prospects",
    "Find prospects"
  ],
  [
    "Non défini.",
    "Not defined."
  ],
  [
    "Construire mon ICP",
    "Build my ICP"
  ],
  [
    "« Que dois-je faire aujourd'hui ? »",
    "“What should I do today?”"
  ],
  [
    "Analyser mon pipeline",
    "Analyze my pipeline"
  ],
  [
    "Ouvrir Copilot",
    "Open Copilot"
  ],
  [
    "Activité récente",
    "Recent activity"
  ],
  [
    "Aucune activité.",
    "No activity."
  ],
  [
    "Que recherchez-vous ?",
    "What are you looking for?"
  ],
  [
    "Guide de l’essai gratuit accompagné",
    "Guided free-trial guide"
  ],
  [
    "Trouver mes prospects",
    "Find my prospects"
  ],
  [
    "Recherche avancée",
    "Advanced search"
  ],
  [
    "La démonstration permet de régler les paramètres. Connectez-vous à un compte du pilote pour lancer une recherche réelle.",
    "The demo lets you set the parameters. Sign in to a pilot account to run a real search."
  ],
  [
    "Restaurants et cafés",
    "Restaurants and cafés"
  ],
  [
    "Quantité maximale",
    "Maximum quantity"
  ],
  [
    "Non renseigné",
    "Not provided"
  ],
  [
    "Rayon fixe autour du centre",
    "Fixed radius around the center"
  ],
  [
    "Emprise de l'île de Montréal",
    "Montreal Island extent"
  ],
  [
    "Présence numérique (Website Intelligence)",
    "Web presence (Website Intelligence)"
  ],
  [
    "Historique des recherches",
    "Search history"
  ],
  [
    "Aucune recherche enregistrée sur ce compte. Lancez-en une via",
    "No search is saved on this account. Start one from"
  ],
  [
    "Recherche introuvable.",
    "Search not found."
  ],
  [
    "Pilote Overture — candidats à vérifier",
    "Overture pilot — candidates to verify"
  ],
  [
    "Collecte partielle, non exhaustive.",
    "Partial collection, not exhaustive."
  ],
  [
    "L'emprise de l'île de Montréal s'applique seulement à Montréal. Cette recherche a conservé le rayon fixe de la ville choisie.",
    "The Montreal Island extent applies only to Montreal. This search kept the fixed radius of the chosen city."
  ],
  [
    "Tout sélectionner",
    "Select all"
  ],
  [
    "Ajouter au CRM (",
    "Add to CRM ("
  ],
  [
    "CSV UTF-8 uniquement — importable dans un tableur ; aucun fichier Excel natif proposé.",
    "UTF-8 CSV only — can be imported into a spreadsheet; no native Excel file is offered."
  ],
  [
    "Créer campagne",
    "Create campaign"
  ],
  [
    "Messages IA",
    "AI messages"
  ],
  [
    "Enrichir (waterfall)",
    "Enrich (waterfall)"
  ],
  [
    "Check Websites",
    "Check websites"
  ],
  [
    "Trouver les courriels (sélection, 25 max)",
    "Find emails (selection, 25 max)"
  ],
  [
    "Courriels publics",
    "Public emails"
  ],
  [
    "Website Intelligence : cliquez sur « Check Websites » pour vérifier les domaines (cache 24h, max 100/batch).",
    "Website Intelligence: click “Check websites” to verify domains (24 h cache, max 100/batch)."
  ],
  [
    "Opportunity Score",
    "Opportunity score"
  ],
  [
    "ICP Score",
    "ICP score"
  ],
  [
    "Need Score",
    "Need score"
  ],
  [
    "Signal Score",
    "Signal score"
  ],
  [
    "Data Quality",
    "Data quality"
  ],
  [
    "Relevance",
    "Relevance"
  ],
  [
    "Confidence",
    "Confidence"
  ],
  [
    "Opportunités web seulement",
    "Web opportunities only"
  ],
  [
    "Entreprise / Site",
    "Company / site"
  ],
  [
    "Tél pro",
    "Business phone"
  ],
  [
    "Email pro",
    "Business email"
  ],
  [
    "Website",
    "Website"
  ],
  [
    "Opportunity",
    "Opportunity"
  ],
  [
    "Source / Collecte",
    "Source / collected"
  ],
  [
    "Trouver le courriel",
    "Find the email"
  ],
  [
    "Aucun courriel public",
    "No public email"
  ],
  [
    "1 crédit si un courriel est trouvé, sinon gratuit",
    "1 credit if an email is found, otherwise free"
  ],
  [
    "Recherche en file serveur…",
    "Search queued on the server…"
  ],
  [
    "Le serveur réserve, exécute et règle les crédits. Vous pouvez recharger la page : la recherche continue côté serveur et son résultat sera récupéré, sans nouveau débit.",
    "The server reserves, runs and settles credits. You can reload the page: the search continues on the server and its result will be retrieved, without a new charge."
  ],
  [
    "Recherche non lancée ou non terminée",
    "Search not started or not finished"
  ],
  [
    "Voir les Tarifs",
    "See pricing"
  ],
  [
    "Recherche terminée, aucun résultat",
    "Search finished, no results"
  ],
  [
    "Recherche interrompue",
    "Search interrupted"
  ],
  [
    "Recherche indisponible",
    "Search unavailable"
  ],
  [
    "La file de recherche serveur n'est pas branchée. Aucun crédit n'est réservé.",
    "The server search queue is not connected. No credit is reserved."
  ],
  [
    "Inconnue — aucun filtre",
    "Unknown — no filter"
  ],
  [
    "Cercle de 2 200 m uniquement",
    "2,200 m circle only"
  ],
  [
    "Aucun.",
    "None."
  ],
  [
    "Location",
    "Location"
  ],
  [
    "Quantity",
    "Quantity"
  ],
  [
    "CRM — Leads",
    "CRM — Leads"
  ],
  [
    "Exporter les suivis CRM CSV",
    "Export CRM follow-ups CSV"
  ],
  [
    "CRM — Companies",
    "CRM — Companies"
  ],
  [
    "Voir leads",
    "View leads"
  ],
  [
    "Aucune entreprise. Ajoutez des prospects au CRM depuis les résultats.",
    "No company. Add prospects to the CRM from the results."
  ],
  [
    "CRM — Contacts publics",
    "CRM — Public contacts"
  ],
  [
    "publics/professionnels uniquement",
    "public/professional only"
  ],
  [
    "(source : fiches prospects). Ajout manuel possible.",
    "(source: prospect records). Manual add is possible."
  ],
  [
    "Ajouter un contact",
    "Add a contact"
  ],
  [
    "Aucun contact.",
    "No contact."
  ],
  [
    "CRM — Deals",
    "CRM — Deals"
  ],
  [
    "Aucun deal. Créez-en un depuis un lead (bouton +).",
    "No deal. Create one from a lead (+ button)."
  ],
  [
    "CRM — Activités",
    "CRM — Activities"
  ],
  [
    "Que dois-je faire ensuite ?",
    "What should I do next?"
  ],
  [
    "Chaque message exige une",
    "Each message requires a"
  ],
  [
    "revue humaine",
    "human review"
  ],
  [
    "avant envoi. Cette version prépare des brouillons ; aucun courriel commercial n'est envoyé.",
    "before sending. This version prepares drafts; no commercial email is sent."
  ],
  [
    "Aucun brouillon. Générez des messages depuis les résultats ou le Copilot.",
    "No draft. Generate messages from the results or Copilot."
  ],
  [
    "Aucun envoi automatique : les brouillons IA exigent une",
    "No automatic sending: AI drafts require a"
  ],
  [
    "revue humaine + approbation",
    "human review + approval"
  ],
  [
    ", et l'envoi exige un canal configuré + respect opt-out.",
    ", and sending requires a configured channel + opt-out."
  ],
  [
    "+ Nouvelle campagne",
    "+ New campaign"
  ],
  [
    "LinkedIn : aide à la préparation uniquement, sans automatisation contraire aux règles de la plateforme.",
    "LinkedIn: preparation help only, with no automation that would break the platform rules."
  ],
  [
    "Passer en Active",
    "Move to Active"
  ],
  [
    "Tout approuver",
    "Approve all"
  ],
  [
    "Envoyer (canal configuré requis)",
    "Send (configured channel required)"
  ],
  [
    "Aucune campagne.",
    "No campaign."
  ],
  [
    "Actions en attente d'approbation",
    "Actions waiting for approval"
  ],
  [
    "Posez-moi une question : « Trouve-moi 100 entrepreneurs à Montréal », « Montre mes 20 meilleurs prospects », « Prépare un message »...",
    "Ask me a question: “Find me 100 contractors in Montreal”, “Show my 20 best prospects”, “Prepare a message”..."
  ],
  [
    "Rechercher jusqu’à 40 prospects",
    "Search up to 40 prospects"
  ],
  [
    "Top pertinents",
    "Top matches"
  ],
  [
    "Analyser opportunités",
    "Analyze opportunities"
  ],
  [
    "Préparer campagne",
    "Prepare a campaign"
  ],
  [
    "Analyser pipeline",
    "Analyze the pipeline"
  ],
  [
    "Qui recontacter ?",
    "Who to follow up?"
  ],
  [
    "Entreprises similaires",
    "Similar companies"
  ],
  [
    "Entonnoir commercial",
    "Sales funnel"
  ],
  [
    "Réservé au rôle admin de ce compte. Cette page affiche seulement la session ouverte ici.",
    "Reserved for this account’s admin role. This page only shows the session open here."
  ],
  [
    "Erreurs IA",
    "AI errors"
  ],
  [
    "Jobs de recherche",
    "Search jobs"
  ],
  [
    "Aucun job.",
    "No job."
  ],
  [
    "Usage API / IA",
    "API / AI usage"
  ],
  [
    "Santé système",
    "System health"
  ],
  [
    "Website Intelligence",
    "Website Intelligence"
  ],
  [
    "Vérification sites activée",
    "Website checks enabled"
  ],
  [
    "Vérification domaines (RDAP) activée",
    "Domain checks (RDAP) enabled"
  ],
  [
    "Cache (heures)",
    "Cache (hours)"
  ],
  [
    "Max / batch",
    "Max / batch"
  ],
  [
    "Opportunity Engine (v1)",
    "Opportunity engine (v1)"
  ],
  [
    "Poids ICP",
    "ICP weight"
  ],
  [
    "Poids Signal",
    "Signal weight"
  ],
  [
    "Poids Need",
    "Need weight"
  ],
  [
    "Poids Service",
    "Service weight"
  ],
  [
    "Very High ≥",
    "Very high ≥"
  ],
  [
    "High ≥",
    "High ≥"
  ],
  [
    "Medium ≥",
    "Medium ≥"
  ],
  [
    "Poids des signaux",
    "Signal weights"
  ],
  [
    "Formule : Opportunity = ICP×w + Signal×w + Need×w + Service×w. Appliquée aux prochaines analyses ; les fiches existantes gardent leur version.",
    "Formula: Opportunity = ICP×w + Signal×w + Need×w + Service×w. Applied to the next analyses; existing records keep their version."
  ],
  [
    "Enregistrement du compte bloqué",
    "Account save blocked"
  ],
  [
    "Ne fermez pas cet onglet avant d’avoir téléchargé votre copie. Ne remplacez pas automatiquement la version d’une autre session.",
    "Do not close this tab before downloading your copy. Do not automatically replace another session’s version."
  ],
  [
    "Télécharger ma copie locale JSON",
    "Download my local JSON copy"
  ],
  [
    "Pourquoi cette entreprise ?",
    "Why this company?"
  ],
  [
    "Coordonnées publiées",
    "Published contact details"
  ],
  [
    "Origine des champs",
    "Field origin"
  ],
  [
    "Un champ vide n'a pas été vérifié.",
    "An empty field was not verified."
  ],
  [
    "Signaler une correction",
    "Report a correction"
  ],
  [
    "Analyse IA (estimation)",
    "AI analysis (estimate)"
  ],
  [
    "Estimation calculée à partir des données publiques collectées, pas une garantie.",
    "Estimate calculated from the public data collected, not a guarantee."
  ],
  [
    "Responsable",
    "Owner"
  ],
  [
    "Valeur potentielle $",
    "Potential value $"
  ],
  [
    "Prochaine action",
    "Next action"
  ],
  [
    "Date de relance",
    "Follow-up date"
  ],
  [
    "Indisponible pendant cet essai accompagné",
    "Unavailable during this guided trial"
  ],
  [
    "Avancer",
    "Advance"
  ],
  [
    "Créer un deal",
    "Create a deal"
  ],
  [
    "La gestion de l’abonnement se fait sur le site klirprospect.klirline.ca.",
    "Subscription management is done on klirprospect.klirline.ca."
  ],
  [
    "Pro et Équipe ne sont pas en vente pendant le pilote.",
    "Pro and Team are not for sale during the pilot."
  ],
  [
    "Gratuit",
    "Free"
  ],
  [
    "Starter",
    "Starter"
  ],
  [
    "Pro",
    "Pro"
  ],
  [
    "Équipe",
    "Team"
  ],
  [
    "50 crédits par mois",
    "50 credits per month"
  ],
  [
    "+ 200 crédits offerts à l'inscription",
    "+ 200 credits offered at signup"
  ],
  [
    "200 crédits offerts à l’inscription — trouvez vos prochains clients B2B en quelques minutes.",
    "200 credits offered at signup — find your next B2B clients in a few minutes."
  ],
  [
    "1 utilisateur",
    "1 user"
  ],
  [
    "600 crédits par mois",
    "600 credits per month"
  ],
  [
    "Report des crédits non utilisés, jusqu'à 2 fois l'allocation",
    "Unused credits roll over, up to twice the allocation"
  ],
  [
    "2 000 crédits par mois",
    "2,000 credits per month"
  ],
  [
    "2 utilisateurs (à venir)",
    "2 users (coming later)"
  ],
  [
    "6 000 crédits par mois, partagés",
    "6,000 credits per month, shared"
  ],
  [
    "5 utilisateurs inclus, puis 12 $ par utilisateur (à venir)",
    "5 users included, then $12 per user (coming later)"
  ],
  [
    "Tout Gratuit, dont les signaux opportunité web et les courriels publics (1 crédit par courriel trouvé)",
    "Everything in Free, including web opportunity signals and public emails (1 credit per email found)"
  ],
  [
    "Tout Starter",
    "Everything in Starter"
  ],
  [
    "Tout Pro",
    "Everything in Pro"
  ],
  [
    "Tout Pro, Soutien prioritaire en français",
    "Everything in Pro, priority support in French"
  ],
  [
    "Soutien prioritaire en français",
    "Priority support in French"
  ],
  [
    "Recherche de commerces locaux et score d'opportunité",
    "Local business search and opportunity score"
  ],
  [
    "Signaux opportunité web (sans site, réseau social seulement, sans HTTPS, sans téléphone)",
    "Web opportunity signals (no website, social network only, no HTTPS, no phone)"
  ],
  [
    "Courriels publics extraits des sites web : 1 crédit par courriel trouvé (remboursé sinon)",
    "Public emails extracted from websites: 1 credit per email found (refunded otherwise)"
  ],
  [
    "CRM limité à 100 fiches",
    "CRM limited to 100 records"
  ],
  [
    "Export CSV",
    "CSV export"
  ],
  [
    "Solde remonté à 50 crédits chaque mois (sans report)",
    "Balance reset to 50 credits each month (no rollover)"
  ],
  [
    "CRM illimité",
    "Unlimited CRM"
  ],
  [
    "Export CSV illimité",
    "Unlimited CSV export"
  ],
  [
    "État des sites web (HTTP, HTTPS, DNS, SSL)",
    "Website status (HTTP, HTTPS, DNS, SSL)"
  ],
  [
    "50 messages IA par mois",
    "50 AI messages per month"
  ],
  [
    "Vérification des courriels",
    "Email verification"
  ],
  [
    "Alertes de nouvelles entreprises",
    "New-company alerts"
  ],
  [
    "Listes d'exclusion",
    "Exclusion lists"
  ],
  [
    "Zapier ou webhook",
    "Zapier or webhook"
  ],
  [
    "API",
    "API"
  ],
  [
    "Rôles",
    "Roles"
  ],
  [
    "Rapports d'équipe",
    "Team reports"
  ],
  [
    "500 crédits",
    "500 credits"
  ],
  [
    "2 000 crédits",
    "2,000 credits"
  ],
  [
    "à venir",
    "coming later"
  ],
  [
    "Limites du forfait",
    "Plan limits"
  ],
  [
    "Utilisateurs",
    "Users"
  ],
  [
    "Fiches CRM",
    "CRM records"
  ],
  [
    "Messages IA ce mois-ci",
    "AI messages this month"
  ],
  [
    "Non inclus",
    "Not included"
  ],
  [
    "fiches",
    "records"
  ],
  [
    "messages",
    "messages"
  ],
  [
    " (illimité)",
    " (unlimited)"
  ],
  [
    "Pack : ",
    "Pack: "
  ],
  [
    " crédits restants sur ",
    " credits remaining out of "
  ],
  [
    "Expire le ",
    "Expires on "
  ],
  [
    "Au-delà d'une limite, rien n'est supprimé : seules les nouvelles additions sont bloquées. Les crédits de packs expirent 12 mois après l'achat et sont utilisés en premier.",
    "Nothing is deleted when a limit is passed: only new additions are blocked. Pack credits expire 12 months after purchase and are used first."
  ],
  [
    "Mode test Stripe.",
    "Stripe test mode."
  ],
  [
    "Aucun vrai paiement : utilisez la carte de test 4242 4242 4242 4242.",
    "No real payment: use the test card 4242 4242 4242 4242."
  ],
  [
    "Inclus avec votre compte",
    "Included with your account"
  ],
  [
    "Créer un compte gratuit",
    "Create a free account"
  ],
  [
    "Créer un compte pour choisir",
    "Create an account to choose"
  ],
  [
    "Forfait actuel",
    "Current plan"
  ],
  [
    "Changer via Gérer mon abonnement",
    "Change via Manage my subscription"
  ],
  [
    "Paiement bientôt disponible",
    "Payment coming soon"
  ],
  [
    "Choisir ",
    "Choose "
  ],
  [
    " / mois",
    " / month"
  ],
  [
    "soit ",
    "that is "
  ],
  [
    " par an. Aucune taxe facturée (petit fournisseur)",
    " per year. No tax charged (small supplier)"
  ],
  [
    "Aucune taxe facturée (petit fournisseur)",
    "No tax charged (small supplier)"
  ],
  [
    "sans carte de crédit",
    "no credit card"
  ],
  [
    "Le plus choisi",
    "Most chosen"
  ],
  [
    "Réservé aux forfaits payants",
    "Reserved for paid plans"
  ],
  [
    "Packs de crédits",
    "Credit packs"
  ],
  [
    "En plus d'un forfait payant. Valides 12 mois. Non remboursables.",
    "In addition to a paid plan. Valid 12 months. Non-refundable."
  ],
  [
    "Comment les crédits sont utilisés",
    "How credits are used"
  ],
  [
    "Recherche : 5 crédits + 1 crédit par tranche de 10 fiches demandées (40 fiches au plus, soit 9 crédits).",
    "Search: 5 credits + 1 credit per 10 records requested (40 records at most, so 9 credits)."
  ],
  [
    "Une recherche vide, partielle ou en erreur ne coûte rien. L'export CSV est gratuit.",
    "An empty, partial or failed search costs nothing. CSV export is free."
  ],
  [
    "Courriel public : 1 crédit par courriel trouvé sur le site de l'entreprise, remboursé si aucun courriel n'est trouvé (25 fiches au plus par lot).",
    "Public email: 1 credit per email found on the company’s website, refunded if none is found (25 records at most per batch)."
  ],
  [
    "Signaux opportunité web : inclus, sans crédit.",
    "Web opportunity signals: included, no credit."
  ],
  [
    "Garde-fou anti-abus : 30 recherches par heure et 200 par jour par compte.",
    "Anti-abuse guard: 30 searches per hour and 200 per day per account."
  ],
  [
    "Les forfaits payants reportent les crédits non utilisés, jusqu'à 2 fois l'allocation mensuelle.",
    "Paid plans roll unused credits over, up to twice the monthly allocation."
  ],
  [
    "conditions de vente",
    "terms of sale"
  ],
  [
    "Mensuel",
    "Monthly"
  ],
  [
    "Annuel (environ 20 % de rabais)",
    "Yearly (about 20% off)"
  ],
  [
    "Des commerces locaux à prospecter, un CRM intégré, en français et en dollars canadiens. Sans engagement.",
    "Local businesses to prospect, a built-in CRM, in French and Canadian dollars. No commitment."
  ],
  [
    "Mon abonnement",
    "My subscription"
  ],
  [
    "Application",
    "Application"
  ],
  [
    "Lecture de l'abonnement impossible.",
    "The subscription could not be read."
  ],
  [
    " (annuel)",
    " (yearly)"
  ],
  [
    " (mensuel)",
    " (monthly)"
  ],
  [
    " crédits",
    " credits"
  ],
  [
    "Crédits par mois",
    "Credits per month"
  ],
  [
    "Prochaine recharge (jusqu'à 50)",
    "Next refill (up to 50)"
  ],
  [
    "Se termine le",
    "Ends on"
  ],
  [
    "Prochain renouvellement",
    "Next renewal"
  ],
  [
    "Paiement en retard : mettez à jour votre carte.",
    "Payment overdue: update your card."
  ],
  [
    "Gérer mon abonnement",
    "Manage my subscription"
  ],
  [
    "Gestion bientôt disponible",
    "Management coming soon"
  ],
  [
    "Voir les forfaits",
    "See the plans"
  ],
  [
    "Choisir un forfait",
    "Choose a plan"
  ],
  [
    "Paiement reçu par Stripe. Les crédits apparaissent dès la confirmation, en général en quelques secondes. Rechargez la page au besoin.",
    "Payment received by Stripe. Credits appear once it is confirmed, usually within a few seconds. Reload the page if needed."
  ],
  [
    "« Gérer mon abonnement » ouvre l'espace client Stripe : factures, carte, changement de forfait et annulation (effective à la fin de la période payée). Connexion par un code envoyé à votre courriel.",
    "“Manage my subscription” opens the Stripe customer portal: invoices, card, plan change and cancellation (effective at the end of the paid period). Sign-in by a code sent to your email."
  ],
  [
    "Version préliminaire — en cours de validation",
    "Preliminary version — being validated"
  ],
  [
    "Conditions de vente — résumé",
    "Terms of sale — summary"
  ],
  [
    "En vigueur le 14 novembre 2026.",
    "In effect on 14 November 2026."
  ],
  [
    "Le forfait Gratuit inclut 100 fiches CRM. Vos fiches existantes sont conservées.",
    "The Free plan includes 100 CRM records. Your existing records are kept."
  ],
  [
    "Le forfait Gratuit inclut 100 fiches CRM. Vos fiches existantes sont conservées ; passez à Starter pour en ajouter.",
    "The Free plan includes 100 CRM records. Your existing records are kept; move to Starter to add more."
  ],
  [
    "Nouveau",
    "New"
  ],
  [
    "Contacté",
    "Contacted"
  ],
  [
    "Qualifié",
    "Qualified"
  ],
  [
    "Proposition",
    "Proposal"
  ],
  [
    "Négociation",
    "Negotiation"
  ],
  [
    "Gagné",
    "Won"
  ],
  [
    "Perdu",
    "Lost"
  ],
  [
    "Site web",
    "Website"
  ],
  [
    "Marketing",
    "Marketing"
  ],
  [
    "SEO",
    "SEO"
  ],
  [
    "Automatisation",
    "Automation"
  ],
  [
    "Chantier",
    "Jobsite"
  ],
  [
    "Paiement",
    "Payment"
  ],
  [
    "Commerce",
    "Commerce"
  ],
  [
    "Gestion",
    "Management"
  ],
  [
    "Prospect",
    "Prospect"
  ],
  [
    "Opportunité",
    "Opportunity"
  ],
  [
    "Projet",
    "Project"
  ],
  [
    "Client",
    "Client"
  ],
  [
    "Archivé",
    "Archived"
  ],
  [
    "Vue d'ensemble",
    "Overview"
  ],
  [
    "Tâches",
    "Tasks"
  ],
  [
    "Documents",
    "Documents"
  ],
  [
    "Suivi",
    "Follow-up"
  ],
  [
    "Projets actifs",
    "Active projects"
  ],
  [
    "Clients",
    "Clients"
  ],
  [
    "Tâches ouvertes",
    "Open tasks"
  ],
  [
    "Total dossiers",
    "Total files"
  ],
  [
    "+ Nouveau projet",
    "+ New project"
  ],
  [
    "Nom du prospect…",
    "Prospect name…"
  ],
  [
    "Le projet analyse le prospect et active automatiquement les services ≥ seuil. Les autres restent proposés.",
    "The project analyzes the prospect and automatically activates services at or above the threshold. The others stay proposed."
  ],
  [
    "Aucun projet. Créez-en un depuis la fiche d'un prospect ([+ Projet]) ou ci-dessus.",
    "No project. Create one from a prospect record ([+ Project]) or above."
  ],
  [
    "Services activés",
    "Active services"
  ],
  [
    "Aucun service. Ajoutez-en ci-dessous.",
    "No service. Add one below."
  ],
  [
    "Prochaines actions",
    "Next actions"
  ],
  [
    "Rien en attente.",
    "Nothing waiting."
  ],
  [
    "Services recommandés",
    "Recommended services"
  ],
  [
    "Ajouter au projet",
    "Add to the project"
  ],
  [
    "Retirer",
    "Remove"
  ],
  [
    "Fait",
    "Done"
  ],
  [
    "En cours",
    "In progress"
  ],
  [
    "À faire",
    "To do"
  ],
  [
    "Cliquer pour avancer",
    "Click to advance"
  ],
  [
    "Lié à Klir Web AI —",
    "Linked to Klir Web AI —"
  ],
  [
    "ouvrir le builder",
    "open the builder"
  ],
  [
    "+ Ajouter un service",
    "+ Add a service"
  ],
  [
    "Service Website non activé.",
    "Website service is not active."
  ],
  [
    "Activer Website",
    "Activate Website"
  ],
  [
    "Aucun projet Web AI lié. Créez-le : audit, builder, preview et proposition seront synchronisés ici.",
    "No Klir Web AI project is linked. Create it: audit, builder, preview and proposal will sync here."
  ],
  [
    "Créer le projet Website",
    "Create the Website project"
  ],
  [
    "Ouvrir le builder",
    "Open the builder"
  ],
  [
    "+ Tâche",
    "+ Task"
  ],
  [
    "(tous services)",
    "(all services)"
  ],
  [
    "Ex : Relancer le client",
    "E.g. Follow up with the client"
  ],
  [
    "sans date",
    "no date"
  ],
  [
    " (en retard)",
    " (overdue)"
  ],
  [
    "Rouvrir",
    "Reopen"
  ],
  [
    "Terminer",
    "Complete"
  ],
  [
    "Aucune tâche.",
    "No task."
  ],
  [
    "+ Document",
    "+ Document"
  ],
  [
    "Titre (ex : Compte-rendu appel)",
    "Title (e.g. Call notes)"
  ],
  [
    "Contenu…",
    "Content…"
  ],
  [
    "Aucun document.",
    "No document."
  ],
  [
    "Communications",
    "Communications"
  ],
  [
    "Résumé…",
    "Summary…"
  ],
  [
    "Aucune.",
    "None."
  ],
  [
    "Rendez-vous",
    "Meetings"
  ],
  [
    "Ex : Appel de suivi",
    "E.g. Follow-up call"
  ],
  [
    "Note…",
    "Note…"
  ],
  [
    "+ Proposition de service",
    "+ Service proposal"
  ],
  [
    "Package (ex : PRO)",
    "Package (e.g. PRO)"
  ],
  [
    "Prix (ex : 3 900 $)",
    "Price (e.g. $3,900)"
  ],
  [
    "Aucune proposition.",
    "No proposal."
  ],
  [
    "Dossier introuvable.",
    "File not found."
  ],
  [
    "DOSSIER PROJET",
    "PROJECT FILE"
  ],
  [
    "Pas encore de dossier.",
    "No file yet."
  ],
  [
    "+ Créer le projet",
    "+ Create the project"
  ],
  [
    "Ouvrir le dossier",
    "Open the file"
  ],
  [
    "Patientez…",
    "Please wait…"
  ],
  [
    "Créer le dossier",
    "Create the file"
  ],
  [
    "Projets clients/prospects",
    "Client and prospect projects"
  ],
  [
    "Ouvrir les dossiers",
    "Open the files"
  ],
  [
    "← Projets",
    "← Projects"
  ],
  [
    "Voir le prospect",
    "View the prospect"
  ],
  [
    "Avancement ",
    "Progress "
  ],
  [
    " service(s)",
    " service(s)"
  ],
  [
    "Erreur : ",
    "Error: "
  ],
  [
    "Sans site web",
    "No website"
  ],
  [
    "Site = réseau social seulement",
    "Website is only a social network"
  ],
  [
    "Site sans HTTPS",
    "Website without HTTPS"
  ],
  [
    "Pas de téléphone",
    "No phone"
  ],
  [
    "Présence web publiée",
    "Published web presence"
  ],
  [
    "Score web ",
    "Web score "
  ],
  [
    "Site non renseigné",
    "Website not provided"
  ],
  [
    "aucun domaine renseigné",
    "no domain provided"
  ],
  [
    "domaine potentiellement disponible (à vérifier manuellement)",
    "domain possibly available (check manually)"
  ],
  [
    "domaine enregistré mais aucun site web actif détecté lors de la dernière vérification",
    "domain registered but no active website detected at the last check"
  ],
  [
    "HTTPS non détecté",
    "HTTPS not detected"
  ],
  [
    "aucun site publié dans la source",
    "no website published in the source"
  ],
  [
    "statut invérifiable — vérification manuelle requise",
    "status cannot be verified — manual check required"
  ],
  [
    "site actif détecté",
    "active website detected"
  ],
  [
    "WEBSITE INTELLIGENCE",
    "WEBSITE INTELLIGENCE"
  ],
  [
    "Website Status",
    "Website status"
  ],
  [
    "Domain Status",
    "Domain status"
  ],
  [
    "HTTP Status",
    "HTTP status"
  ],
  [
    "Last checked",
    "Last checked"
  ],
  [
    "jamais vérifié",
    "never checked"
  ],
  [
    "Recheck Website",
    "Recheck website"
  ],
  [
    "WHY THIS MAY BE AN OPPORTUNITY",
    "WHY THIS MAY BE AN OPPORTUNITY"
  ],
  [
    "OPPORTUNITY INTELLIGENCE",
    "OPPORTUNITY INTELLIGENCE"
  ],
  [
    "KEY SIGNALS",
    "KEY SIGNALS"
  ],
  [
    "TOP OPPORTUNITIES",
    "TOP OPPORTUNITIES"
  ],
  [
    "Insufficient Data — additional verification required.",
    "Insufficient data — additional verification required."
  ],
  [
    "HIGH+",
    "HIGH+"
  ],
  [
    "VERY HIGH",
    "VERY HIGH"
  ],
  [
    "HIGH",
    "HIGH"
  ],
  [
    "MEDIUM",
    "MEDIUM"
  ],
  [
    "LOW",
    "LOW"
  ],
  [
    "INSUFFICIENT",
    "INSUFFICIENT"
  ],
  [
    "Aucun site publié sur la fiche",
    "No website published on the record"
  ],
  [
    "Site publié sans réponse active à la dernière vérification",
    "Published website with no active response at the last check"
  ],
  [
    "Présence numérique non confirmée",
    "Digital presence not confirmed"
  ],
  [
    "HTTPS non confirmé",
    "HTTPS not confirmed"
  ],
  [
    "Courriel professionnel non publié",
    "Professional email not published"
  ],
  [
    "Réseau social non publié sur la fiche",
    "Social network not published on the record"
  ],
  [
    "Mention de présence numérique, non revérifiée",
    "Mention of digital presence, not rechecked"
  ],
  [
    "Hypothèse : contenu publié non observé",
    "Hypothesis: published content was not observed"
  ],
  [
    "Hypothèse : visibilité locale limitée",
    "Hypothesis: limited local visibility"
  ],
  [
    "Mention de recrutement, non revérifiée",
    "Mention of hiring, not rechecked"
  ],
  [
    "Mention d'expansion, non revérifiée",
    "Mention of expansion, not rechecked"
  ],
  [
    "Mention de nouveau site, non revérifiée",
    "Mention of a new website, not rechecked"
  ],
  [
    "Taille indiquée compatible avec plusieurs sites, non vérifiée",
    "Stated size compatible with several sites, not verified"
  ],
  [
    "Mention d'entreprise récente, non revérifiée",
    "Mention of a recent company, not rechecked"
  ],
  [
    "Secteur construction indiqué, pas une découverte",
    "Construction sector indicated, not a discovery"
  ],
  [
    "Indice de croissance calculé",
    "Calculated growth indicator"
  ],
  [
    "Hypothèse : présence fragmentée",
    "Hypothesis: fragmented presence"
  ],
  [
    "Hypothèse : présence numérique limitée",
    "Hypothesis: limited digital presence"
  ],
  [
    "Session requise.",
    "Session required."
  ],
  [
    "Session de compte requise.",
    "An account session is required."
  ],
  [
    "Écrivez SUPPRIMER pour confirmer.",
    "Type SUPPRIMER to confirm."
  ],
  [
    "Saisissez votre mot de passe actuel pour supprimer le compte.",
    "Enter your current password to delete the account."
  ],
  [
    "Lien absent ou déjà utilisé.",
    "Link missing or already used."
  ],
  [
    "Solde de crédits insuffisant. Aucun crédit n'a été débité. Pour continuer, choisissez un forfait sur la page Tarifs (#/tarifs).",
    "Insufficient credit balance. No credit was debited. To continue, choose a plan on the Pricing page (#/tarifs)."
  ],
  [
    "Solde de crédits insuffisant. Aucune recherche lancée, aucun crédit débité.",
    "Insufficient credit balance. No search was started and no credit was debited."
  ],
  [
    "Trop de recherches en une heure (30 au maximum). Réessayez un peu plus tard. Aucun crédit n'a été débité.",
    "Too many searches in one hour (30 at most). Try again a little later. No credit was debited."
  ],
  [
    "Limite de 200 recherches par jour atteinte. Réessayez demain. Aucun crédit n'a été débité.",
    "The limit of 200 searches per day was reached. Try again tomorrow. No credit was debited."
  ],
  [
    "Le registre des crédits n'a pas accepté l'opération. Aucune recherche n'est lancée.",
    "The credit ledger did not accept the operation. No search is started."
  ],
  [
    "Lecture de l'abonnement impossible pour le moment.",
    "The subscription cannot be read right now."
  ],
  [
    "Lecture des limites impossible pour le moment.",
    "The limits cannot be read right now."
  ],
  [
    "Trop de demandes ont été envoyées. Patientez avant de réessayer.",
    "Too many requests were sent. Wait before trying again."
  ],
  [
    "Si ce compte existe, le lien a été envoyé.",
    "If this account exists, the link was sent."
  ],
  [
    "La demande ne peut pas être traitée pour le moment. Réessayez plus tard.",
    "The request cannot be processed right now. Try again later."
  ],
  [
    "Le mot de passe doit contenir au moins 12 caractères, une minuscule, une majuscule et un chiffre.",
    "The password must contain at least 12 characters, one lowercase letter, one uppercase letter and one digit."
  ],
  [
    "Supabase n’est pas configuré.",
    "Supabase is not configured."
  ],
  [
    "Votre abonnement payant est encore actif. Annulez-le d'abord dans « Gérer mon abonnement » sur le site klirprospect.klirline.ca, puis supprimez le compte.",
    "Your paid subscription is still active. Cancel it first in “Manage my subscription” on klirprospect.klirline.ca, then delete the account."
  ],
  [
    "Session trop ancienne : reconnectez-vous puis réessayez.",
    "Session too old: sign in again and retry."
  ],
  [
    "Suppression impossible depuis cette adresse. Utilisez klirprospect.klirline.ca.",
    "Deletion is not possible from this address. Use klirprospect.klirline.ca."
  ],
  [
    "Ce lien doit être ouvert dans l’onglet et le navigateur où vous avez demandé la récupération. Revenez à cet onglet ou demandez un nouveau lien.",
    "This link must be opened in the tab and browser where you requested recovery. Return to that tab or request a new link."
  ],
  [
    "Ce lien n’a pas pu être validé. Demandez un nouveau lien ou revenez à la connexion.",
    "This link could not be validated. Request a new link or return to sign-in."
  ],
  [
    "La dernière recherche n'a pas pu être envoyée. Elle reste sur cet appareil et sera réessayée à la prochaine connexion.",
    "The last search could not be sent. It stays on this device and will be retried at the next sign-in."
  ],
  [
    "Resynchronisation impossible.",
    "Resync failed."
  ],
  [
    "Impossible de charger l'historique.",
    "The history could not be loaded."
  ],
  [
    "Mon espace",
    "My workspace"
  ],
  [
    "vérifié",
    "verified"
  ],
  [
    "à vérifier",
    "to verify"
  ],
  [
    "e-mail ",
    "email "
  ],
  [
    "Lieu non pris en charge",
    "Place not supported"
  ],
  [
    "Lieu ambigu",
    "Ambiguous place"
  ],
  [
    "Lieu introuvable",
    "Place not found"
  ],
  [
    "Lieu absent",
    "Place missing"
  ],
  [
    "Lieu non recherché",
    "Place not searched"
  ],
  [
    "Périmètre actuel : Montréal, Laval, Québec, Toronto, Paris, Lyon et Marseille. Pas une couverture mondiale.",
    "Current scope: Montreal, Laval, Quebec City, Toronto, Paris, Lyon and Marseille. Not worldwide coverage."
  ],
  [
    "Le texte indique ",
    "The text indicates "
  ],
  [
    " et la sélection indique ",
    " and the selection indicates "
  ],
  [
    ". Confirmez un seul lieu. Aucune recherche n'est lancée et aucun crédit n'est réservé tant que le choix n'est pas confirmé. ",
    ". Confirm a single place. No search is started and no credit is reserved until the choice is confirmed. "
  ],
  [
    "Construction / Rénovation",
    "Construction / Renovation"
  ],
  [
    "Restaurants / Food",
    "Restaurants / Food"
  ],
  [
    "Immobilier",
    "Real estate"
  ],
  [
    "Santé",
    "Health"
  ],
  [
    "Technologie",
    "Technology"
  ],
  [
    "Commerce / Retail",
    "Retail"
  ],
  [
    "Finance / Assurance",
    "Finance / Insurance"
  ],
  [
    "Services professionnels",
    "Professional services"
  ],
  [
    "Collecté le ",
    "Collected on "
  ],
  [
    "Date de collecte non renseignée",
    "Collection date not provided"
  ],
  [
    "À revoir",
    "To review"
  ],
  [
    "Non vérifiée",
    "Not verified"
  ],
  [
    "Qualification commerciale non établie",
    "Commercial qualification not established"
  ],
  [
    "Sélectionnez des prospects.",
    "Select prospects."
  ],
  [
    "Supprimer définitivement le compte et toutes ses données ?",
    "Permanently delete the account and all of its data?"
  ],
  [
    "Suppression impossible.",
    "Deletion failed."
  ],
  [
    "Service de courriels indisponible. Aucun crédit débité.",
    "Email service unavailable. No credit was debited."
  ],
  [
    "Limite horaire atteinte, réessayez plus tard.",
    "Hourly limit reached, try again later."
  ],
  [
    "Limite du jour atteinte.",
    "Daily limit reached."
  ],
  [
    "Session expirée : reconnectez-vous.",
    "Session expired: sign in again."
  ],
  [
    "Nom",
    "Name"
  ],
  [
    "Rôle",
    "Role"
  ],
  [
    "Email pro public",
    "Public business email"
  ],
  [
    "Filtrer par nom, ville, secteur...",
    "Filter by name, city, sector..."
  ],
  [
    "10 restaurants à Montréal",
    "10 restaurants in Montreal"
  ],
  [
    "Secteur (ex: santé, technologie, tous secteurs)",
    "Sector (e.g. health, technology, all sectors)"
  ],
  [
    "Localisation (ex: Montréal)",
    "Location (e.g. Montreal)"
  ],
  [
    "Client idéal ?",
    "Ideal customer?"
  ],
  [
    "ex : 5–20 k€",
    "e.g. $5–20k"
  ],
  [
    "ex : logiciel de gestion",
    "e.g. management software"
  ],
  [
    "— aucune clé —",
    "— no key —"
  ],
  [
    "Qui suit ce lead ?",
    "Who follows this lead?"
  ],
  [
    "Ajouter une note…",
    "Add a note…"
  ],
  [
    "Site (optionnel)",
    "Website (optional)"
  ],
  [
    "Nouveau projet",
    "New project"
  ],
  [
    "Demander un devis gratuit",
    "Request a free quote"
  ],
  [
    "Devis gratuit",
    "Free quote"
  ],
  [
    "Envoyer ma demande",
    "Send my request"
  ],
  [
    "Votre entreprise",
    "Your company"
  ],
  [
    "Projet introuvable.",
    "Project not found."
  ],
  [
    "Projet manuel",
    "Manual project"
  ],
  [
    "Designs originaux Klir Web AI — aucune copie de site existant. Le template pré-remplit la structure selon le secteur.",
    "Original Klir Web AI designs — no copy of an existing site. The template pre-fills the structure from the sector."
  ],
  [
    "Klir Web AI — Admin",
    "Klir Web AI — Admin"
  ],
  [
    "Projets — Admin",
    "Projects — Admin"
  ],
  [
    "Aucune proposition. Générez-en une depuis un projet.",
    "No proposal. Generate one from a project."
  ],
  [
    "Pas encore d'audit.",
    "No audit yet."
  ],
  [
    "Générez d'abord le site.",
    "Generate the website first."
  ],
  [
    "Créer + auditer",
    "Create + audit"
  ],
  [
    "Relancer l'audit",
    "Run the audit again"
  ],
  [
    "GENERATE WEBSITE",
    "GENERATE WEBSITE"
  ],
  [
    "Aperçu en direct",
    "Live preview"
  ],
  [
    "Share Preview",
    "Share preview"
  ],
  [
    "Create Proposal",
    "Create proposal"
  ],
  [
    "Design & marque",
    "Design & brand"
  ],
  [
    "Style premium",
    "Premium style"
  ],
  [
    "Ton Québec",
    "Quebec tone"
  ],
  [
    "Couleur principale",
    "Primary color"
  ],
  [
    "Nom logo",
    "Logo name"
  ],
  [
    "Retour projet",
    "Back to project"
  ],
  [
    "Ouvrir le projet",
    "Open the project"
  ],
  [
    "Ouvrir Klir Web AI",
    "Open Klir Web AI"
  ],
  [
    "Valider ce concept",
    "Validate this concept"
  ],
  [
    "Plus pro",
    "More professional"
  ],
  [
    "Agrandir",
    "Expand"
  ],
  [
    "+ Avis",
    "+ Review"
  ],
  [
    "+ FAQ",
    "+ FAQ"
  ],
  [
    "Aucune version — générez le site.",
    "No version — generate the website."
  ],
  [
    "Aucun aperçu — cliquez sur «  GENERATE WEBSITE » pour générer le site.",
    "No preview — click “GENERATE WEBSITE” to generate the site."
  ],
  [
    "Aucun audit. Lancez une analyse depuis un prospect.",
    "No audit. Start an analysis from a prospect."
  ],
  [
    "Aucun usage IA.",
    "No AI usage."
  ],
  [
    "AI Usage (10 derniers)",
    "AI usage (last 10)"
  ],
  [
    "AI WEBSITE AUDIT",
    "AI WEBSITE AUDIT"
  ],
  [
    "AI WEBSITE STRATEGY",
    "AI WEBSITE STRATEGY"
  ],
  [
    "BRAND PROFILE",
    "BRAND PROFILE"
  ],
  [
    "Analytics projet",
    "Project analytics"
  ],
  [
    "Proposition commerciale",
    "Commercial proposal"
  ],
  [
    "Recommandation :",
    "Recommendation:"
  ],
  [
    "Objectif :",
    "Goal:"
  ],
  [
    "Audience :",
    "Audience:"
  ],
  [
    "Contexte :",
    "Context:"
  ],
  [
    "Solution :",
    "Solution:"
  ],
  [
    "Contenu :",
    "Content:"
  ],
  [
    "Impact :",
    "Impact:"
  ],
  [
    "Preuve :",
    "Proof:"
  ],
  [
    "Délais :",
    "Timeline:"
  ],
  [
    "Livrables :",
    "Deliverables:"
  ],
  [
    "Problèmes :",
    "Issues:"
  ],
  [
    "Structure :",
    "Structure:"
  ],
  [
    "CTA :",
    "CTA:"
  ],
  [
    "CTA visible",
    "Visible CTA"
  ],
  [
    "SEO :",
    "SEO:"
  ],
  [
    "Conversion :",
    "Conversion:"
  ],
  [
    "non audité",
    "not audited"
  ],
  [
    "Devis général",
    "General quote"
  ],
  [
    "Klir AI rédige... (revue humaine requise avant envoi)",
    "Klir AI is drafting... (human review required before sending)"
  ],
  [
    "→ Brouillons enregistrés",
    "→ Drafts saved"
  ],
  [
    "Revoir et approuver",
    "Review and approve"
  ],
  [
    "Sélection vide",
    "Empty selection"
  ],
  [
    "Répondez « STOP »",
    "Reply “STOP”"
  ],
  [
    "[Nom de votre entreprise]",
    "[Your company name]"
  ],
  [
    "[adresse postale]",
    "[mailing address]"
  ],
  [
    "[courriel ou téléphone]",
    "[email or phone]"
  ],
  [
    "Vous ne souhaitez plus recevoir nos messages ? Répondez « STOP » : nous retirerons votre adresse sous 10 jours ouvrables.",
    "Don’t want to receive our messages? Reply “STOP”: we will remove your address within 10 business days."
  ],
  [
    "texte indique Montréal",
    "text indicates Montreal"
  ],
  [
    "sélection indique Laval",
    "selection indicates Laval"
  ],
  [
    "aucun crédit n'est réservé",
    "no credit is reserved"
  ],
  [
    "Aucune fiche n'a été inventée. Le serveur n'a débité aucun crédit pour un résultat vide.",
    "No record was invented. The server did not debit any credit for an empty result."
  ],
  [
    "OpenStreetMap n'a pas terminé la requête. Les fiches affichées sont seulement celles déjà reçues. Aucun crédit n'a été débité.",
    "OpenStreetMap did not finish the request. The records shown are only those already received. No credit was debited."
  ],
  [
    "Entreprises publiées sur OpenStreetMap. © les contributeurs OpenStreetMap.",
    "Companies published on OpenStreetMap. © OpenStreetMap contributors."
  ],
  [
    "© les contributeurs OpenStreetMap",
    "© OpenStreetMap contributors"
  ],
  [
    "© Overture Maps Foundation et fournisseurs",
    "© Overture Maps Foundation and providers"
  ],
  [
    "Doublons possibles",
    "Possible duplicates"
  ],
  [
    "à fusionner",
    "to merge"
  ],
  [
    "vs ",
    "vs "
  ],
  [
    "Last checked: ",
    "Last checked: "
  ],
  [
    "Enabled",
    "Enabled"
  ],
  [
    "Unavailable",
    "Unavailable"
  ],
  [
    "Configured",
    "Configured"
  ],
  [
    "Missing",
    "Missing"
  ],
  [
    "— non vérifié",
    "— not verified"
  ],
  [
    "Verified using: ",
    "Verified using: "
  ],
  [
    "Observation : ",
    "Observation: "
  ],
  [
    "Digital Opportunity : ",
    "Digital opportunity: "
  ],
  [
    "poids ",
    "weight "
  ],
  [
    "Confiance : ",
    "Confidence: "
  ],
  [
    "Opportunity Score : ",
    "Opportunity score: "
  ],
  [
    "ICP Match × ",
    "ICP match × "
  ],
  [
    "Signals × ",
    "Signals × "
  ],
  [
    "Need × ",
    "Need × "
  ],
  [
    "Service Match × ",
    "Service match × "
  ],
  [
    "Service enregistré",
    "Saved service"
  ],
  [
    "terminé ",
    "done "
  ],
  [
    "Échéance : ",
    "Due: "
  ],
  [
    "Ajouter ",
    "Add "
  ],
  [
    "score ",
    "score "
  ],
  [
    "dossier(s) actif(s)",
    "active file(s)"
  ],
  [
    "tâche(s) ouverte(s)",
    "open task(s)"
  ],
  [
    "Aucun prospect « ",
    "No prospect “"
  ],
  [
    " ». Vérifiez Prospects.",
    "”. Check Prospects."
  ],
  [
    "Analyse…",
    "Analyzing…"
  ],
  [
    "Website — ",
    "Website — "
  ],
  [
    " (Klir Web AI)",
    " (Klir Web AI)"
  ],
  [
    "Politique de confidentialité",
    "Privacy policy"
  ],
  [
    "Politique de confidentialité — KlirProspect",
    "Privacy policy — KlirProspect"
  ],
  [
    "Politique de gouvernance des renseignements personnels",
    "Personal information governance policy"
  ],
  [
    "Politique de gouvernance des renseignements personnels — KlirProspect",
    "Personal information governance policy — KlirProspect"
  ],
  [
    "← KlirProspect",
    "← KlirProspect"
  ],
  [
    "contact@klirline.ca",
    "contact@klirline.ca"
  ],
  [
    "Klirline",
    "Klirline"
  ],
  [
    "KlirProspect",
    "KlirProspect"
  ],
  [
    "Stripe",
    "Stripe"
  ],
  [
    "Vendeur : Klirline Inc., entreprise incorporée, numéro d'entreprise (NE) 777880576RC0001, 4848 rue de Castille, Montréal (Québec) H1G 3B7. Pour nous joindre : contact@klirline.ca.",
    "Seller: Klirline Inc., an incorporated company, business number (NE) 777880576RC0001, 4848 rue de Castille, Montreal (Quebec) H1G 3B7. Contact: contact@klirline.ca."
  ],
  [
    "Prix en dollars canadiens. Aucune TPS ni TVQ n'est facturée : Klirline Inc. est un petit fournisseur, non inscrit aux fichiers de la TPS/TVQ. Le prix affiché est le prix payé.",
    "Prices in Canadian dollars. No GST or QST is charged: Klirline Inc. is a small supplier, not registered for GST/QST. The price shown is the price paid."
  ],
  [
    "Si l'inscription aux taxes devient obligatoire, les prix pourront être ajustés pour ajouter les taxes applicables, avec un préavis par courriel avant tout renouvellement concerné.",
    "If tax registration becomes mandatory, prices may be adjusted to add the applicable taxes, with email notice before any renewal concerned."
  ],
  [
    "Abonnements mensuels ou annuels renouvelés automatiquement jusqu'à l'annulation.",
    "Monthly or yearly subscriptions renew automatically until cancellation."
  ],
  [
    "Annulation à tout moment depuis « Gérer mon abonnement » : effective à la fin de la période déjà payée, sans frais.",
    "Cancel any time from “Manage my subscription”: effective at the end of the period already paid, with no fee."
  ],
  [
    "Changement de forfait : une hausse prend effet tout de suite (montant au prorata) ; une baisse s'applique au renouvellement ou sous forme de crédit Stripe.",
    "Plan change: an increase takes effect immediately (prorated amount); a decrease applies at renewal or as a Stripe credit."
  ],
  [
    "Crédits : non remboursables et sans valeur monétaire, sous réserve des droits prévus par la Loi sur la protection du consommateur du Québec et des lois applicables.",
    "Credits: non-refundable and with no cash value, subject to rights under Quebec’s Consumer Protection Act and applicable laws."
  ],
  [
    "Les crédits déjà versés restent au compte après une annulation ou un retour au forfait Gratuit.",
    "Credits already granted stay on the account after cancellation or a return to the Free plan."
  ],
  [
    "Fonctions marquées « à venir » : non incluses tant qu'elles ne sont pas publiées.",
    "Features marked “coming later”: not included until they are published."
  ],
  [
    "Paiement traité par Stripe ; KlirProspect ne voit ni ne conserve votre numéro de carte.",
    "Payment is processed by Stripe; KlirProspect neither sees nor stores your card number."
  ],
  [
    "Support par courriel à contact@klirline.ca : réponse en 1 jour ouvrable (lundi au vendredi, 9 h à 17 h, heure de l'Est), 4 h ouvrables pour les clients du pilote.",
    "Email support at contact@klirline.ca: reply within 1 business day (Monday to Friday, 9 a.m. to 5 p.m. Eastern Time), 4 business hours for pilot customers."
  ],
  [
    "Droit applicable : lois du Québec et lois fédérales applicables ; tribunaux du district judiciaire de Montréal, sans limiter les droits que la loi accorde aux consommateurs.",
    "Applicable law: the laws of Quebec and applicable federal laws; courts of the judicial district of Montreal, without limiting rights the law grants consumers."
  ],
  [
    "KlirProspect est un service de Klirline Inc., 4848 rue de Castille, Montréal (Québec) H1G 3B7, Canada. En vigueur le 14 novembre 2026 (dernière mise à jour).",
    "KlirProspect is a service of Klirline Inc., 4848 rue de Castille, Montreal (Quebec) H1G 3B7, Canada. In effect on 14 November 2026 (last update)."
  ],
  [
    "1. Renseignements que nous recueillons",
    "1. Information we collect"
  ],
  [
    "Nous ne recueillons ni ne conservons vos numéros de carte : le paiement est traité directement par Stripe. Nous n'utilisons pas de témoins (cookies) publicitaires ni d'outil de pistage tiers.",
    "We neither collect nor store your card numbers: payment is processed directly by Stripe. We do not use advertising cookies or third-party tracking."
  ],
  [
    "2. Données d'entreprises traitées",
    "2. Business data we process"
  ],
  [
    "3. Pourquoi nous les utilisons",
    "3. Why we use them"
  ],
  [
    "Nous ne vendons pas vos renseignements personnels.",
    "We do not sell your personal information."
  ],
  [
    "4. Fournisseurs et hébergement",
    "4. Providers and hosting"
  ],
  [
    "5. Conservation",
    "5. Retention"
  ],
  [
    "Vos données sont conservées tant que votre compte est actif. Journaux techniques de sécurité : 90 jours au plus. Copies de sauvegarde chiffrées : effacées automatiquement après 90 jours. Pièces de facturation : 6 ans, comme l'exigent les lois fiscales et comptables.",
    "Your data is kept while your account is active. Technical security logs: 90 days at most. Encrypted backup copies: erased automatically after 90 days. Billing records: 6 years, as tax and accounting laws require."
  ],
  [
    "6. Vos droits",
    "6. Your rights"
  ],
  [
    "Supprimer votre compte",
    "Delete your account"
  ],
  [
    "Vous pouvez supprimer votre compte KlirProspect à tout moment, de deux façons :",
    "You can delete your KlirProspect account at any time, in two ways:"
  ],
  [
    "7. Responsable de la protection des renseignements personnels",
    "7. Person in charge of protection of personal information"
  ],
  [
    "8. Application Android",
    "8. Android application"
  ],
  [
    "L'application KlirProspect pour Android affiche ce même site web ; elle ne recueille aucune donnée supplémentaire (ni contacts, ni position, ni photos).",
    "The KlirProspect Android application shows this same website; it collects no additional data (no contacts, location or photos)."
  ],
  [
    "9. Modifications",
    "9. Changes"
  ],
  [
    "Nous publierons toute modification sur cette page avec sa date de mise à jour.",
    "We will publish any change on this page with its update date."
  ],
  [
    "Klirline Inc., 4848 rue de Castille, Montréal (Québec) H1G 3B7, Canada. NE 777880576RC0001. Courriel :",
    "Klirline Inc., 4848 rue de Castille, Montreal (Quebec) H1G 3B7, Canada. NE 777880576RC0001. Email:"
  ],
  [
    "Adoptée par Philippe Davenson Azor, chef de la direction (CEO), le 14 novembre 2026, date de sa publication sur ce site. Publiée en application de la Loi sur la protection des renseignements personnels dans le secteur privé (art. 3.2 et 3.3).",
    "Adopted by Philippe Davenson Azor, chief executive officer (CEO), on 14 November 2026, the date it was published on this site. Published under the Act respecting the protection of personal information in the private sector (ss. 3.2 and 3.3)."
  ],
  [
    "1. Rôles",
    "1. Roles"
  ],
  [
    "2. Cycle de vie des renseignements",
    "2. Information life cycle"
  ],
  [
    "Durée du compte ; sauvegardes 90 jours ; pièces de facturation 6 ans.",
    "For the life of the account; backups 90 days; billing records 6 years."
  ],
  [
    "3. Mesures de sécurité",
    "3. Security measures"
  ],
  [
    "4. Demandes des personnes",
    "4. Requests from individuals"
  ],
  [
    "5. Plaintes",
    "5. Complaints"
  ],
  [
    "Les plaintes sont adressées au responsable de la protection des renseignements personnels. Accusé de réception sous 5 jours ouvrables ; réponse sous 30 jours.",
    "Complaints go to the person in charge of protection of personal information. Acknowledgement within 5 business days; reply within 30 days."
  ],
  [
    "6. Projets technologiques",
    "6. Technology projects"
  ],
  [
    "7. Formation et revue",
    "7. Training and review"
  ],
  [
    "La politique, le registre des incidents et la liste des fournisseurs sont revus chaque année, et après tout incident.",
    "The policy, the incident register and the provider list are reviewed every year, and after any incident."
  ],
  [
    "Utilisation",
    "Use"
  ],
  [
    "Communication",
    "Disclosure"
  ],
  [
    "Conservation",
    "Retention"
  ],
  [
    "Destruction",
    "Destruction"
  ],
  [
    "Règle",
    "Rule"
  ],
  [
    "Responsable de la protection des renseignements personnels",
    "Person in charge of protection of personal information"
  ],
  [
    "politique de gouvernance des renseignements personnels",
    "personal information governance policy"
  ],
  [
    "politique de confidentialité",
    "privacy policy"
  ],
  [
    "Il n'y a plus de plafond mensuel : le nombre de recherches dépend du solde de crédits. Un garde-fou anti-abus limite chaque compte à 30 recherches par heure et 200 par jour. Le solde ne se recharge pas automatiquement.",
    "There is no longer a monthly cap: the number of searches depends on the credit balance. An anti-abuse guard limits each account to 30 searches per hour and 200 per day. The balance does not refill automatically."
  ],
  [
    "Les messages préparés sont des brouillons à relire. Aucun courriel commercial n'est envoyé par l'application. Vérifiez vous-même les coordonnées et les conditions applicables avant tout contact externe.",
    "Prepared messages are drafts to review. The application sends no commercial email. Check the contact details and applicable conditions yourself before any external contact."
  ],
  [
    "Le tarif est 5 + 1 crédit par tranche de 10 résultats demandés (",
    "The price is 5 + 1 credit per 10 results requested ("
  ],
  [
    "5 + ceil(quantité / 10)",
    "5 + ceil(quantity / 10)"
  ],
  [
    "Connectez-vous pour gérer votre abonnement.",
    "Sign in to manage your subscription."
  ],
  [
    "Copier ",
    "Copy "
  ],
  [
    " recherche(s) démo vers ce compte",
    " demo search(es) to this account"
  ],
  [
    "Données resynchronisées. ",
    "Data resynced. "
  ],
  [
    " recherche(s) sur ce compte.",
    " search(es) on this account."
  ],
  [
    "Données resynchronisées. Aucune recherche enregistrée sur ce compte pour l'instant.",
    "Data resynced. No search is saved on this account yet."
  ],
  [
    " Les recherches de cet appareil sont conservées.",
    " Searches on this device are kept."
  ],
  [
    " Les recherches restent sur cet appareil et seront réessayées.",
    " Searches stay on this device and will be retried."
  ],
  [
    "e-mail vérifié",
    "email verified"
  ],
  [
    "e-mail à vérifier",
    "email to verify"
  ],
  [
    "Jobs_disabled",
    "Jobs disabled"
  ],
  [
    "Le moteur est éteint",
    "The engine is off"
  ],
  [
    "Demander à Klir…",
    "Ask Klir…"
  ],
  [
    "Assistant",
    "Assistant"
  ],
  [
    "Le moteur est éteint. Aucune recherche lancée, aucun crédit réservé.",
    "The engine is off. No search was started and no credit was reserved."
  ],
  [
    "Connectez-vous. Aucune recherche lancée.",
    "Sign in. No search was started."
  ],
  [
    "Ce lieu n'est pas l'un des sept centres pris en charge. Aucune recherche lancée.",
    "This place is not one of the seven supported centers. No search was started."
  ],
  [
    "La quantité doit rester entre 10 et 40. Aucune recherche lancée.",
    "The quantity must stay between 10 and 40. No search was started."
  ],
  [
    "Trop de recherches en une minute. Réessayez dans un instant. Aucun nouveau crédit réservé.",
    "Too many searches in one minute. Try again in a moment. No new credit was reserved."
  ],
  [
    "Garde-fou anti-abus : 30 recherches par heure au maximum. Réessayez plus tard. Aucun crédit réservé.",
    "Anti-abuse guard: 30 searches per hour at most. Try again later. No credit was reserved."
  ],
  [
    "Garde-fou anti-abus : 200 recherches par jour au maximum. Réessayez demain. Aucun crédit réservé.",
    "Anti-abuse guard: 200 searches per day at most. Try again tomorrow. No credit was reserved."
  ],
  [
    "Lieu refusé par le serveur. Aucune recherche lancée.",
    "The server rejected the place. No search was started."
  ],
  [
    "Le serveur de recherche n'a pas répondu. Si une demande a été acceptée, relancez la même recherche : le serveur reprend la même demande sans nouveau débit.",
    "The search server did not respond. If a request was accepted, run the same search again: the server resumes the same request without a new charge."
  ],
  [
    "La demande est en file. Relancez la même recherche dans un instant pour récupérer son résultat sans nouveau débit.",
    "The request is queued. Run the same search again in a moment to retrieve its result without a new charge."
  ],
  [
    "Recherche non terminée. Le serveur a libéré la réservation : aucun crédit n'a été débité.",
    "The search did not finish. The server released the reservation: no credit was debited."
  ],
  [
    "Cette prévisualisation lit le catalogue Overture 2026-10-21.0 : restaurants et cafés accueillant du public, dans trois cercles de 2,2 km autour des centres de Montréal, Laval et Québec. Pas les villes entières, pas Toronto, Paris ou Lyon, pas une couverture mondiale. Le site public interroge OpenStreetMap sur un autre périmètre.",
    "This preview reads the Overture 2026-10-21.0 catalog: restaurants and cafés open to the public, in three 2.2 km circles around the centers of Montreal, Laval and Quebec City. Not the whole cities, not Toronto, Paris or Lyon, not worldwide coverage. The public site queries OpenStreetMap on a different area."
  ],
  [
    "Aucun prix commercial n'est retenu sur cette page. Il n'y a plus de plafond mensuel de recherches : le solde de crédits est la limite. Un garde-fou anti-abus limite chaque compte à 30 recherches par heure et 200 par jour. © Overture Maps et fournisseurs.",
    "No commercial price is set on this page. There is no longer a monthly search cap: the credit balance is the limit. An anti-abuse guard limits each account to 30 searches per hour and 200 per day. © Overture Maps and providers."
  ],
  [
    "Pour les petites agences et les entreprises de services : recherchez des entreprises dans le catalogue Overture Maps, sélectionnez les fiches utiles et préparez vos prochaines relances dans un même espace. Une fiche ne prouve pas l'intérêt d'une entreprise pour votre offre.",
    "For small agencies and service businesses: search for companies in the Overture Maps catalog, select the useful records and prepare your next follow-ups in one place. A record does not prove that a company is interested in your offer."
  ],
  [
    "Décrivez le type d'entreprise. KlirProspect interroge un catalogue Overture Maps (version 2026-10-21.0) pour sept villes : Montréal, Laval, Québec, Toronto, Paris, Lyon et Marseille. Un autre lieu n'est pas remplacé par Montréal. Pas une couverture mondiale.",
    "Describe the type of company. KlirProspect queries an Overture Maps catalog (version 2026-10-21.0) for seven cities: Montreal, Laval, Quebec City, Toronto, Paris, Lyon and Marseille. Another place is not replaced by Montreal. Not worldwide coverage."
  ],
  [
    "Aucun appel, courriel ou campagne pendant l’essai. Aucun engagement payant. Les crédits affichés sont des unités de test ; vide, partiel et erreur ne sont pas facturés. En cas d’interruption, reprenez les mêmes paramètres pour récupérer le reçu.",
    "No call, email or campaign during the trial. No paid commitment. The credits shown are test units; empty, partial and error results are not charged. If it is interrupted, use the same parameters again to retrieve the receipt."
  ],
  [
    "Dans « Nouvelle recherche », choisissez le secteur, la ville et une quantité maximale de 10 à 40 fiches. Les villes proposées sont Montréal, Laval, Québec, Toronto, Paris, Lyon et Marseille. Un lieu absent, introuvable, ambigu ou hors de ces sept villes n'est jamais remplacé par Montréal : la recherche ne part pas. Paris sans autre précision désigne Paris, Île-de-France ; Paris au Texas ou en Ontario demande une confirmation. La recherche porte sur le périmètre affiché, sans garantie de couverture exhaustive. Pas une couverture mondiale.",
    "In “New search”, choose the sector, the city and a maximum of 10 to 40 records. The cities offered are Montreal, Laval, Quebec City, Toronto, Paris, Lyon and Marseille. A missing, unknown, ambiguous place or a place outside these seven cities is never replaced by Montreal: the search does not start. Paris with no other detail means Paris, Île-de-France; Paris in Texas or Ontario asks for confirmation. The search covers the area shown, with no guarantee of exhaustive coverage. Not worldwide coverage."
  ],
  [
    "Relisez le récapitulatif et les paramètres avancés avant de lancer. Le tarif est de 5 crédits plus 1 par tranche de 10 fiches demandées : 10 coûte 6 crédits, 30 coûte 8 crédits et 40 coûte 9 crédits. Les crédits sont réservés avant la collecte. Une collecte complète avec fiches confirme le débit ; un résultat vide, partiel ou en erreur libère la réservation et rend les crédits. Chaque lancement compte dans le garde-fou anti-abus (30 par heure, 200 par jour). Le volume demandé reste un maximum.",
    "Reread the summary and the advanced parameters before starting. The price is 5 credits plus 1 per 10 records requested: 10 costs 6 credits, 30 costs 8 credits and 40 costs 9 credits. Credits are reserved before collection. A complete collection with records confirms the charge; an empty, partial or error result releases the reservation and returns the credits. Each start counts toward the anti-abuse guard (30 per hour, 200 per day). The requested volume remains a maximum."
  ],
  [
    "Ouvrez une fiche et vérifiez les informations publiées. Un champ vide signifie que l'information manque dans la source. Un site absent de la source peut exister. La date de collecte n'est pas une date de vérification ; un score est une aide à l'examen, sans garantie d'intérêt commercial.",
    "Open a record and check the published information. An empty field means the information is missing from the source. A website missing from the source may exist. The collection date is not a verification date; a score helps you review, with no guarantee of commercial interest."
  ],
  [
    "Sélectionnez les fiches utiles et ajoutez-les au CRM. Ouvrez le lead pour conserver une note, son statut, sa prochaine action et la date de suivi. Avant de vous déconnecter, vérifiez qu'aucune erreur de synchronisation n'est affichée.",
    "Select the useful records and add them to the CRM. Open the lead to keep a note, its status, its next action and the follow-up date. Before you sign out, check that no sync error is shown."
  ],
  [
    "Exportez les fiches sélectionnées au format CSV UTF-8 (aucun fichier Excel natif proposé). Contrôlez les noms, les accents et les coordonnées dans le fichier. Reconnectez-vous avec le même compte pour vérifier que recherches et suivis sont conservés ; l'espace de démonstration reste séparé.",
    "Export the selected records as UTF-8 CSV (no native Excel file is offered). Check names, accents and contact details in the file. Sign in again with the same account to check that searches and follow-ups were kept; the demo space stays separate."
  ],
  [
    "KlirProspect repère des entreprises dans un catalogue Overture Maps (version 2026-10-21.0). © Overture Maps Foundation et fournisseurs ; licences des fournisseurs, notamment CDLA-Permissive-2.0. Ce n'est pas un registre officiel d'entreprises et cela ne garantit pas qu'un contact est joignable. Sept villes seulement : Montréal, Laval, Québec, Toronto, Paris, Lyon et Marseille. Un lieu refusé à la validation ne réserve aucun crédit et n'interroge pas une autre ville. Pas une couverture mondiale.",
    "KlirProspect finds companies in an Overture Maps catalog (version 2026-10-21.0). © Overture Maps Foundation and providers; provider licenses, including CDLA-Permissive-2.0. This is not an official business register and it does not guarantee that a contact can be reached. Seven cities only: Montreal, Laval, Quebec City, Toronto, Paris, Lyon and Marseille. A place rejected at validation reserves no credit and does not query another city. Not worldwide coverage."
  ],
  [
    "Il n'y a pas de plafond mensuel de recherches : le solde de crédits est la seule limite d'usage. Une erreur technique, une collecte vide et une collecte partielle, avec ou sans fiches, ne débitent pas de crédit. Un garde-fou anti-abus limite chaque compte à 30 lancements par heure et 200 par jour. Le solde de crédits n'est pas rechargé automatiquement.",
    "There is no monthly search cap: the credit balance is the only usage limit. A technical error, an empty collection and a partial collection, with or without records, do not debit a credit. An anti-abuse guard limits each account to 30 starts per hour and 200 per day. The credit balance is not refilled automatically."
  ],
  [
    "Un champ absent reste vide. La taille absente s'affiche « Non renseigné ». La date affichée est la date de collecte, pas une date de vérification. Deux entreprises homonymes restent distinctes tant qu'un téléphone, un courriel, un domaine ou une adresse de rue publiés ne concordent pas.",
    "A missing field stays empty. A missing size is shown as “Not provided”. The date shown is the collection date, not a verification date. Two companies with the same name stay distinct until a published phone, email, domain or street address matches."
  ],
  [
    "Le radar suit la même règle : une collecte complète avec fiches débite 5 crédits et compte comme une recherche du mois. Une collecte partielle, vide ou en erreur ne débite rien et ne compte pas. La démonstration et une session sans compte sont refusées avant l'appel, pour qu'un bouton local ne lance aucune recherche. Ce garde-fou n'est pas un contrôle de sécurité. Le solde affiché dans le navigateur n'est pas un paiement.",
    "Radar follows the same rule: a complete collection with records debits 5 credits and counts as one search for the month. A partial, empty or error collection debits nothing and does not count. The demo and a session without an account are refused before the call, so a local button starts no search. This guard is not a security control. The balance shown in the browser is not a payment."
  ],
  [
    "Cette page seule ne permet pas de changer le mot de passe. Ouvrez le lien reçu dans l’onglet et le navigateur de la demande. Si vous connaissez votre mot de passe actuel, connectez-vous d’abord.",
    "This page alone cannot change the password. Open the link you received in the tab and browser of the request. If you know your current password, sign in first."
  ],
  [
    "Si ce bouton est actif, il ouvre seulement un Checkout Stripe de test au montant serveur de 49 $ CA, pour un compte connecté de cette prévisualisation. Ce n'est pas une décision de prix commercial. Le serveur fixe le prix et n’active l’accès qu’après la confirmation Stripe. Cette page ne choisit ni le prix, ni le nombre de crédits, ni la réussite du paiement. Le solde de crédits reste la seule limite d'usage, avec le garde-fou anti-abus de 30 recherches par heure et 200 par jour. Les conditions commerciales restent à valider.",
    "If this button is active, it only opens a Stripe test Checkout at the server amount of CA$49, for a signed-in account of this preview. This is not a commercial price decision. The server sets the price and enables access only after Stripe confirmation. This page chooses neither the price, nor the number of credits, nor whether payment succeeds. The credit balance remains the only usage limit, with the anti-abuse guard of 30 searches per hour and 200 per day. Commercial terms still need to be validated."
  ],
  [
    "Le raccordement Stripe de test est préparé, mais l’achat reste fermé dans cet assemblage. Aucune clé et aucun paiement ne partent de cette page.",
    "The Stripe test connection is prepared, but purchasing stays closed in this build. No key and no payment leave this page."
  ],
  [
    "Le montant technique Stripe de test, imposé par le serveur s'il est un jour activé, est 49 $ CA en paiement ponctuel pour une durée technique de 30 jours. Ce n'est pas le prix de vente : aucun prix commercial n'est retenu ici. Le nombre de recherches vendues reste à déterminer.",
    "The technical Stripe test amount, imposed by the server if it is ever enabled, is CA$49 as a one-time payment for a technical period of 30 days. This is not the selling price: no commercial price is set here. The number of searches sold is still to be decided."
  ],
  [
    "Le parcours régional utilise Overture Maps, version 2026-10-21.0 : restaurants et cafés, dans trois cercles de rayon 2,2 km autour des centres proposés de Montréal, Laval et Québec. Maximum 40 fiches par recherche ; pas les villes entières ni une couverture mondiale.",
    "The regional path uses Overture Maps, version 2026-10-21.0: restaurants and cafés, in three circles of radius 2.2 km around the proposed centers of Montreal, Laval and Quebec City. Maximum 40 records per search; not the whole cities and not worldwide coverage."
  ],
  [
    "Les identifiants, provenances, licences et annotations des fiches sont conservés dans le CRM et les exports. Une fiche non vérifiée reste non vérifiée ; un champ inconnu reste inconnu. Aucune garantie d'exhaustivité, d'actualité des coordonnées ou de résultat commercial.",
    "Identifiers, provenance, licenses and notes on the records are kept in the CRM and the exports. An unverified record stays unverified; an unknown field stays unknown. No guarantee of completeness, of up-to-date contact details or of a commercial result."
  ],
  [
    "Le serveur calcule le coût : 5 + ceil(quantité / 10), soit 6 à 9 crédits selon la quantité demandée. Seule une recherche complète avec des fiches consomme des crédits. Vide, partiel et erreur libèrent la réservation ; une nouvelle tentative avec le même reçu ne débite pas deux fois.",
    "The server calculates the cost: 5 + ceil(quantity / 10), so 6 to 9 credits depending on the quantity requested. Only a complete search with records uses credits. Empty, partial and error release the reservation; another attempt with the same receipt is not charged twice."
  ],
  [
    "Recherche, sélection, CRM, notes, prochaines actions datées et export CSV. Aucun envoi de campagne inclus. Prix, crédits vendus, dates d'accès, support, confidentialité et remboursement restent à approuver avant paiement. Aucun renouvellement ni encaissement n'est activé.",
    "Search, selection, CRM, notes, dated next actions and CSV export. No campaign sending is included. Price, credits sold, access dates, support, privacy and refund still need approval before payment. No renewal or collection is enabled."
  ],
  [
    "Coût serveur : 6 à 9 crédits selon la quantité. Vide, partiel et erreur ne sont pas facturés. Pas de plafond mensuel : le solde de crédits est la limite ; garde-fou anti-abus de 30 recherches par heure et 200 par jour ; aucune recharge automatique.",
    "Server cost: 6 to 9 credits depending on quantity. Empty, partial and error are not charged. No monthly cap: the credit balance is the limit; anti-abuse guard of 30 searches per hour and 200 per day; no automatic refill."
  ],
  [
    "La démonstration et une session sans compte n'interrogent pas OpenStreetMap. © les contributeurs OpenStreetMap. Le pilote payant reste fermé pendant les validations techniques. Aucune fiche n'est simulée.",
    "The demo and a session without an account do not query OpenStreetMap. © OpenStreetMap contributors. The paid pilot stays closed during technical validation. No record is simulated."
  ],
  [
    "La démonstration montre l'interface et n'envoie aucune requête. Les forfaits Gratuit et Starter et leurs prix sont publiés sur la page",
    "The demo shows the interface and sends no request. The Free and Starter plans and their prices are published on the page"
  ],
  [
    "© Overture Maps Foundation et fournisseurs. Aucun nom, téléphone ou courriel n'est inventé.",
    "© Overture Maps Foundation and providers. No missing name, phone or email is invented."
  ],
  [
    "Consultez le guide pour comprendre la recherche, les crédits, l'enregistrement et l'export. Les forfaits, les prix et les conditions de vente sont publiés sur la page",
    "Read the guide to understand search, credits, saving and export. Plans, prices and terms of sale are published on the page"
  ],
  [
    "Prospection et préparation des suivis",
    "Prospecting and follow-up preparation"
  ],
  [
    "Source : catalogue Overture Maps 2026-10-21.0, © Overture Maps Foundation et fournisseurs, licences des fournisseurs (notamment CDLA-Permissive-2.0) : voir",
    "Source: Overture Maps catalog 2026-10-21.0, © Overture Maps Foundation and providers, provider licenses (including CDLA-Permissive-2.0): see"
  ],
  [
    "l'attribution Overture",
    "Overture attribution"
  ],
  [
    "Conservez l'attribution lors de la réutilisation ou du partage des données et consultez les conditions de licence. Aucun nom, téléphone ou courriel absent n'est inventé.",
    "Keep the attribution when reusing or sharing the data and read the license terms. No missing name, phone or email is invented."
  ],
  [
    "Les forfaits, leurs prix et les crédits inclus sont publiés sur la page",
    "Plans, their prices and included credits are published on the page"
  ],
  [
    "les",
    "the"
  ],
  [
    "précisent l'annulation et les remboursements. Support :",
    "specify cancellation and refunds. Support:"
  ],
  [
    "Responsable de la protection des renseignements personnels : voir la",
    "Privacy officer: see the"
  ],
  [
    "Aucun rendez-vous ni abonnement n'est réservé depuis cette page.",
    "No appointment or subscription is booked from this page."
  ],
  [
    "La quantité maximale est comprise entre 10 et 40. Une demande de 30 entreprises coûte 8 crédits. Le nombre de fiches reçu dépend des données disponibles. Ce débit a lieu seulement pour une collecte complète qui contient des fiches.",
    "The maximum quantity is between 10 and 40. A request for 30 companies costs 8 credits. The number of records received depends on the available data. This charge happens only for a complete collection that contains records."
  ],
  [
    "Une recherche ou un radar lancé depuis un compte réserve le montant sur le registre du compte avant d'interroger le catalogue, puis le confirme seulement si la collecte est complète et contient des fiches. L'abonnement se prend depuis la page",
    "A search or radar started from an account reserves the amount on the account register before querying the catalog, then confirms it only if the collection is complete and contains records. The subscription is taken from the page"
  ],
  [
    "(paiement sécurisé par Stripe). Support :",
    "(payment secured by Stripe). Support:"
  ],
  [
    "Cette page n'est pas un avis juridique.",
    "This page is not legal advice."
  ],
  [
    "pour définir le secteur, la ville et la quantité maximale.",
    "to set the sector, the city and the maximum quantity."
  ],
  [
    "Examinez le récapitulatif, la zone et le coût avant de lancer une recherche depuis un compte autorisé.",
    "Review the summary, the area and the cost before starting a search from an authorized account."
  ],
  [
    "Depuis les résultats d'un compte, sélectionnez des fiches, préparez votre suivi et exportez votre sélection.",
    "From an account's results, select records, prepare your follow-up and export your selection."
  ],
  [
    "PROSPECTS",
    "Prospects"
  ],
  [
    "QUALIFIÉS",
    "Qualified"
  ],
  [
    "OPPORTUNITÉS",
    "Opportunities"
  ],
  [
    "PIPELINE $",
    "Pipeline $"
  ],
  [
    "Espace de démonstration",
    "Demo workspace"
  ]
];
  var EN = new Map();
  for (var i = 0; i < PAIRS.length; i++) {
    EN.set(PAIRS[i][0], PAIRS[i][1]);
  }
  var lang = readStored();

  function readStored() {
    try {
      var value = localStorage.getItem(KEY);
      if (value === "fr" || value === "en") return value;
    } catch (error) {}
    return "fr";
  }

  function getLang() { return lang; }

  function t(key) {
    var text = key == null ? "" : String(key);
    if (lang === "en" && EN.has(text)) return EN.get(text);
    return text;
  }

  function applyHtmlLang() {
    try {
      if (typeof document !== "undefined" && document.documentElement) document.documentElement.lang = lang;
    } catch (error) {}
  }

  function applyStatic() {
    if (typeof document === "undefined") return;
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute("data-i18n");
      var value = t(key);
      if (el.tagName === "META") el.setAttribute("content", value);
      else if (!el.children.length) el.textContent = value;
    }
    var roots = document.querySelectorAll("[data-i18n-root]");
    for (var r = 0; r < roots.length; r++) translateTextNodes(roots[r]);
    var slot = document.getElementById("klirLangSlot");
    if (slot) slot.innerHTML = switchHtml();
    applyHtmlLang();
  }

  function translateTextNodes(root) {
    if (typeof document === "undefined" || typeof NodeFilter === "undefined") return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.parentElement && node.parentElement.closest && node.parentElement.closest("script,style")) continue;
      if (!Object.prototype.hasOwnProperty.call(node, "__klirFr")) {
        var trimmed = node.nodeValue.replace(/^\s+|\s+$/g, "");
        if (trimmed.length < 12 || !EN.has(trimmed)) continue;
        node.__klirFr = trimmed;
        node.__klirRaw = node.nodeValue;
      }
      if (!node.__klirFr) continue;
      var next = t(node.__klirFr);
      var current = node.nodeValue.replace(/^\s+|\s+$/g, "");
      if (current !== next) node.nodeValue = node.__klirRaw.replace(node.__klirFr, next);
    }
  }

  function setLang(next) {
    if (next !== "fr" && next !== "en") return lang;
    if (next === lang) return lang;
    lang = next;
    try { localStorage.setItem(KEY, next); } catch (error) {}
    applyStatic();
    try { window.dispatchEvent(new CustomEvent("klir-lang-change")); } catch (error) {}
    return lang;
  }

  function switchHtml() {
    var label = lang === "en" ? "Language" : "Langue";
    function btn(code) {
      var on = lang === code;
      return '<button type="button" data-set-lang="' + code + '" class="' + (on ? "on" : "") + '" aria-pressed="' + (on ? "true" : "false") + '">' + code.toUpperCase() + "</button>";
    }
    return '<span class="lang-switch" role="group" aria-label="' + label + '">' + btn("fr") + '<span class="lang-switch-sep" aria-hidden="true">|</span>' + btn("en") + "</span>";
  }

  window.KlirI18n = {
    t: t,
    tx: t,
    getLang: getLang,
    setLang: setLang,
    switchHtml: switchHtml,
    applyStatic: applyStatic,
    pairs: function () { return PAIRS; },
    has: function (key) { return EN.has(key); }
  };
  if (typeof document !== "undefined") {
    document.addEventListener("click", function (event) {
      var btn = event.target && event.target.closest && event.target.closest("[data-set-lang]");
      if (!btn) return;
      var next = btn.getAttribute("data-set-lang");
      if (next === "fr" || next === "en") setLang(next);
    });
  }
  applyHtmlLang();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", applyStatic);
    else applyStatic();
  }
})();
