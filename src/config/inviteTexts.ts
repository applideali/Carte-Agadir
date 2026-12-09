/** Textes de l'invitation a installer, maquettes validees par Ali (9 dec.). fr et ar seulement : les 5 autres langues n'affichent pas le bandeau tant qu'elles ne sont pas traduites. ARABE : A RELIRE PAR UN NATIF. */
export type InviteTexts = { title: string; sub: string; install: string; later: string; close: string; iosStep1: string; iosStep2: string; iosOk: string }
export const INVITE_TEXTS: Record<string, InviteTexts> = {
  fr: { title: "Installer Carte Agadir", sub: "Plus rapide, même hors connexion.", install: "Installer", later: "Plus tard", close: "Ne plus afficher", iosStep1: "1. Touchez Partager dans Safari", iosStep2: "2. Puis « Sur l'écran d'accueil »", iosOk: "J'ai compris" },
  ar: { title: "ثبّت خريطة أكادير", sub: "أسرع، حتى بدون إنترنت.", install: "تثبيت", later: "لاحقًا", close: "عدم الإظهار مجددًا", iosStep1: "١. اضغط مشاركة في سفاري", iosStep2: "٢. ثم «إضافة إلى الشاشة الرئيسية»", iosOk: "فهمت" },
}
