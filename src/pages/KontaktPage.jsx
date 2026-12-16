
import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Phone, Send, Loader2, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import FriendlyIcon from '@/components/ui/FriendlyIcon';
import { useTranslation } from 'react-i18next';
import SEOHead from '@/components/SEOHead';
import { createWebPageSchema } from '@/lib/createSchemaMarkup';
import { emailjsService } from '@/services/emailjsService';
import { useLanguage } from '@/hooks/useLanguage';
import ProductTicker from '@/components/sections/ProductTicker';
import { HEALIO_WHATSAPP_URL } from '@/config/contactChannels';
import FormHoneypot, { isHoneypotFilled } from '@/components/forms/FormHoneypot';
import EmailHinweis, { useEmailPruefung } from '@/components/forms/EmailPruefung';
import { buildAltersvorsorgeKontaktMessage } from '@/lib/altersvorsorgeArtikelCheck';

const KontaktPage = () => {
  const location = useLocation();
  const altersvorsorgeNachricht = buildAltersvorsorgeKontaktMessage(location.state);
  const isAltersvorsorge = Boolean(altersvorsorgeNachricht);
  const { t } = useTranslation('contact');
  const { t: tSeo } = useTranslation('seo');
  const { lang } = useLanguage();
  const canonicalUrl = lang === 'en' ? 'https://healio.de/en/contact' : 'https://healio.de/kontakt';
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const mailPruefung = useEmailPruefung({ id: 'email', anrede: 'du' });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    message: altersvorsorgeNachricht
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isHoneypotFilled(e.currentTarget)) return;
    
    if (!formData.name || !formData.email || !formData.message) {
      toast({
        title: t('form.missingFields'),
        description: t('form.missingFieldsDesc'),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    const mailCheck = await mailPruefung.vorAbsenden(formData.email, { telefon: formData.phone });
    if (!mailCheck.weiter) {
      setIsSubmitting(false);
      return;
    }

    try {
      await emailjsService.sendEmail({
        from_name: formData.name,
        from_email: formData.email,
        phone: formData.phone,
        company: "", // Required to be empty string per task 9
        message: `Unternehmen: ${formData.company}\n\nNachricht:\n${formData.message}`
      }, "Kontakt", { emailUnsicher: mailCheck.unsicher });

      toast({
        title: t('form.success'),
        description: t('form.successDesc'),
      });
      
      setFormData({
        name: '',
        email: '',
        company: '',
        phone: '',
        message: ''
      });
    } catch (error) {
      toast({
        title: t('form.error'),
        description: t('form.errorDesc'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const schemaMarkup = createWebPageSchema(
    'Kontakt',
    tSeo('kontakt.description')
  );

  return (
    <>
      <SEOHead
        title={tSeo('kontakt.title')}
        description={tSeo('kontakt.description')}
        canonicalUrl={canonicalUrl}
        ogImage="https://healio.de/images/healio-linkvorschau-v3.jpg"
        ogImageAlt="Healio – aktuelles Logo auf Navy mit Mint-Markenmotiv"
        ogImageWidth={1200}
        ogImageHeight={630}
        schemaMarkup={schemaMarkup}
      />

      <main className="min-h-screen overflow-x-clip bg-gradient-to-b from-white via-emerald-50/20 to-white pt-32 pb-16">
        
        {/* SECTION 1: Introduction */}
        <section className="healio-container px-4 sm:px-6 md:px-8 mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6">
              {isAltersvorsorge ? 'Deine Anfrage zum Altersvorsorgedepot' : t('page.title')}
            </h1>
            <p className="text-xl text-slate-600 leading-relaxed">
              {isAltersvorsorge
                ? 'Prüfe die vorbereitete Nachricht und ergänze deine Frage. Wir antworten auf deine Anfrage und stimmen bei Bedarf einen Zuschuss-Check per Video oder Telefon mit dir ab. Das ist noch keine Terminbuchung und kein Vertrag.'
                : tSeo('kontakt.description')}
            </p>
          </motion.div>
        </section>

        {!isAltersvorsorge && <ProductTicker variant="contact" />}

        {/* SECTION 2: Two-Column Layout */}
        <section className="healio-container px-4 sm:px-6 md:px-8 mb-24">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 max-w-6xl mx-auto">
            
            {/* Left Column: Contact Info */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-col h-full"
            >
              <div className="bg-white rounded-2xl p-8 lg:p-10 shadow-md border border-slate-100 h-full">
                <h2 className="text-2xl font-bold text-slate-900 mb-8">{t('page.office')}</h2>

                <div className="space-y-8">
                  <div className="flex items-start gap-4">
                    <FriendlyIcon emoji="📍" label={t('page.address')} tone="coral" size="sm" />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-500 mb-1">{t('page.address')}</h3>
                      <p className="text-lg text-slate-900 font-medium">
                        Healio GmbH<br />
                        Arndtstr. 6<br />
                        22085 Hamburg
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <FriendlyIcon emoji="✉️" label={t('page.email')} tone="sky" size="sm" />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-500 mb-1">{t('page.email')}</h3>
                      <a href="mailto:kundenservice@healio.de" className="text-lg text-slate-900 font-medium hover:text-healio-primary-dark transition-colors">
                        kundenservice@healio.de
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <FriendlyIcon emoji="📞" label={t('page.phone')} tone="mint" size="sm" />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-500 mb-1">{t('page.phone')}</h3>
                      <a href="tel:+494089755705" className="text-lg text-slate-900 font-medium hover:text-healio-primary-dark transition-colors">
                        +49 40 89755705
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <FriendlyIcon emoji="💬" label="WhatsApp" tone="mint" size="sm" />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-500 mb-1">WhatsApp</h3>
                      <a
                        href={HEALIO_WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 text-lg font-medium text-slate-900 transition-colors hover:text-[#075E54] focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075E54]"
                        aria-label={lang === 'en' ? 'Open WhatsApp with Healio, external service (new tab)' : 'WhatsApp mit Healio öffnen, externer Dienst (neuer Tab)'}
                      >
                        <MessageCircle className="h-5 w-5" aria-hidden="true" />
                        {lang === 'en' ? 'Open WhatsApp' : 'WhatsApp öffnen'}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-10 pt-10 border-t border-slate-100">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Button
                      asChild
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white h-14 text-base font-medium rounded-xl"
                    >
                      <a href="tel:+494089755705">
                        <Phone className="mr-2 w-5 h-5" />
                        {t('page.startCall')}
                      </a>
                    </Button>
                    <Button
                      asChild
                      className="w-full bg-[#075E54] hover:bg-[#064E47] text-white h-14 text-base font-medium rounded-xl"
                    >
                      <a
                        href={HEALIO_WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-healio-whatsapp="contact-page"
                        aria-label={lang === 'en' ? 'Open WhatsApp with Healio, external service (new tab)' : 'WhatsApp mit Healio öffnen, externer Dienst (neuer Tab)'}
                      >
                        <MessageCircle className="mr-2 w-5 h-5" aria-hidden="true" />
                        WhatsApp
                      </a>
                    </Button>
                    <p
                      data-healio-whatsapp-privacy-note
                      className="text-xs leading-5 text-slate-500 sm:col-span-2"
                    >
                      {lang === 'en'
                        ? 'WhatsApp is an external service. General text questions may be answered automatically by Nita, Healio’s digital assistant. Please do not send health data, patient data, insurance numbers, media or documents through WhatsApp.'
                        : 'WhatsApp ist ein externer Dienst. Allgemeine Textfragen können automatisiert durch Nita, die digitale Assistenz von Healio, beantwortet werden. Bitte sende keine Gesundheitsdaten, Patientendaten, Versicherungsnummern, Medien oder Dokumente über WhatsApp.'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Contact Form */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <div className="bg-white rounded-2xl p-8 lg:p-10 shadow-md border border-slate-100">
                <form id="kontaktformular" method="post" action="/kontakt" onSubmit={handleSubmit} className="scroll-mt-24 space-y-6">
                  <FormHoneypot />
                  {isAltersvorsorge && <p className="rounded-xl bg-emerald-50 p-4 text-base leading-7 text-slate-700">Deine Nachricht lässt sich vor dem Absenden bearbeiten. Für eine Antwort genügen die erforderlichen Kontaktangaben und deine Frage. Wenn du einen Rückruf möchtest, ergänze bitte deine Telefonnummer. Die Anfrage ist keine Anmeldung für regelmäßige Werbemails.</p>}
                  
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-semibold text-slate-700">{t('form.name')}</Label>
                    <Input 
                      id="name" 
                      name="name" 
                      type="text" 
                      maxLength={100}
                      required 
                      value={formData.name} 
                      onChange={handleChange} 
                      className="w-full text-slate-900 bg-slate-50 h-12 border-slate-200 focus:border-home-mint focus:ring-home-mint"
                      placeholder={t('form.namePlaceholder')} 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-semibold text-slate-700">{t('form.email')}</Label>
                    <Input 
                      id="email" 
                      name="email" 
                      type="email" 
                      maxLength={254}
                      required 
                      value={formData.email} 
                      onChange={handleChange} 
                      {...mailPruefung.feld}
                      className="w-full text-slate-900 bg-slate-50 h-12 border-slate-200 focus:border-home-mint focus:ring-home-mint"
                      placeholder={t('form.emailPlaceholder')} 
                    />
                    <EmailHinweis pruefung={mailPruefung} onUebernehmen={(neu) => setFormData((prev) => ({ ...prev, email: neu }))} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="company" className="text-sm font-semibold text-slate-700">{t('form.company')}</Label>
                    <Input 
                      id="company" 
                      name="company" 
                      type="text" 
                      maxLength={160}
                      value={formData.company} 
                      onChange={handleChange} 
                      className="w-full text-slate-900 bg-slate-50 h-12 border-slate-200 focus:border-home-mint focus:ring-home-mint"
                      placeholder={t('form.companyPlaceholder')} 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm font-semibold text-slate-700">{t('form.phone')}</Label>
                    <Input 
                      id="phone" 
                      name="phone" 
                      type="tel" 
                      maxLength={40}
                      value={formData.phone} 
                      onChange={handleChange} 
                      className="w-full text-slate-900 bg-slate-50 h-12 border-slate-200 focus:border-home-mint focus:ring-home-mint"
                      placeholder={t('form.phonePlaceholder')} 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-sm font-semibold text-slate-700">{t('form.message')}</Label>
                    <textarea 
                      id="message" 
                      name="message" 
                      required 
                      maxLength={4000}
                      value={formData.message} 
                      onChange={handleChange} 
                      className="w-full text-slate-900 bg-slate-50 min-h-[150px] p-4 rounded-xl border border-slate-200 focus:border-home-mint focus:ring-1 focus:ring-home-mint outline-none transition-all resize-y"
                      placeholder={t('form.messagePlaceholder')} 
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full bg-home-mint hover:bg-home-mint-active text-home-midnight h-14 text-lg font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
                  >
                    {isSubmitting ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> {t('form.sending')}</> : <><Send className="mr-2 w-5 h-5" /> {t('form.submit')}</>}
                  </Button>
                  
                </form>
              </div>
            </motion.div>

          </div>
        </section>

        {/* SECTION 3: Standort ohne externen Kartendienst */}
        <section className="healio-container w-full px-4 sm:px-6 md:px-8" aria-labelledby="contact-location-title">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:flex-row sm:p-8">
            <FriendlyIcon emoji="📍" label={t('page.address')} tone="coral" size="sm" />
            <div className="min-w-0">
              <h2 id="contact-location-title" className="text-xl font-bold text-slate-900 sm:text-2xl">{t('page.locationTitle')}</h2>
              <p className="mt-2 text-base leading-7 text-slate-600">{t('page.locationAddress')}</p>
              <p className="mt-4 inline-flex rounded-xl bg-emerald-50 px-4 py-2 text-sm font-semibold leading-6 text-emerald-900">{t('page.locationBadge')}</p>
            </div>
          </div>
        </section>

      </main>
    </>
  );
};

export default KontaktPage;
