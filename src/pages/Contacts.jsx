import React, { useRef, useState } from 'react';
import CanonicalLink from '../components/shared/CanonicalLink';
import { Plus, CheckCircle2 } from 'lucide-react';
import SEOHead from '../components/shared/SEOHead';
import { pageSEO } from '../lib/seoConfig';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import RevealOnScroll from '../components/shared/RevealOnScroll';
import { useLocation } from 'react-router-dom';
import { readAttribution, resolveLeadContext } from '../lib/leadContext';
import { CONTACT_API_URL } from '../lib/contactApi';

function formatRussianPhone(value) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`;
  if (digits === '7') return '+7';
  if (digits.startsWith('7')) digits = digits.slice(1);
  digits = digits.slice(0, 10);

  if (!digits) return '';
  return ['+7', digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 8), digits.slice(8, 10)]
    .filter(Boolean)
    .join('-');
}

export default function Contacts() {
  const { search } = useLocation();
  const context = resolveLeadContext(search);
  const [contextCleared, setContextCleared] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', message: '' });
  const [website, setWebsite] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const formOpenedAt = useRef(Date.now());
  const contactDetails = [
    {
      label: 'Email',
      value: 'hello@ai-tehcon.ru',
      href: 'mailto:hello@ai-tehcon.ru',
    },
    {
      label: 'Телефон',
      values: [
        { value: '+7 (919) 213-71-11', href: 'tel:+79192137111' },
        { value: '+7 (919) 273-35-52', href: 'tel:+79192733552' },
      ],
    },
    {
      label: 'Адрес',
      value: 'Москва, 2-й Вольный пер, д. 11',
      href: 'https://yandex.ru/maps/?rtext=~Москва,+2-й+Вольный+переулок,+11&rtt=auto',
      external: true,
      hint: 'Построить маршрут',
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consent) return;
    setLoading(true);
    setSubmitError('');

    if (website.trim()) {
      setSubmitted(true);
      setLoading(false);
      return;
    }

    if (Date.now() - formOpenedAt.current < 3000) {
      setSubmitError('Форма отправлена слишком быстро. Проверьте данные и попробуйте ещё раз.');
      setLoading(false);
      return;
    }

    let lastSubmitAt = 0;
    try { lastSubmitAt = Number(window.localStorage.getItem('aiTehConContactLastSubmitAt') || 0); } catch { /* Storage may be blocked. */ }
    if (Date.now() - lastSubmitAt < 60000) {
      setSubmitError('Заявка уже отправлялась недавно. Попробуйте повторить через минуту.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(CONTACT_API_URL, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          ...form,
          website,
          pageUrl: window.location.href,
          ...readAttribution(),
          ...context,
          service: contextCleared ? '' : context.service,
          direction: contextCleared ? '' : context.direction,
        })
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        throw new Error('Contact form request failed');
      }
      try { window.localStorage.setItem('aiTehConContactLastSubmitAt', String(Date.now())); } catch { /* Successful submission does not require storage. */ }
      setSubmitted(true);
    } catch (_) {
      setSubmitError('Не удалось отправить заявку. Попробуйте ещё раз или напишите напрямую на hello@ai-tehcon.ru.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <SEOHead {...pageSEO.contacts} />
      {/* Header */}
      <div className="border-b border-white/[0.08] relative">
        <span className="absolute top-5 right-5 text-white/15 text-xs">+</span>
        <div className="w-full max-w-[1920px] mx-auto px-5 md:px-8 2xl:px-16 3xl:px-24 pt-16 pb-12">
          <div className="page-enter">
            
            <div className="inline-flex items-center gap-2 px-4 py-2 border signal-badge rounded-sm text-sm mb-8">
              <span className="w-2 h-2 rounded-full bg-primary" />
              Связаться
            </div>
            <h1 className="font-serif text-5xl md:text-6xl text-white tracking-tight leading-tight">Давайте обсудим 
Ваш проект
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80">
              Расскажите, какой процесс отнимает время, где возникают ошибки или каких данных не хватает для решений. Разберём задачу и предложим практичный сценарий автоматизации.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="w-full max-w-[1920px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-5">
          {/* Info sidebar */}
          <div className="lg:col-span-2 border-r border-white/[0.08]">
            <RevealOnScroll>
              <div className="p-8 border-b border-white/[0.08]">
                <h2 className="text-xs text-signal uppercase tracking-[0.15em] mb-5">Контакты</h2>
                <div className="space-y-4">
                  {contactDetails.map((contact) => (
                    <div key={contact.label} className="py-3 border-b border-white/[0.06] last:border-0">
                      <p className="text-[10px] text-white/75 uppercase tracking-[0.12em] mb-1">{contact.label}</p>
                      {contact.values ? (
                        <div className="flex flex-col items-start gap-1">
                          {contact.values.map((phone) => (
                            <a key={phone.href} href={phone.href} className="text-base text-white hover:text-primary transition-colors">
                              {phone.value}
                            </a>
                          ))}
                        </div>
                      ) : (
                        <a
                          href={contact.href}
                          target={contact.external ? '_blank' : undefined}
                          rel={contact.external ? 'noopener noreferrer' : undefined}
                          className="inline-flex flex-col items-start text-base text-white hover:text-primary transition-colors"
                        >
                          <span>{contact.value}</span>
                          {contact.hint && <span className="mt-1 text-xs text-primary">{contact.hint} →</span>}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={0.1}>
              <div className="p-8 border-b border-white/[0.08]">
                <h2 className="text-xs text-signal uppercase tracking-[0.15em] mb-4">Время работы</h2>
                <p className="text-base text-white/80 leading-relaxed">
                  Пн — Пт: 10:00 — 19:00 (МСК)<br />
                  Ответ на заявку — в течение 2 часов.
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={0.15}>
              <div className="p-8">
                <h2 className="text-xs text-signal uppercase tracking-[0.15em] mb-4">С чем поможем</h2>
                <p className="text-sm text-white/80 leading-relaxed mb-4">
                  Проведём первичный разбор процесса, оценим доступность данных и интеграций, определим границы пилота и ожидаемый бизнес-эффект.
                </p>
                <ul className="space-y-2 text-sm text-white/75 leading-relaxed">
                  <li>— Автоматизация операций в 1С, CRM и внутренних системах.</li>
                  <li>— ИИ-анализ документов, переписок, звонков и показателей.</li>
                  <li>— Интеграции с Telegram, маркетплейсами и корпоративными сервисами.</li>
                </ul>
              </div>
            </RevealOnScroll>
          </div>

          {/* Form */}
          <div className="lg:col-span-3 p-8">
            <RevealOnScroll delay={0.1}>
              {submitted ?
              <div className="flex flex-col items-center justify-center py-20 text-center page-enter">
                
                  <div className="w-12 h-12 border border-primary/40 bg-primary/10 rounded flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-xl font-serif text-white mb-2">Заявка отправлена</h3>
                  <p className="text-sm text-white/80">Свяжемся с вами в течение 2 часов.</p>
                </div> :

              <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="text-xs text-signal uppercase tracking-[0.15em] mb-6">Форма обратной связи</h2>
                  {!contextCleared && (context.service || context.direction) && <div className="border border-primary/35 bg-primary/10 p-4 text-sm text-white">
                    <p className="text-xs text-white/60">Тема обращения</p>
                    {context.service && <p className="mt-2 font-medium">{context.service}</p>}
                    {context.direction && <p className="mt-2 text-white/75">{context.direction}</p>}
                    <button type="button" onClick={() => setContextCleared(true)} className="mt-3 text-xs underline underline-offset-4">У меня другая задача</button>
                  </div>}
                  <input
                    type="text"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden opacity-0"
                  />
                  {submitError &&
                    <div className="border border-primary/35 bg-primary/10 text-white rounded-sm px-4 py-3 text-sm leading-relaxed">
                      {submitError}
                    </div>
                  }

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-white/75 uppercase tracking-[0.12em] mb-2">Имя</label>
                      <Input
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Ваше имя"
                      required
                      className="bg-white/[0.02] border-white/[0.12] text-white placeholder:text-white/35 focus:border-primary/50 rounded-sm h-10 text-sm" />
                    
                    </div>
                    <div>
                      <label className="block text-[10px] text-white/75 uppercase tracking-[0.12em] mb-2">Email</label>
                      <Input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="email@company.ru"
                      required
                      className="bg-white/[0.02] border-white/[0.12] text-white placeholder:text-white/35 focus:border-primary/50 rounded-sm h-10 text-sm" />
                    
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-white/75 uppercase tracking-[0.12em] mb-2">Телефон</label>
                      <Input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: formatRussianPhone(e.target.value) }))}
                      placeholder="+7-999-000-00-00"
                      inputMode="numeric"
                      autoComplete="tel"
                      maxLength={16}
                      pattern="\+7-\d{3}-\d{3}-\d{2}-\d{2}"
                      title="Введите номер в формате +7-919-213-71-11"
                      required
                      className="bg-white/[0.02] border-white/[0.12] text-white placeholder:text-white/35 focus:border-primary/50 rounded-sm h-10 text-sm" />
                    
                    </div>
                    <div>
                      <label className="block text-[10px] text-white/75 uppercase tracking-[0.12em] mb-2">Компания</label>
                      <Input
                      value={form.company}
                      onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                      placeholder="Название компании"
                      className="bg-white/[0.02] border-white/[0.12] text-white placeholder:text-white/35 focus:border-primary/50 rounded-sm h-10 text-sm" />
                    
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-white/75 uppercase tracking-[0.12em] mb-2">Сообщение</label>
                    <Textarea
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Опишите вашу задачу..."
                    rows={6}
                    required
                    className="bg-white/[0.02] border-white/[0.12] text-white placeholder:text-white/35 focus:border-primary/50 rounded-sm text-sm resize-none" />
                  
                  </div>

                  {/* Consent checkbox */}
                  <label className="flex items-start gap-3 cursor-pointer group mt-2">
                    <div className="relative mt-0.5 shrink-0">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 rounded-[3px] border transition-colors ${consent ? 'bg-primary border-primary' : 'border-white/25 bg-white/[0.03] group-hover:border-primary/45'}`}>
                        {consent && (
                          <svg className="w-4 h-4 text-black" viewBox="0 0 16 16" fill="none">
                            <path d="M3 8l3.5 3.5L13 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className="text-[12px] text-white/75 leading-relaxed">
                      Я соглашаюсь с{' '}
                      <CanonicalLink to="/privacy-policy" className="text-white underline underline-offset-2 hover:text-primary transition-colors">
                        Политикой конфиденциальности
                      </CanonicalLink>{' '}
                      и даю согласие на обработку персональных данных.
                    </span>
                  </label>

                  <button
                  type="submit"
                  disabled={!consent || loading}
                  className="w-full flex items-center justify-center gap-2 py-3 signal-button text-sm font-semibold rounded-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                  
                    {loading ? 'Отправка...' : <>Отправить заявку <Plus className="w-4 h-4" /></>}
                  </button>
                </form>
              }
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </div>);

}
