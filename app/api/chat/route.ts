import { anthropic } from "@ai-sdk/anthropic"
import { generateText } from "ai"
import { type NextRequest, NextResponse } from "next/server"

const FMK_KNOWLEDGE_BASE = `
FMK Group est une entreprise de communication stratégique basée en Afrique. Voici nos informations principales :

CONTACT :
- Email: contact@fmkgroup.com
- Téléphone: +225 07 07 90 47 68

NOS EXPERTISES :
1. Communication politique et institutionnelle
   - Définition et mise en œuvre de stratégies de communication politique et institutionnelle
   - Construction et entretien de relations avec les acteurs clés

2. Communication corporate et de marque
   - Construction et promotion d'image de marque
   - Création de contenus pertinents et engageants
   - Campagnes de communication efficaces

3. Communication digitale et réseaux sociaux
   - Développement de présence en ligne
   - Interaction avec les communautés
   - Création de contenus adaptés aux supports digitaux
   - Stratégies de communication sur les réseaux sociaux

4. Relations presse et publiques
   - Développement de notoriété auprès des médias et du grand public
   - Création de communiqués de presse percutants
   - Organisation d'événements médiatiques

5. Gestion de crise
   - Anticipation et gestion des situations de crise
   - Plans de communication de crise efficaces
   - Gestion d'image de marque en situation de crise

6. Formation et coaching
   - Formations sur mesure en communication
   - Coaching en prise de parole en public
   - Gestion des relations avec les médias
   - Communication de crise

NOS SERVICES :

COMMUNICATION INSTITUTIONNELLE ET CORPORATE :
- Stratégie de communication : Plans stratégiques adaptés aux besoins spécifiques
- Audit de communication : Analyse des pratiques existantes
- Relations publiques : Gestion des relations avec médias et influenceurs

COMMUNICATION DIGITALE :
- Gestion des réseaux sociaux : Stratégies sur plateformes sociales
- Création de contenu digital : Publications sociales, articles de blog
- Marketing numérique : SEO, SEA, campagnes d'e-mailing

PRODUCTION AUDIOVISUELLE :
- Vidéo institutionnelle : Films d'entreprise, documentaires, interviews
- Teasers & campagnes vidéo : Vidéos promotionnelles créatives
- Captation d'événements : Enregistrements professionnels

ORGANISATION D'ÉVÉNEMENTS :
- Événements corporate et institutionnels : Conférences, panels, lancements
- Coordination d'événements publics et politiques
- Gestion des relations presse pour événements

FORMATION EN COMMUNICATION :
- Formation en communication de crise
- Média training pour dirigeants
- Renforcement de capacité en stratégie digitale

NOS CLIENTS :
- Acteurs politiques
- Particuliers
- Secteurs publics et privés

POURQUOI CHOISIR FMK GROUP :
- Expertise sectorielle : Compréhension des dynamiques politiques, institutionnelles, corporate et digitales
- Solutions personnalisées : Approche sur mesure pour chaque client
- Approche innovante : Intégration des dernières tendances et technologies
- Expérience prouvée : Plus de 10 ans d'expérience à travers plusieurs pays

Notre mission : Être votre partenaire stratégique pour une communication politique, institutionnelle, corporate et digitale en Afrique.
`

export async function POST(request: NextRequest) {
  try {
    const { message, history } = await request.json()

    // Abort if no Anthropic key configured
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        {
          status: "error",
          response:
            "Clé API Anthropic manquante : ajoutez ANTHROPIC_API_KEY dans vos variables d’environnement Vercel/`.env.local` puis réessayez.",
        },
        { status: 500 },
      )
    }

    // Construct conversation context
    let conversationContext = "Historique de la conversation:\n"
    if (history && history.length > 0) {
      const recentHistory = history.slice(-5) // Keep last 5 messages for context
      conversationContext += recentHistory
        .map((msg: any) => `${msg.role === "user" ? "Client" : "Assistant"}: ${msg.content}`)
        .join("\n")
    }

    const prompt = `Tu es l'assistante virtuelle officielle de FMK Group, une entreprise de communication stratégique en Afrique. Tu dois répondre de manière professionnelle, chaleureuse et utile aux questions des clients.

INSTRUCTIONS IMPORTANTES :
- Réponds toujours en français
- Sois professionnel mais chaleureux
- Utilise les informations de la base de connaissances FMK Group
- Si tu ne connais pas une information spécifique, dirige vers le contact direct
- Propose des solutions concrètes
- Sois concis mais informatif
- Utilise un ton conversationnel adapté au contexte africain

BASE DE CONNAISSANCES FMK GROUP :
${FMK_KNOWLEDGE_BASE}

${conversationContext}

Question actuelle du client : ${message}

Réponds de manière utile et engageante :`

    const result = await generateText({
      model: anthropic("claude-3-haiku-20240307", {
        apiKey: process.env.ANTHROPIC_API_KEY,
      }),
      prompt,
      maxTokens: 500,
      temperature: 0.7,
    })

    return NextResponse.json({
      response: result.text,
      status: "success",
    })
  } catch (error) {
    console.error("Erreur API Chat:", error)
    return NextResponse.json(
      {
        response:
          "Je rencontre des difficultés techniques. Veuillez nous contacter directement à contact@fmkgroup.com ou au +225 07 07 90 47 68.",
        status: "error",
      },
      { status: 500 },
    )
  }
}
