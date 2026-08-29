export const LOCALES = ["pt-BR", "en", "it"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "pt-BR";

export type TranslationKey =
  | "greeting"
  | "invitation"
  | "yes"
  | "no"
  | "planTitle"
  | "planSubtitle"
  | "chooseDate"
  | "choosePlan"
  | "confirm"
  | "confirming"
  | "successTitle"
  | "successSaved"
  | "successThanks"
  | "quote"
  | "quoteAuthor"
  | "alreadyBookedTitle"
  | "at"
  | "notFoundTitle"
  | "notFoundBody"
  | "limitTitle"
  | "limitBody"
  | "errorTitle"
  | "errorBody"
  | "backHome";

type Dictionary = Record<TranslationKey, string>;

export const translations: Record<Locale, Dictionary> = {
  "pt-BR": {
    greeting: "Oi, {name}",
    invitation: "Você quer ir em um encontro comigo?",
    yes: "Sim",
    no: "Não",
    planTitle: "Então é um encontro",
    planSubtitle: "Agora só precisamos decidir os detalhes.",
    chooseDate: "Quando?",
    choosePlan: "O que vamos fazer?",
    confirm: "Confirmar nosso date",
    confirming: "Salvando...",
    successTitle: "Fechado",
    successSaved: "Sua escolha foi salva.",
    successThanks: "Obrigado por aceitar o convite :) Agora deixa comigo.",
    quote:
      "A ausência diminui as paixões medíocres e aumenta as grandes, como o vento apaga as velas e atiça as fogueiras.",
    quoteAuthor: "François de La Rochefoucauld",
    alreadyBookedTitle: "Nosso date já está marcado",
    at: "às",
    notFoundTitle: "Convite não encontrado",
    notFoundBody: "Esse link não existe mais ou o convite foi desativado.",
    limitTitle: "Por enquanto é só",
    limitBody: "Não dá para abrir novos convites agora. Tenta mais tarde ❤️",
    errorTitle: "Ops, alguma coisa deu errado.",
    errorBody: "Tenta novamente em alguns segundos.",
    backHome: "Voltar ao início",
  },
  en: {
    greeting: "Hi, {name}",
    invitation: "Would you like to go on a date with me?",
    yes: "Yes",
    no: "No",
    planTitle: "So it's a date",
    planSubtitle: "Now we just need to sort out the details.",
    chooseDate: "When?",
    choosePlan: "What should we do?",
    confirm: "Confirm our date",
    confirming: "Saving...",
    successTitle: "It's settled",
    successSaved: "Your choice has been saved.",
    successThanks: "Thanks for saying yes :) I'll take it from here.",
    quote:
      "Absence diminishes mediocre passions and increases great ones, as the wind extinguishes candles and kindles fires.",
    quoteAuthor: "François de La Rochefoucauld",
    alreadyBookedTitle: "Our date is already set",
    at: "at",
    notFoundTitle: "Invitation not found",
    notFoundBody: "This link no longer exists or the invitation was disabled.",
    limitTitle: "That's all for now",
    limitBody: "New invitations can't be opened right now. Try again later ❤️",
    errorTitle: "Oops, something went wrong.",
    errorBody: "Please try again in a few seconds.",
    backHome: "Back to start",
  },
  it: {
    greeting: "Ciao, {name}",
    invitation: "Ti va di uscire con me?",
    yes: "Sì",
    no: "No",
    planTitle: "Allora è un appuntamento",
    planSubtitle: "Ora dobbiamo solo decidere i dettagli.",
    chooseDate: "Quando?",
    choosePlan: "Cosa facciamo?",
    confirm: "Conferma il nostro appuntamento",
    confirming: "Salvataggio...",
    successTitle: "Deciso",
    successSaved: "La tua scelta è stata salvata.",
    successThanks: "Grazie per aver detto di sì :) Al resto penso io.",
    quote:
      "L'assenza diminuisce le passioni mediocri e accresce le grandi, come il vento spegne le candele e attizza i falò.",
    quoteAuthor: "François de La Rochefoucauld",
    alreadyBookedTitle: "Il nostro appuntamento è già fissato",
    at: "alle",
    notFoundTitle: "Invito non trovato",
    notFoundBody: "Questo link non esiste più o l'invito è stato disattivato.",
    limitTitle: "Per ora è tutto",
    limitBody: "Non è possibile aprire nuovi inviti al momento. Riprova più tardi ❤️",
    errorTitle: "Ops, qualcosa è andato storto.",
    errorBody: "Riprova tra qualche secondo.",
    backHome: "Torna all'inizio",
  },
};
