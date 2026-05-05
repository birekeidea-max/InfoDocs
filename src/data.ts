/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Procedure, News, SocialContent } from './types';

export const socialContent: SocialContent[] = [
  {
    id: 'soc-1',
    title: 'Masculinité Positive : Redéfinir la Force',
    excerpt: 'Comment les jeunes hommes congolais peuvent contribuer à une société plus juste sans violence.',
    category: 'masculinité',
    tags: ['Jeunesse', 'Non-violence', 'Respect'],
    content: `La masculinité positive invite l'homme à se détacher des stéréotypes de domination. En RDC, être un homme fort signifie :
- Protéger sans dominer.
- Communiquer ses émotions sans honte.
- Respecter l'autonomie des femmes.
- S'engager contre les violences basées sur le genre (VBG).`
  },
  {
    id: 'soc-2',
    title: 'Gestion des Conflits en Milieu Universitaire',
    excerpt: 'Conseils pratiques pour résoudre les malentendus entre étudiants de manière pacifique.',
    category: 'conflits',
    tags: ['Éducation', 'Paix', 'Dialogue'],
    content: `Les conflits sont naturels, mais leur gestion détermine notre maturité. Pour résoudre un conflit à l'université :
1. **L'Écoute active** : Laissez l'autre s'exprimer sans l'interrompre.
2. **Le Calme** : Ne répondez jamais sous le coup de la colère.
3. **Médiation** : Si nécessaire, sollicitez un représentant des étudiants ou un conseiller.
4. **Le Compromis** : Cherchez une solution où chacun gagne un peu.`
  },
  {
    id: 'soc-3',
    title: 'Égalité des Genres : Pourquoi c\'est l\'affaire de tous',
    excerpt: 'Comprendre que le développement de la RDC passe par l\'autonomisation des femmes.',
    category: 'genre',
    tags: ['Développement', 'Égalité', 'Société'],
    content: `L\'égalité des genres n\'est pas un combat contre les hommes, c\'est un combat pour la justice.
- Plus de 50% de la population congolaise est féminine.
- Une femme instruite booste l\'économie locale.
- La complémentarité dans les décisions familiales stabilise le foyer.
Encourageons nos sœurs dans les sciences, la politique et l\'entrepreneuriat.`
  },
  {
    id: 'soc-4',
    title: 'Relations Sociales : L\'importance du Voisinage',
    excerpt: 'En RDC, le voisin est un parent. Comment cultiver la solidarité communautaire.',
    category: 'relations',
    tags: ['Communauté', 'Solidarité', 'Tradition'],
    content: `La solidarité est le socle de notre société. Pour entretenir de bonnes relations de voisinage :
- **Le Salu** : Un simple "Bonjour" peut prévenir bien des conflits.
- **L'Entraide** : Être présent lors des deuils ou des célébrations.
- **La Discrétion** : Éviter les porteurs de nouvelles qui divisent.
- **La Médiation locale** : Résoudre les problèmes par le dialogue avant d'impliquer les autorités.`
  }
];

