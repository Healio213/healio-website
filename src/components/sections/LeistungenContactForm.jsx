
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Send } from 'lucide-react';
import { emailjsService } from '@/services/emailjsService';
import FormHoneypot, { isHoneypotFilled } from '@/components/forms/FormHoneypot';
import EmailHinweis, { useEmailPruefung } from '@/components/forms/EmailPruefung';

const LeistungenContactForm = () => {
  const { t } = useTranslation('contact');
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const mailPruefung = useEmailPruefung({ id: 'email', anrede: 'du' });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isHoneypotFilled(e.currentTarget)) return;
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
        company: "",
        message: "Allgemeine Leistungsanfrage"
      }, "Leistungen", { emailUnsicher: mailCheck.unsicher });
      
      toast({
        title: t('form.success'),
        description: t('form.successDesc'),
      });

      setFormData({ name: '', email: '', phone: '' });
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

  return (
    <section className="py-16 bg-gradient-to-b from-white to-emerald-50/20" id="leistungen-contact">
      <div className="container mx-auto px-6 max-w-xl">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="bg-white p-8 rounded-2xl shadow-md border border-slate-100">
            <h3 className="text-2xl font-bold text-slate-900 mb-6 text-center">{t('leistungenForm.title')}</h3>
            <form method="post" action="/kontakt" onSubmit={handleSubmit} className="space-y-4">
              <FormHoneypot />
              <div className="space-y-2">
                <Label htmlFor="name">{t('form.name')}</Label>
                <Input id="name" name="name" maxLength={100} required value={formData.name} onChange={handleChange} className="bg-slate-50 text-slate-900 border-slate-200 focus:border-[#10B981] focus:ring-[#10B981]" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{t('form.email')}</Label>
                <Input id="email" name="email" type="email" maxLength={254} required value={formData.email} onChange={handleChange} {...mailPruefung.feld} className="bg-slate-50 text-slate-900 border-slate-200 focus:border-[#10B981] focus:ring-[#10B981]" />
                <EmailHinweis pruefung={mailPruefung} onUebernehmen={(neu) => setFormData((prev) => ({ ...prev, email: neu }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{t('form.phone')}</Label>
                <Input id="phone" name="phone" type="tel" maxLength={40} value={formData.phone} onChange={handleChange} className="bg-slate-50 text-slate-900 border-slate-200 focus:border-[#10B981] focus:ring-[#10B981]" />
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full bg-[#25c990] hover:bg-[#1db37f] text-white h-12 mt-4">
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t('form.sending')}</> : <><Send className="mr-2 h-4 w-4" /> {t('form.submit')}</>}
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default LeistungenContactForm;
