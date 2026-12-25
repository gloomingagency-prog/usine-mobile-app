import type { Textes } from './textes';

export const EN: Textes = {
  nav: {
    support: 'Support',
    suppression: 'Delete account',
    legal: 'Legal',
    changerLangue: 'Français',
  },
  pied: {
    editeur: (marque, denom, forme) => `${marque} is a trading name of ${denom}, ${forme}.`,
  },

  accueil: {
    metaTitre: 'Marnwell Studio — joyful learning apps for children',
    metaDescription:
      'Marnwell Studio builds small, joyful learning apps for children aged 6 to 12. No ads, no tracking, no dark patterns.',
    sourcil: 'Independent studio · Founded 2026',
    titreDebut: 'Children are already talking to machines.',
    titreMilieu: 'We teach them to ',
    titreEclat: 'think while they do it',
    chapeau: (marque) =>
      `${marque} builds small, joyful learning apps for 6 to 12 year olds. The kind we would hand to our own children — and the kind we would want a parent to trust without reading the fine print.`,
    ctaPortfolio: 'See what we make',
    ctaContact: 'Talk to us',
    atelierTitre: 'A vague wish becomes a clear request',
    morceaux: ['Draw a fox', 'wearing a red scarf', 'in watercolour', 'at sunrise'],
    atelierCitation: 'draw something cool',
    atelierNote:
      'to a request a machine can actually follow — is a thinking skill. It is the one our first app is built around.',
    vitrineTitre: 'What we make',
    vitrineIntro:
      'One app at a time, finished properly. We would rather publish a small catalogue we are proud of than a large one we have to defend.',
    pour: 'For',
    enChantier: 'In the workshop',
    surStore: 'Google Play',
    lienConfidentialite: 'Privacy',
    lienSupport: 'Support',
    defiFamille: {
      titre: 'Three AI habits for families, ages 6+',
      intro: 'Read these three questions together. Let your child explain their choice, then open the answer. No AI, account or information to enter.',
      etapes: [
        {
          titre: '1. Which request is clearer: “Give me an idea” or “Suggest three screen-free games for two people to play at home in ten minutes”?',
          corps: 'The second request. It explains the goal, the number of people, the place and the time available. Those details help a machine give a more useful answer.',
        },
        {
          titre: '2. A machine says: “The Sun goes around Earth every 24 hours.” Should you believe it, or check?',
          corps: 'Check! Earth spins, which makes the Sun appear to move across the sky. A machine can sound confident and still be wrong. Look in a reliable science book or ask a trusted grown-up.',
        },
        {
          titre: '3. To ask for a drawing idea, should you tell a machine your full name and school?',
          corps: 'No. Describe what you want to draw rather than who you are. You can ask for a picture of a red fox in the snow without sharing personal details.',
        },
      ],
      note: 'For grown-ups: try these questions again in a week. Ask your child why they chose each answer, not just whether they remember it.',
      cta: 'View PromptLandia on Google Play',
    },
    refusTitre: 'What we refuse',
    refusIntro:
      'A children’s app makes most of its money from the things we will not do. That is the whole point, so it is written here rather than buried in a policy.',
    refus: [
      {
        titre: 'No advertising',
        corps:
          'None. Not a banner, not a rewarded video, not a “partner offer”. Nothing in our apps is trying to sell your child anything.',
      },
      {
        titre: 'No tracking',
        corps:
          'No advertising identifiers, no profiling, no third-party analytics. We never sell or share personal data — there is no business model here that would tempt us to.',
      },
      {
        titre: 'No attention traps',
        corps:
          'A daily time limit that the parent sets, and that we enforce on our own servers. When the time is up, the app says so and stops. It never begs for one more minute.',
      },
      {
        titre: 'Almost nothing about your child',
        corps:
          'A first name and an avatar. No birth date, no address, no photo, no phone number. A child has no account of their own — the profile lives under a parent’s.',
      },
      {
        titre: 'No AI answering your child',
        corps:
          'Lessons are written and reviewed by people before they ship. No model improvises in front of a six year old.',
      },
      {
        titre: 'Leaving is one tap',
        corps:
          'Erase the account, every profile and everything ever written, from inside the app or from this site. Immediately, with no copy kept.',
      },
    ],
    refusSuppressionLien: 'from this site',
    contactTitre: 'Talk to a person',
    contactIntro:
      'Every message is read and answered by someone who worked on the app. No ticket number, no chatbot, no queue.',
  },

  support: {
    metaTitre: 'Support',
    metaDescription: 'Get help with a Marnwell Studio app, or ask a question about your data.',
    titre: 'Support',
    chapeau: 'A person reads every message, and answers. There is no ticket number and no chatbot.',
    ecrireTitre: 'Write to us',
    ecrireNote:
      'Telling us which app you use, and what happened just before the problem, saves a round trip.',
    questionsTitre: 'Common questions',
    questions: [
      {
        titre: 'My child’s progress disappeared',
        corps:
          'Progress is stored on our servers and tied to the parent account. Signing back in on any device restores it. If it is still missing, write to us before creating a new profile — creating one does not bring the old one back.',
      },
      {
        titre: 'How do I change the daily time limit?',
        corps:
          'A parent sets it when the child profile is created, and can change it at any time in Account settings. The free plan is a real daily allowance, not a trial.',
      },
      {
        titre: 'How do I cancel a subscription?',
        corps:
          'Subscriptions are billed by Google Play or the App Store, never by us — we never see your payment details. Cancel from your store account; access continues until the end of the period you already paid for.',
      },
      {
        titre: 'How do I delete my account and our data?',
        corps: 'From inside the app, or by email.',
      },
    ],
    suppressionLien: 'Full instructions here',
    confidentialiteTitre: 'Privacy',
  },

  suppression: {
    metaTitre: 'Delete your account',
    metaDescription:
      'How to delete your Marnwell Studio account and all associated data, from inside the app or by email.',
    titre: 'Delete your account',
    chapeau: 'You can erase your account and everything attached to it, without asking anyone.',
    dansAppTitre: 'From inside the app — immediate',
    dansAppCorps: 'Open Profile → Account settings → Delete my account, and confirm.',
    dansAppNote:
      'The deletion happens straight away. This part of the app is behind a parental check, so a child cannot trigger it by accident.',
    parMailTitre: 'By email — if you no longer have the app',
    parMailCorps: 'from the email address of the account, with the subject',
    parMailObjet: 'Delete my account',
    effaceTitre: 'What is deleted',
    efface: [
      'The parent account and its sign-in credentials.',
      'Every child profile: first name, avatar, and all progress.',
      'Finished lessons, experience points, streaks, badges and rewards.',
      'Everything your child wrote in the app.',
      'Daily learning time records.',
    ],
    effaceNote: 'Nothing is kept as a copy, and nothing can be restored afterwards.',
    conserveTitre: 'What is not deleted',
    conserve: [
      'Anonymous crash reports, which carry no account or profile identifier and are kept at most 90 days.',
      'Purchase records held by Google Play or the App Store. Those belong to the store, not to us — deleting your account does not cancel a subscription. Cancel it from the store.',
    ],
    appsTitre: 'Which apps this covers',
    voirPolitique: 'privacy policy',
    publiePar: (denom) => `Published by ${denom}.`,
  },

  suppressionDonnees: {
    metaTitre: 'Delete some of my data',
    metaDescription:
      'How to delete a child profile or part of your PromptLandia data without deleting your Marnwell Studio account.',
    titre: 'Delete some of your data',
    chapeau: 'PromptLandia, by Marnwell Studio: you can erase part of your data and keep your account.',
    enfantTitre: 'Delete a child profile — from inside the app, immediate',
    enfantCorps: 'Open Profile → Account settings → tap the child’s profile → Delete this profile, and confirm.',
    enfantNote:
      'Behind a parental check, so a child cannot trigger it. The parent account and the other profiles stay untouched.',
    enfantEfface: [
      'The child’s first name and avatar.',
      'Their progress: finished lessons, experience points, streaks, badges and rewards.',
      'Everything they wrote in the Workshop.',
      'Their daily learning time records and the parent report built from them.',
    ],
    parMailTitre: 'Any other data — by email',
    parMailCorps: 'from the email address of the account, with the subject',
    parMailObjet: 'Delete some of my data',
    parMailExemples: [
      'Say what you want erased, for example: the texts written in the Workshop, or the learning time history.',
      'We reply by email once the deletion is done.',
    ],
    parMailDelai: 'Timeframe: usually within two working days, and within one month at the latest.',
    conserveTitre: 'What is not deleted',
    conserve: [
      'The parent account (email address and credentials): to erase it, delete the account.',
      'Anonymous crash reports, with no account or profile identifier, kept at most 90 days.',
      'Purchase records held by Google Play or the App Store, which belong to the store.',
    ],
    compteEntier: 'To erase everything, account included:',
    compteEntierLien: 'delete your account',
  },

  legal: {
    metaTitre: 'Legal',
    metaDescription: 'Legal notice, website privacy and terms of use for Marnwell Studio.',
    titre: 'Legal',
    chapeau:
      'Who publishes this site, what it collects, and the terms that apply. Written to be read.',
    index: [
      {
        href: '/legal/notice',
        titre: 'Legal notice',
        resume: 'The company behind the apps, its registration details, and who hosts this site.',
      },
      {
        href: '/legal/privacy',
        titre: 'Website privacy',
        resume: 'What this website collects — and why the answer is almost nothing.',
      },
      {
        href: '/legal/terms',
        titre: 'Terms of use',
        resume: 'The terms that apply to this site and to the apps we publish.',
      },
    ],

    mentions: {
      metaTitre: 'Legal notice',
      titre: 'Legal notice',
      chapeau: 'Everything on this page can be checked against a public register.',
      editeurTitre: 'Publisher',
      formeLabel: 'Legal form',
      etatLabel: 'State of incorporation',
      idLabel: 'State ID',
      depotLabel: 'Filing number',
      siegeLabel: 'Registered address',
      agentLabel: 'Registered agent',
      contactLabel: 'Contact',
      publicationTitre: 'Publication',
      publicationCorps:
        'This site is published by the company named above, which is also the publisher of every app listed on it, and is responsible for its content.',
      hebergeurTitre: 'Hosting',
      hebergeurCorps:
        'This site is hosted by Vercel Inc., San Francisco, California, United States (vercel.com). Application data is stored in Frankfurt, Germany.',
      proprieteTitre: 'Intellectual property',
      proprieteCorps:
        'The name Marnwell Studio, the names of the apps, their content, illustrations and code are the property of the publisher. Reproduction requires written permission — except for press coverage, for which you are welcome to use our names and describe our apps.',
    },

    confidentialite: {
      metaTitre: 'Website privacy',
      titre: 'Website privacy',
      chapeau:
        'This page is about the website you are reading. Each app has its own policy, linked below.',
      siteTitre: 'What this site collects',
      siteCorps: [
        'No cookies. This site sets none — not for analytics, not for preferences, not for advertising. There is no banner to dismiss because there is nothing to consent to.',
        'No analytics. We do not run Google Analytics or any equivalent. We do not know how many of you are reading this, and we can live with that.',
        'No accounts, no forms. There is nothing to sign up for here, and no field to fill in. Writing to us means using your own email client, and we then hold only the message you chose to send.',
        'Server logs. Our host records technical connection data (IP address, date, page requested) for a short period, for security and to keep the service running. We do not use it to build any profile.',
      ],
      appsTitre: 'The apps',
      appsCorps:
        'The apps collect more than this website does — they have to, to save your child’s progress. Each one publishes its own policy, and each says exactly what it collects and what it refuses to:',
      droitsTitre: 'Your rights',
      droitsCorps:
        'You can ask us what we hold about you, ask for it to be corrected, or ask for it to be erased. Write to the address above and a person answers. You can also erase everything yourself, without asking, from the account deletion page.',
    },

    conditions: {
      metaTitre: 'Terms of use',
      titre: 'Terms of use',
      chapeau:
        'Plain terms for this site and for our apps. If something here reads as unfair to you, tell us — we would rather change it than defend it.',
      sections: [
        {
          titre: 'Who we are',
          corps:
            'This site and the apps listed on it are published by the company named in our legal notice. Using them means accepting these terms.',
        },
        {
          titre: 'Using our apps',
          corps:
            'Our apps are designed for children aged 6 to 12, used under the responsibility of a parent or guardian. An adult opens the account and stays in control of it. Anyone opening an account confirms they are an adult and are the child’s parent or guardian.',
        },
        {
          titre: 'What you may do',
          corps:
            'You get a personal, non-exclusive licence to use our apps on your family’s devices, for as long as you like. You may not resell them, copy their content, or take them apart to rebuild them elsewhere.',
        },
        {
          titre: 'Free and paid',
          corps:
            'A real, permanent free tier exists — it is not a trial. Subscriptions are optional, and are billed by Google Play or the App Store under their own terms. We never see or store your payment details, and we cannot cancel or refund a subscription on your behalf: that is done from your store account.',
        },
        {
          titre: 'What your child writes',
          corps:
            'What your child writes in our apps stays yours. We store it so the app can show it back to you, and we delete it when you delete the account. We do not publish it, sell it, or use it to train anything.',
        },
        {
          titre: 'What we promise, and what we cannot',
          corps:
            'We build carefully and we test before we ship. We cannot promise the service will never be interrupted, and we are not liable for indirect losses. Nothing here removes rights the law gives you as a consumer — where the two disagree, the law wins.',
        },
        {
          titre: 'Ending it',
          corps:
            'You can stop at any moment by deleting your account, which erases everything. We may close an account that is used to harm someone, and we will say why.',
        },
        {
          titre: 'Changes and applicable law',
          corps:
            'If these terms change, the date below changes with them, and a change that reduces your rights is announced in the app before it takes effect. These terms are governed by the laws of the State of New Mexico, United States, without prejudice to the mandatory consumer protections of your country of residence.',
        },
      ],
      maj: 'Last updated: 19 August 2026',
    },
  },
};