export const news: News[] = [
  {
    id: 'news-1',
    title: 'CENI : Début de l\'enrôlement dans l\'Aire Opérationnelle 1',
    content: 'La Commission Électorale Nationale Indépendante (CENI) annonce le début de l\'enrôlement des électeurs pour Kinshasa et le Kongo Central à partir du 15 mai. Préparez votre ancienne carte ou un acte de naissance.',
    date: '2026-05-01',
    source: 'CENI RDC',
    type: 'alerte',
    category: 'civil'
  },
  {
    id: 'news-2',
    title: 'ESU : Prolongation de la période d\'inscription au Premier Bachelier',
    content: 'Le Ministère de l\'Enseignement Supérieur et Universitaire (ESU) accorde une dérogation de 15 jours supplémentaires pour les inscriptions dans les institutions publiques.',
    date: '2026-04-28',
    source: 'Ministère de l\'ESU',
    type: 'mise-a-jour',
    category: 'education'
  },
  {
    id: 'news-3',
    title: 'Nouveaux tarifs pour les Certificats de résidence',
    content: 'Une légère hausse des frais administratifs pour les certificats de résidence a été observée dans certaines communes de Kinshasa. Les frais passent de 5.000 FC à 7.500 FC.',
    date: '2026-05-02',
    source: 'Hôtel de Ville',
    type: 'info',
    category: 'civil'
  },
  {
    id: 'news-4',
    title: 'Nouveaux postes de capture pour le passeport à Goma et Lubumbashi',
    content: 'Le Ministère des Affaires Étrangères annonce l\'ouverture de deux nouveaux centres de capture biométrique pour réduire les files d\'attente dans les provinces de l\'Est et du Sud.',
    date: '2026-05-01',
    source: 'Min. Affaires Étrangères',
    type: 'info',
    category: 'voyage'
  },
  {
    id: 'news-5',
    title: 'Facilitation de passage à la frontière de Kasindi',
    content: 'Suite aux accords bilatéraux, les petits commerçants transfrontaliers bénéficient désormais d\'une procédure simplifiée avec le seul jeton de circulation CPGL.',
    date: '2026-04-30',
    source: 'DGM RDC',
    type: 'mise-a-jour',
    category: 'frontiere'
  },
  {
    id: 'news-6',
    title: 'Lancement d\'une plateforme numérique pour les actes d\'état civil',
    content: 'Une phase pilote commence à Kinshasa pour la numérisation des registres de naissance. Les citoyens pourront bientôt demander leurs copies d\'actes en ligne.',
    date: '2026-05-03',
    source: 'Ministère de l\'Intérieur',
    type: 'mise-a-jour',
    category: 'civil'
  }
];

