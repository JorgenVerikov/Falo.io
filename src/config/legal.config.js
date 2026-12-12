/**
 * FALO.IO LEGAL DOCUMENTS CONFIGURATION
 * Versioned End User License Agreement (EULA) and Terms of Service (ToS).
 */

export const LEGAL_VERSION = '2026-12-12';
export const LEGAL_EFFECTIVE_DATE = 'December 12, 2026';
export const LEGAL_CONTACT_EMAIL = 'endergaming453@gmail.com';
export const LEGAL_CONSENT_STORAGE_KEY = 'FALO_LEGAL_CONSENT_V1';

export const LEGAL_DOCUMENTS = {
  tos: {
    id: 'tos',
    tabLabel: 'Terms of Service',
    shortLabel: 'ToS',
    title: 'Terms of Service',
    subtitle: 'Governing access to Falo.io, accounts, Co-op rooms, virtual currency, and player conduct.',
    sections: [
      {
        heading: '1. Acceptance of Terms & Eligibility',
        paragraphs: [
          'These Terms of Service ("Terms") form a legally binding agreement between you ("User" or "you") and the operators of Falo.io ("Falo.io", "we", or "us"). By clicking "I Agree & Accept", creating an account, or accessing or playing Falo.io, you confirm that you have read, understood, and agree to be bound by these Terms and our End User License Agreement (EULA).',
          'You must be at least 13 years of age (or the minimum age of digital consent required in your jurisdiction, such as 16 in certain European Economic Area states) to create an account or use Falo.io independently. If you are under the age of majority in your jurisdiction, you confirm that your parent or legal guardian has reviewed and consented to these Terms on your behalf.'
        ]
      },
      {
        heading: '2. Description of the Service',
        paragraphs: [
          'Falo.io is a browser-based top-down 2D tank survival and arena combat game featuring single-player runs with optional AI squadmates, 1 to 8 player online Co-op rooms over WebSockets, tank chassis evolutions, an Armory for cosmetic themes and crew upgrades, an Enemy Glossary, and Achievements.',
          'We may modify, update, rebalance, suspend, or discontinue features of the Service at any time to maintain stability, fairness, or security.'
        ]
      },
      {
        heading: '3. Guest Mode, Accounts & Cloud Saves',
        paragraphs: [
          'You may play in Guest Mode without registering an account. Guest Mode stores progression, settings, and unlocks exclusively in your browser\'s local storage. Clearing browser data, using private browsing, or switching devices may permanently erase Guest Mode progress, and we cannot recover lost local-only saves.',
          'You may optionally register or sign in using Email and Password or Google OAuth (powered by Supabase Authentication) to enable Cloud Save synchronization. You are responsible for maintaining the confidentiality of your login credentials and for all activity occurring under your account. Provide accurate account information and notify us promptly if you suspect unauthorized access.'
        ]
      },
      {
        heading: '4. Virtual Currency & In-Game Items',
        paragraphs: [
          'Falo.io features virtual currency ("Coins") as well as virtual tank chassis unlocks, paint themes, crew training levels, and AI squadmate slots earned through gameplay.',
          'Coins and all virtual in-game items have zero real-world monetary value, cannot be purchased with or redeemed for fiat currency or real-world goods, and are strictly non-transferable and non-tradable. We reserve the right to adjust progression rates, item costs, or gameplay balance at any time.'
        ]
      },
      {
        heading: '5. Online Co-op Conduct & Prohibited Behavior',
        paragraphs: [
          'When choosing a pilot callsign, naming an AI ally or Co-op room, or participating in online Co-op matches, you agree not to:',
          '• Use abusive, hateful, harassing, sexually explicit, defamatory, or impersonating callsigns or room names;',
          '• Deploy cheats, automation bots, memory editors, macros, packet tampering tools, or exploit bugs to gain unfair advantages or disrupt gameplay;',
          '• Interfere with, overload, scrape, or launch denial-of-service attacks against Falo.io servers, WebSocket lobbies, or other players;',
          '• Attempt to bypass authentication, administrative whitelists, or room capacity and access controls.',
          'We reserve the right to rename rooms or callsigns, remove players from Co-op rooms, or suspend or terminate accounts that violate these rules.'
        ]
      },
      {
        heading: '6. Privacy & Data Practices',
        paragraphs: [
          'Local Browser Storage: Falo.io stores gameplay saves, visual/audio/control preferences, and your legal consent record in browser localStorage on your device.',
          'Account & Cloud Save Data: If you sign in, Supabase processes your authentication credentials (email address or Google OAuth identity tokens) and stores your serialized game progression ("player_saves") so your progress syncs across sessions.',
          'Multiplayer Session Data: While in an online Co-op lobby or match, your pilot callsign, tank loadout, visual theme, and real-time gameplay inputs are processed in server memory and shared with other participants in the same room.',
          'No Payment Collection or Ad Tracking: Falo.io does not sell your personal data, run third-party behavioral advertising trackers, or collect payment card information. To request deletion of your cloud account data, contact us at endergaming453@gmail.com; you may clear local data anytime via your browser settings.'
        ]
      },
      {
        heading: '7. Intellectual Property & User Identifiers',
        paragraphs: [
          'All software code, game mechanics, visual designs, tank and enemy geometry, lore, interface layouts, and audio in Falo.io are owned by or licensed to us and protected by applicable intellectual property laws.',
          'By entering a pilot callsign or Co-op room name, you grant Falo.io a limited, non-exclusive, royalty-free right to display that text to other players within multiplayer lobbies and active matches solely to operate the Service.'
        ]
      },
      {
        heading: '8. Termination & Suspension',
        paragraphs: [
          'You may stop using Falo.io at any time and request deletion of any registered account by contacting us. We may suspend or terminate your access to online features or your account if you materially breach these Terms or the EULA, or if required to protect the integrity of the Service.'
        ]
      },
      {
        heading: '9. Disclaimers & Limitation of Liability',
        paragraphs: [
          'TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, THE SERVICE IS PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY, INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.',
          'TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR LOSS OF DATA OR PROGRESS, ARISING FROM YOUR USE OF OR INABILITY TO USE THE SERVICE. NOTHING IN THESE TERMS EXCLUDES OR LIMITS LIABILITY FOR FRAUD, WILLFUL MISCONDUCT, GROSS NEGLIGENCE, DEATH OR PERSONAL INJURY CAUSED BY NEGLIGENCE, OR ANY MANDATORY STATUTORY CONSUMER RIGHTS THAT CANNOT LAWFULLY BE WAIVED IN YOUR JURISDICTION.'
        ]
      },
      {
        heading: '10. Changes, Severability & Contact',
        paragraphs: [
          'We may update these Terms from time to time. When material changes are made, we will update the Effective Date and version number and prompt you to review and accept the updated Terms before continuing online play or account usage.',
          'If any provision of these Terms is held invalid or unenforceable, the remaining provisions will remain in full force and effect. These Terms together with the EULA constitute the entire agreement between you and Falo.io regarding the Service.',
          `Questions, legal notices, or account deletion requests may be sent to: ${LEGAL_CONTACT_EMAIL}.`
        ]
      }
    ]
  },

  eula: {
    id: 'eula',
    tabLabel: 'End User License Agreement',
    shortLabel: 'EULA',
    title: 'End User License Agreement (EULA)',
    subtitle: 'Software license governing your client execution and permitted use of the Falo.io software.',
    sections: [
      {
        heading: '1. Scope of Software License',
        paragraphs: [
          'This End User License Agreement ("EULA") is a legal agreement between you ("End User" or "you") and the operators of Falo.io ("Licensor") governing your download, browser execution, and use of the Falo.io web application, client modules, visual assets, synthesized and recorded audio, and multiplayer client-server protocols (collectively, the "Software").',
          'By clicking "I Agree & Accept", launching a gameplay session, or installing or running the Software in your browser, you agree to the terms of this EULA.'
        ]
      },
      {
        heading: '2. Grant of Limited License',
        paragraphs: [
          'Subject to your compliance with this EULA and our Terms of Service, Licensor grants you a limited, personal, non-exclusive, non-transferable, non-sublicensable, revocable license to access and execute the Software in a supported web browser solely for your personal, non-commercial entertainment.'
        ]
      },
      {
        heading: '3. License Restrictions',
        paragraphs: [
          'Except to the extent expressly permitted by mandatory applicable law (such as statutory software interoperability rights), you may NOT:',
          '• Copy, reproduce, distribute, publicly perform, sell, rent, lease, lend, or sublicense the Software or any portion of it;',
          '• Modify, adapt, translate, or create derivative works based on the Software or its tank, enemy, or audio assets;',
          '• Reverse engineer, decompile, disassemble, or attempt to derive source code or server protocols from compiled or obfuscated portions of the Software;',
          '• Circumvent or tamper with authentication checks, administrative console restrictions, rate limits, or WebSocket Co-op synchronization;',
          '• Use unauthorized bots, automation scripts, memory modifiers, or packet injection tools with the Software.'
        ]
      },
      {
        heading: '4. Ownership & Reservation of Rights',
        paragraphs: [
          'The Software is licensed, not sold. Licensor and its licensors retain all right, title, and interest in and to the Software, including all copyrights, trademarks, game logic, artwork, tank and boss configurations, sound effects, music tracks, and documentation. All rights not expressly granted under this EULA are reserved by Licensor.'
        ]
      },
      {
        heading: '5. Third-Party Services & Runtime Components',
        paragraphs: [
          'Certain optional features of the Software integrate with third-party services, including Supabase for user authentication and cloud save storage and Google OAuth for optional federated sign-in. Your use of those optional integrations is also subject to the applicable third-party provider terms and privacy policies.'
        ]
      },
      {
        heading: '6. Software Updates & Patches',
        paragraphs: [
          'Licensor may deploy updates, bug fixes, chassis and wave balance adjustments, and security patches directly through the web application. You acknowledge that continued access to online Co-op rooms and cloud services requires running the current version of the Software.'
        ]
      },
      {
        heading: '7. Term & Termination',
        paragraphs: [
          'This EULA takes effect upon your acceptance and remains effective until terminated. Your license terminates automatically without notice if you fail to comply with any restriction in this EULA. Upon termination, you must immediately cease all use of the Software and clear any locally cached Software files.'
        ]
      },
      {
        heading: '8. Disclaimer of Warranties',
        paragraphs: [
          'TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, THE SOFTWARE IS LICENSED "AS IS" AND "WITH ALL FAULTS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING WITHOUT LIMITATION ANY IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, ACCURACY, OR NON-INFRINGEMENT. LICENSOR DOES NOT WARRANT THAT THE SOFTWARE WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF LATENCY OR SERVER DOWNTIME.',
          'SOME JURISDICTIONS DO NOT ALLOW THE EXCLUSION OF CERTAIN STATUTORY WARRANTIES; IN SUCH JURISDICTIONS, THIS DISCLAIMER APPLIES TO THE MAXIMUM EXTENT PERMITTED BY LAW AND DOES NOT AFFECT NON-WAIVABLE STATUTORY CONSUMER RIGHTS.'
        ]
      },
      {
        heading: '9. Limitation of Liability',
        paragraphs: [
          'TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL LICENSOR BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR EXEMPLARY DAMAGES, OR FOR ANY LOSS OF LOCAL DATA OR GAME PROGRESS, ARISING OUT OF OR RELATED TO THIS EULA OR THE USE OR PERFORMANCE OF THE SOFTWARE.',
          'NOTHING IN THIS EULA LIMITS OR EXCLUDES LIABILITY WHERE SUCH LIMITATION OR EXCLUSION IS PROHIBITED BY APPLICABLE MANDATORY LAW.'
        ]
      },
      {
        heading: '10. Export Compliance, Severability & Contact',
        paragraphs: [
          'You agree to comply with all applicable export control and trade sanctions laws when accessing the Software. If any court of competent jurisdiction finds any part of this EULA unenforceable, the remaining provisions shall continue in full force and effect.',
          'This EULA, together with the Terms of Service, represents the complete software license agreement between you and Licensor.',
          `For licensing inquiries or legal notices, contact: ${LEGAL_CONTACT_EMAIL}.`
        ]
      }
    ]
  }
};

export function readStoredLegalConsent() {
  try {
    const raw = localStorage.getItem(LEGAL_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version !== LEGAL_VERSION || !parsed.acceptedAt) return null;
    return {
      version: String(parsed.version),
      acceptedAt: String(parsed.acceptedAt)
    };
  } catch {
    return null;
  }
}

export function writeStoredLegalConsent(acceptedAt = new Date().toISOString()) {
  const record = {
    version: LEGAL_VERSION,
    acceptedAt: String(acceptedAt)
  };
  try {
    localStorage.setItem(LEGAL_CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch (err) {
    console.warn('[LEGAL] Failed to persist legal consent in localStorage:', err);
  }
  return record;
}

export function clearStoredLegalConsent() {
  try {
    localStorage.removeItem(LEGAL_CONSENT_STORAGE_KEY);
  } catch {
    // ignore
  }
}
