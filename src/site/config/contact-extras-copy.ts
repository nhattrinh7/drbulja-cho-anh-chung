import type { SiteLocale } from "./locale";

/** Site-specific, localized labels for the optional contact follow-up UI. */
export interface ContactExtrasCopy {
  socialLabel: string;
  newsletterEmail: string;
  newsletterSubmit: string;
  newsletterStatus: string;
  newsletterSubject: string;
  newsletterBodyPrefix: string;
}

const copy = {
  en: {
    socialLabel: "Dr Bulja social media",
    newsletterEmail: "Your email address",
    newsletterSubmit: "Sign up",
    newsletterStatus: "Your email app will open with a prepared request. Please send the email to ask about updates; this is not an automatic subscription.",
    newsletterSubject: "Scientific journal email updates request",
    newsletterBodyPrefix: "Please advise on email updates for this address:",
  },
  fr: {
    socialLabel: "Réseaux sociaux de Dr Bulja",
    newsletterEmail: "Votre adresse e-mail",
    newsletterSubmit: "S’inscrire",
    newsletterStatus: "Votre application de messagerie va s’ouvrir avec une demande préparée. Envoyez l’e-mail pour demander des mises à jour ; il ne s’agit pas d’une inscription automatique.",
    newsletterSubject: "Demande de mises à jour par e-mail du journal scientifique",
    newsletterBodyPrefix: "Merci de m’informer des mises à jour pour cette adresse :",
  },
  de: {
    socialLabel: "Dr Bulja in sozialen Netzwerken",
    newsletterEmail: "Ihre E-Mail-Adresse",
    newsletterSubmit: "Anmelden",
    newsletterStatus: "Ihr E-Mail-Programm wird mit einer vorbereiteten Anfrage geöffnet. Bitte senden Sie die E-Mail ab; dies ist keine automatische Anmeldung.",
    newsletterSubject: "Anfrage zu E-Mail-Updates des Wissenschaftsjournals",
    newsletterBodyPrefix: "Bitte informieren Sie mich über E-Mail-Updates für diese Adresse:",
  },
  es: {
    socialLabel: "Redes sociales de Dr Bulja",
    newsletterEmail: "Tu dirección de correo",
    newsletterSubmit: "Suscribirse",
    newsletterStatus: "Se abrirá tu aplicación de correo con una solicitud preparada. Envía el mensaje para solicitar novedades; no es una suscripción automática.",
    newsletterSubject: "Solicitud de novedades por correo del diario científico",
    newsletterBodyPrefix: "Quisiera recibir información sobre novedades en esta dirección:",
  },
  ja: {
    socialLabel: "Dr Buljaのソーシャルメディア",
    newsletterEmail: "メールアドレス",
    newsletterSubmit: "申し込む",
    newsletterStatus: "メールアプリで入力済みの依頼が開きます。送信して更新情報をお問い合わせください。自動登録ではありません。",
    newsletterSubject: "科学ジャーナルのメール更新情報についてのお問い合わせ",
    newsletterBodyPrefix: "次のメールアドレスへの更新情報の案内をお願いします：",
  },
  ko: {
    socialLabel: "Dr Bulja 소셜 미디어",
    newsletterEmail: "이메일 주소",
    newsletterSubmit: "신청하기",
    newsletterStatus: "작성된 요청과 함께 이메일 앱이 열립니다. 이메일을 보내 업데이트를 요청해 주세요. 자동 구독은 아닙니다.",
    newsletterSubject: "과학 저널 이메일 업데이트 요청",
    newsletterBodyPrefix: "다음 이메일 주소로 업데이트 안내를 부탁드립니다:",
  },
  zh: {
    socialLabel: "Dr Bulja 社交媒体",
    newsletterEmail: "您的电子邮箱地址",
    newsletterSubmit: "登记",
    newsletterStatus: "邮件应用将打开已填写好的请求。请发送邮件以咨询更新信息；这不是自动订阅。",
    newsletterSubject: "科学期刊邮件更新申请",
    newsletterBodyPrefix: "请告知此邮箱地址如何接收更新信息：",
  },
} satisfies Record<SiteLocale, ContactExtrasCopy>;

export function getContactExtrasCopy(locale: SiteLocale): ContactExtrasCopy {
  return copy[locale];
}