export const procedures: Procedure[] = [
  {
    id: 'passport-biometrique',
    title: 'Passeport Biométrique',
    description: 'Document officiel requis pour tout voyage international hors zone de libre circulation.',
    category: 'voyage',
    documents: [
      { name: 'Formulaire de demande dûment rempli', isMandatory: true },
      { name: '4 photos passeport récentes', isMandatory: true },
      { name: 'Preuve de paiement des frais (Bordereau)', isMandatory: true },
      { name: 'Acte de naissance ou certificat de nationalité', isMandatory: true },
      { name: 'Ancien passeport (si renouvellement)', isMandatory: false }
    ],
    steps: [
      { title: 'Paiement à la banque', description: 'Effectuer le paiement des frais officiels dans une banque agréée (ex: Rawbank).' },
      { title: 'Retrait du formulaire', description: 'Se rendre au centre de capture avec le bordereau pour retirer le formulaire.' },
      { title: 'Capture des données', description: 'Se présenter pour la prise d\'empreintes, photo et signature numérique.' },
      { title: 'Retrait', description: 'Attendre le délai de traitement pour retirer le passeport.' }
    ],
    officialFees: '99 USD (frais officiels)',
    duration: '2 à 4 semaines',
    location: 'Ministère des Affaires Étrangères (Kinshasa) ou Centres de capture provinciaux.'
  },
  {
    id: 'tenace-universite',
    title: 'Inscription à l\'Université (Premier Bachelier)',
    description: 'Processus d\'inscription pour les nouveaux diplômés d\'État dans les établissements publics.',
    category: 'education',
    documents: [
      { name: 'Diplôme d\'État ou Attestation de réussite', isMandatory: true },
      { name: 'Bulletins de la 5è et 6è humanités', isMandatory: true },
      { name: 'Attestation de naissance', isMandatory: true },
      { name: 'Attestation de bonne vie et mœurs', isMandatory: true },
      { name: 'Certificat d\'aptitude physique', isMandatory: true },
      { name: '6 photos identité', isMandatory: true }
    ],
    steps: [
      { title: 'Achat de la fente', description: 'Acheter le formulaire d\'inscription au service de scolarité de l\'université.' },
      { title: 'Dépôt du dossier', description: 'Déposer le dossier complet avec les originaux pour vérification.' },
      { title: 'Paiement des frais d\'inscription', description: 'Payer les frais d\'inscription à la banque indiquée par l\'institution.' },
      { title: 'Confirmation', description: 'Recevoir le reçu définitif et la carte d\'étudiant provisoire.' }
    ],
    officialFees: 'Varie selon l\'institution (approx. 20-50 USD)',
    duration: '1 à 5 jours',
    location: 'Services de scolarité de l\'université visée.'
  },
  {
    id: 'carte-electeur',
    title: 'Carte d\'Électeur (Tenant lieu de carte d\'identité)',
    description: 'Indispensable pour prouver son identité et voter en RDC.',
    category: 'civil',
    documents: [
      { name: 'Ancienne carte d\'électeur', isMandatory: false, notes: 'Si disponible pour accélérer le processus' },
      { name: 'Acte de naissance', isMandatory: true, notes: 'Ou attestation de naissance' },
      { name: 'Certificat de résidence', isMandatory: true }
    ],
    steps: [
      { title: 'Identification', description: 'Se présenter à un centre d\'inscription de la CENI muni de ses documents.' },
      { title: 'Enrôlement', description: 'Prise de photo et d\'empreintes digitales.' },
      { title: 'Impression immédiate', description: 'La carte est généralement remise sur place après impression.' }
    ],
    officialFees: 'Gratuit',
    duration: '15 à 30 minutes',
    location: 'Centres d\'inscription de la CENI (période électorale).'
  },
  {
    id: 'cpgl',
    title: 'Document de voyage CPGL',
    description: 'Permet de circuler entre les pays membres de la CPGL (RDC, Rwanda, Burundi).',
    category: 'frontiere',
    documents: [
      { name: 'Carte d\'électeur en cours de validité', isMandatory: true },
      { name: 'Frais de délivrance', isMandatory: true },
      { name: '2 photos passeport', isMandatory: true }
    ],
    steps: [
      { title: 'Demande', description: 'Se présenter au poste frontalier (DGM).' },
      { title: 'Paiement', description: 'Payer les frais réglementaires à la caisse de la DGM.' },
      { title: 'Délivrance', description: 'Récupérer le document généralement en moins d\'une heure.' }
    ],
    officialFees: '10 USD',
    duration: '< 1 heure',
    location: 'Direction Générale de Migration (Postes frontaliers).'
  },
  {
    id: 'acte-naissance',
    title: 'Acte de Naissance',
    description: 'Document officiel constatant la naissance d\'un citoyen, essentiel pour la nationalité.',
    category: 'civil',
    documents: [
      { name: 'Attestation d\'accouchement (Maternité)', isMandatory: true },
      { name: 'Identité des parents', isMandatory: true },
      { name: 'Témoins (si nécessaire)', isMandatory: false }
    ],
    steps: [
      { title: 'Déclaration', description: 'Déclarer la naissance à l\'officier de l\'État Civil du ressort dans les 90 jours.' },
      { title: 'Signature', description: 'L\'officier rédige l\'acte et le signe avec le déclarant.' },
      { title: 'Délivrance', description: 'Retrait de l\'acte original et des copies certifiées.' }
    ],
    officialFees: 'Gratuit (si déclaré dans les 90 jours)',
    duration: '24 à 48 heures',
    location: 'Bureau de l\'État Civil de la Commune.'
  },
  {
    id: 'permis-conduire',
    title: 'Permis de Conduire',
    description: 'Autorisation légale de conduire un véhicule motorisé en RDC.',
    category: 'civil',
    documents: [
      { name: 'Certificat d\'aptitude physique', isMandatory: true },
      { name: 'Brevet de formation auto-école', isMandatory: true },
      { name: 'Pièce d\'identité en cours de validité', isMandatory: true },
      { name: '4 photos passeport', isMandatory: true }
    ],
    steps: [
      { title: 'Commission Spéciale', description: 'Passer les tests théoriques et pratiques devant la commission.' },
      { title: 'Paiement', description: 'Payer les frais au guichet de la Desserte routière.' },
      { title: 'Capture', description: 'Enregistrement biométrique des données.' },
      { title: 'Retrait', description: 'Délivrance après validation du dossier.' }
    ],
    officialFees: 'Environ 70-100 USD (selon catégorie)',
    duration: '1 à 2 semaines',
    location: 'Direction des Transports / Division provinciale.'
  }
];
