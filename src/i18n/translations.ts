export type AppLang = 'en' | 'hi';

export const TRANSLATIONS: Record<
  AppLang,
  {
    skipToContent: string;
    urgentHelp: string;
    signIn: string;
    nav: {
      services: string;
      chat: string;
      therapy: string;
      resources: string;
      community: string;
      volunteer: string;
    };
    heroTitle: string;
    heroSubtitle: string;
    chipFree: string;
    chipConfidential: string;
    chip247: string;
    ctaChat: string;
    ctaTherapy: string;
    footerTagline: string;
    footerDisclaimer: string;
  }
> = {
  en: {
    skipToContent: 'Skip to main content',
    urgentHelp: 'I need urgent help',
    signIn: 'Sign in',
    nav: {
      services: 'Services',
      chat: 'Chat with Sage',
      therapy: 'Therapy',
      resources: 'Resources',
      community: 'Community',
      volunteer: 'Volunteer',
    },
    heroTitle: 'You don’t have to carry it alone',
    heroSubtitle:
      'A warm, private space for college students across India. Talk with Sage anytime, explore Indian crisis & self-help resources, or read an anonymous student community.',
    chipFree: 'Free',
    chipConfidential: 'Confidential',
    chip247: '24/7',
    ctaChat: 'Start a free chat',
    ctaTherapy: 'Find a therapist',
    footerTagline:
      'Free, private, 24/7 mental health support built for college students across India. Zero gamification, zero judgment.',
    footerDisclaimer: 'Not a replacement for professional care.',
  },
  hi: {
    skipToContent: 'मुख्य सामग्री पर जाएँ',
    urgentHelp: 'मुझे तुरंत मदद चाहिए',
    signIn: 'साइन इन',
    nav: {
      services: 'सेवाएँ',
      chat: 'सेज से बात करें',
      therapy: 'थेरेपी',
      resources: 'संसाधन',
      community: 'समुदाय',
      volunteer: 'स्वयंसेवा',
    },
    heroTitle: 'आपको यह अकेले नहीं सहना है',
    heroSubtitle:
      'भारत भर के कॉलेज छात्रों के लिए एक सुरक्षित और निजी स्थान। सेज से कभी भी बात करें, भारतीय हेल्पलाइन व स्व-सहायता संसाधन देखें, या गुमनाम छात्र समुदाय पढ़ें।',
    chipFree: 'निःशुल्क',
    chipConfidential: 'गोपनीय',
    chip247: '24/7',
    ctaChat: 'निःशुल्क चैट शुरू करें',
    ctaTherapy: 'थेरेपी विकल्प देखें',
    footerTagline:
      'भारत भर के कॉलेज छात्रों के लिए निःशुल्क, निजी, 24/7 मानसिक स्वास्थ्य सहायता। बिना किसी स्कोर, बिना किसी दबाव के।',
    footerDisclaimer: 'यह पेशेवर चिकित्सा या परामर्श का विकल्प नहीं है।',
  },
};
