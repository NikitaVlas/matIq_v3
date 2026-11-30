// All user-facing text of the web app. German only; edit copy here, not in components.
import type {
  Belt,
  CategoryKind,
  ErrorCode,
  GiMode,
  Goal,
  SkillLevel,
  TechniquePerspective,
  TrainingYears,
} from "@matiq/contracts";

export const de = {
  meta: {
    title: "MatIQ",
    titleTemplate: "%s · MatIQ",
    description:
      "Trainiere klüger, nicht nur härter. Dein persönlicher Lernweg für BJJ und Grappling – mit Videos, die zu deinem Level passen.",
  },
  brand: {
    name: "MatIQ",
    slogan: "Trainiere klüger, nicht nur härter.",
  },
  nav: {
    label: "Hauptnavigation",
    skipToContent: "Zum Inhalt springen",
    home: "Start",
    categories: "Kategorien",
    assessment: "Fragebogen",
  },
  footer: {
    legalLabel: "Rechtliches",
    impressum: "Impressum",
    datenschutz: "Datenschutz",
    agb: "AGB",
    copyright: (year: number) => `© ${year} MatIQ`,
  },
  home: {
    intro:
      "MatIQ ist deine Videoplattform für BJJ und Grappling auf Deutsch. Statt endlos zu suchen, bekommst du einen Lernweg, der zu deinem Gürtel, deinen Zielen und deinen Schwachstellen passt.",
    ctaCategories: "Kategorien entdecken",
    roadmapTitle: "Dein persönlicher Lernweg",
    roadmapText:
      "Beantworte in 3–5 Minuten ein paar Fragen zu deinem Training. Daraus stellt MatIQ eine Reihenfolge passender Videos zusammen und erklärt, warum jedes Video dran ist.",
    ctaAssessment: "Fragebogen starten",
  },
  assessment: {
    title: "Fragebogen",
    description: "Ein paar Fragen zu deinem Training – daraus entsteht dein persönlicher Lernweg.",
    progress: (step: number, total: number) => `Schritt ${step} von ${total}`,
    next: "Weiter",
    back: "Zurück",
    skip: "Überspringen",
    loading: "Wird geladen …",
    change: "Ändern",
    restart: "Neu beginnen",
    restartConfirm: "Alle Antworten löschen und den Fragebogen neu beginnen?",
    storageHint:
      "Deine Antworten werden nur auf diesem Gerät gespeichert, bis du ein Konto anlegst.",
    optionsFailed:
      "Der Fragebogen konnte gerade nicht geladen werden. Bitte versuche es in einem Moment noch einmal.",
    none: "Keine",
    belts: {
      white: "Weiß",
      blue: "Blau",
      purple: "Lila",
      brown: "Braun",
      black: "Schwarz",
    } satisfies Record<Belt, string>,
    stripes: (n: number) => (n === 1 ? "1 Streifen" : `${n} Streifen`),
    trainingYears: {
      lt1: "Weniger als 1 Jahr",
      "1to2": "1–2 Jahre",
      "3to5": "3–5 Jahre",
      gt5: "Mehr als 5 Jahre",
    } satisfies Record<TrainingYears, string>,
    sessions: (n: number) => (n >= 6 ? "6+" : String(n)),
    sessionsSummary: (n: number) => (n >= 6 ? "6× oder öfter pro Woche" : `${n}× pro Woche`),
    giPreferences: {
      gi: "Gi",
      nogi: "No-Gi",
      both: "Beides",
    } satisfies Record<GiMode, string>,
    goals: {
      competition: "Wettkampf",
      self_defense: "Selbstverteidigung",
      fitness: "Fitness",
      hobby: "Hobby & Spaß",
      instructor: "Trainer werden",
    } satisfies Record<Goal, string>,
    perspectives: {
      top: "Oben",
      bottom: "Unten",
      neutral: "Im Stand",
    } satisfies Record<TechniquePerspective, string>,
    levels: {
      beginner: "Stufe 1",
      intermediate: "Stufe 2",
      advanced: "Stufe 3",
    } satisfies Record<SkillLevel, string>,
    steps: {
      1: {
        title: "Dein Level",
        belt: "Welchen Gürtel trägst du?",
        stripes: "Wie viele Streifen?",
        years: "Seit wann trainierst du?",
        error: "Bitte beantworte alle drei Fragen.",
      },
      2: {
        title: "Dein Training",
        sessions: "Wie oft trainierst du pro Woche?",
        gi: "Trainierst du lieber mit oder ohne Gi?",
        error: "Bitte beantworte beide Fragen.",
      },
      3: {
        title: "Deine Ziele",
        goals: "Was willst du erreichen?",
        goalsHint: "Mehrere Antworten möglich.",
        focus: "Worauf willst du dich konzentrieren? (optional)",
        focusPlaceholder: "z. B. „Meine Half Guard unten ist zu schwach“",
        charsLeft: (n: number) => `${n} Zeichen übrig`,
        error: "Bitte wähle mindestens ein Ziel.",
      },
      4: {
        title: "Deine Positionen",
        intro: "Wie stark bist du in diesen Positionen?",
        scale: "1 = sehr schwach · 5 = sehr stark",
        unknown: "Weiß nicht",
        ratingLabel: (position: string, perspective: string, n: number) =>
          `${position} ${perspective}: ${n} von 5`,
        error: "Bitte bewerte jede Zeile oder wähle „Weiß nicht“.",
      },
      5: {
        title: "Lieblings-Submissions",
        intro: "Welche Submissions setzt du am liebsten an? Bis zu 5 – oder keine.",
        counter: (n: number, max: number) => `${n} von ${max} gewählt`,
        limit: "Du kannst höchstens 5 auswählen.",
      },
      6: {
        title: "Was du schon kannst",
        intro:
          "Welche Techniken beherrschst du bereits? Diese lassen wir in deinem Lernweg weg. Du kannst den Schritt auch überspringen.",
        counter: (n: number) => (n === 1 ? "1 Technik ausgewählt" : `${n} Techniken ausgewählt`),
        showAll: "Auch höhere Stufen anzeigen",
        showFitting: "Nur passende Stufen anzeigen",
        empty: "Keine Techniken für deine Auswahl.",
      },
      7: {
        title: "Zusammenfassung",
        intro: "Prüfe deine Antworten. Jeden Schritt kannst du noch ändern.",
        create: "Lernweg erstellen",
        createSoon:
          "Bald verfügbar: Hier legst du gleich ein kostenloses Konto an, und MatIQ erstellt daraus deinen Lernweg.",
        ratingsUnknown: (n: number) => (n === 1 ? "1× „Weiß nicht“" : `${n}× „Weiß nicht“`),
        knownCount: (n: number) => (n === 1 ? "1 Technik" : `${n} Techniken`),
      },
    },
  },
  categories: {
    title: "Kategorien",
    intro: "Alle Themen auf einen Blick – von Closed Guard bis Mindset.",
    empty: "Noch keine Kategorien vorhanden.",
    count: (n: number) => (n === 1 ? "1 Kategorie" : `${n} Kategorien`),
    kinds: {
      position: "Positionen",
      technique_type: "Techniken",
      training: "Training",
    } satisfies Record<CategoryKind, string>,
  },
  legal: {
    impressum: "Impressum",
    datenschutz: "Datenschutzerklärung",
    agb: "Allgemeine Geschäftsbedingungen",
  },
  notFound: {
    title: "Seite nicht gefunden",
    text: "Diese Seite gibt es nicht (mehr). Vielleicht hilft dir der Weg zurück zum Start.",
    back: "Zur Startseite",
  },
  errors: {
    loadFailed:
      "Die Inhalte konnten gerade nicht geladen werden. Bitte versuche es in einem Moment noch einmal.",
    codes: {
      BAD_REQUEST: "Die Anfrage war ungültig.",
      VALIDATION_ERROR: "Bitte überprüfe deine Eingaben.",
      UNAUTHORIZED: "Bitte melde dich an.",
      FORBIDDEN: "Dafür fehlt dir die Berechtigung.",
      NOT_FOUND: "Nicht gefunden.",
      CONFLICT: "Das gibt es bereits.",
      RATE_LIMITED: "Zu viele Anfragen. Bitte warte kurz.",
      SERVICE_UNAVAILABLE: "Der Dienst ist gerade nicht erreichbar.",
      INTERNAL_ERROR: "Etwas ist schiefgelaufen. Bitte versuche es später erneut.",
    } satisfies Record<ErrorCode, string>,
  },
};
