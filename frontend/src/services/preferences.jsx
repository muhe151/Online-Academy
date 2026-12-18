import { useEffect, useState } from 'react';
import { translateText } from './localization.js';
import { api } from './api.js';

export const languages = [
  { value: 'English', label: 'English', tag: 'en' },
  { value: 'Afaan Oromo', label: 'Afaan Oromo', tag: 'om' },
  { value: 'Amharic', label: 'አማርኛ', tag: 'am' },
  { value: 'Arabic', label: 'العربية', tag: 'ar' },
];

const copy = {
  Explore: ['Explore', 'Sakatta’i', 'ያስሱ', 'استكشف'],
  Programs: ['Programs', 'Sagantaalee', 'ፕሮግራሞች', 'البرامج'],
  Mentors: ['Mentors', 'Barsiisota', 'አማካሪዎች', 'الموجهون'],
  'About us': ['About us', 'Waa’ee keenya', 'ስለ እኛ', 'معلومات عنا'],
  'Get started': ['Get started', 'Jalqabi', 'ይጀምሩ', 'ابدأ الآن'],
  'Explore courses': ['Explore courses', 'Koorsii sakatta’i', 'ኮርሶችን ያስሱ', 'استكشف الدورات'],
  'Start learning free': ['Start learning free', 'Barnoota bilisaan jalqabi', 'በነጻ መማር ይጀምሩ', 'ابدأ التعلم مجاناً'],
  'All courses': ['All courses', 'Koorsii hunda', 'ሁሉም ኮርሶች', 'كل الدورات'],
  Languages: ['Languages', 'Afaanota', 'ቋንቋዎች', 'اللغات'],
  Development: ['Development', 'Misooma', 'ልማት', 'التطوير'],
  Design: ['Design', 'Dizaayinii', 'ዲዛይን', 'التصميم'],
  'What do you want to learn?': ['What do you want to learn?', 'Maal barachuu barbaadda?', 'ምን መማር ይፈልጋሉ?', 'ماذا تريد أن تتعلم؟'],
  'Public lounge': ['Public lounge', 'Marii waliigalaa', 'የህዝብ ውይይት', 'الدردشة العامة'],
  Workspace: ['Workspace', 'Iddoo hojii', 'የስራ ቦታ', 'مساحة العمل'],
  overview: ['Overview', 'Cuunfaa', 'አጠቃላይ እይታ', 'نظرة عامة'],
  courses: ['Courses', 'Koorsiiwwan', 'ኮርሶች', 'الدورات'],
  classrooms: ['Classrooms', 'Kutaa barnootaa', 'የመማሪያ ክፍሎች', 'الفصول الدراسية'],
  support: ['Support', 'Gargaarsa', 'ድጋፍ', 'الدعم'],
  approvals: ['Approvals', 'Mirkaneessuu', 'ማጽደቂያዎች', 'الموافقات'],
  payments: ['Payments', 'Kaffaltiiwwan', 'ክፍያዎች', 'المدفوعات'],
  users: ['People and access', 'Namoota fi hayyama', 'ሰዎች እና መዳረሻ', 'الأشخاص والصلاحيات'],
  create: ['Create', 'Uumi', 'ፍጠር', 'إنشاء'],
  assessments: ['Assignments & exams', 'Hojii fi qormaata', 'ስራዎች እና ፈተናዎች', 'الواجبات والاختبارات'],
  learning: ['Learning', 'Barnoota', 'ትምህርት', 'التعلم'],
  teach: ['Apply to teach', 'Barsiisuuf iyyadhu', 'ለማስተማር ያመልክቱ', 'التقديم للتدريس'],
  'View website': ['View website', 'Marsariitii ilaali', 'ድረገጹን ይመልከቱ', 'عرض الموقع'],
  'Sign out': ['Sign out', 'Ba’i', 'ውጣ', 'تسجيل الخروج'],
  'Good to see you again.': ['Good to see you again.', 'Deebi’uun kee nu gammachiise.', 'እንደገና ስላየንህ ደስ ብሎናል።', 'سعداء بعودتك.'],
  'Log in': ['Log in', 'Seeni', 'ግባ', 'تسجيل الدخول'],
  'Create your account': ['Create your account', 'Akkaawuntii kee uumi', 'መለያዎን ይፍጠሩ', 'إنشاء حسابك'],
  'Assignment': ['Assignment', 'Hojii manaa', 'የቤት ስራ', 'واجب'],
  'Exam': ['Exam', 'Qormaata', 'ፈተና', 'اختبار'],
  'Submit work': ['Submit work', 'Hojii ergi', 'ስራውን ያስገቡ', 'إرسال العمل'],
  'Upload receipt': ['Upload receipt', 'Ragaa kaffaltii olkaa’i', 'ደረሰኝ ይስቀሉ', 'رفع الإيصال'],
};

export function getLanguage() {
  return localStorage.getItem('dalo_language') || 'English';
}

export function setLanguage(language) {
  const selected = typeof language === 'string' && language.trim() ? language.trim() : 'English';
  localStorage.setItem('dalo_language', selected);
  const item = languages.find(entry => entry.value === selected);
  document.documentElement.lang = item?.tag || 'en';
  document.documentElement.dir = /^(arabic|العربية)$/i.test(selected) ? 'rtl' : 'ltr';
  window.dispatchEvent(new Event('dalo-language-change'));
}

export function t(key) {
  return translateText(key, getLanguage());
}

export function LanguageSelect({ className = 'language-select' }) {
  const [language, setSelected] = useState(getLanguage);
  const [options, setOptions] = useState(languages);
  useEffect(() => { api.get('/platform/knowledge').then(({ data }) => { const configured = (data.data || []).filter(item => item.type === 'language' && item.published).map(item => ({ value: item.name, label: item.name, tag: 'en' })); setOptions([...new Map([...languages, ...configured].map(item => [item.value, item])).values()]); }).catch(() => {}); }, []);
  useEffect(() => { const update = () => setSelected(getLanguage()); window.addEventListener('dalo-language-change', update); return () => window.removeEventListener('dalo-language-change', update); }, []);
  return <select className={className} aria-label="Choose language" value={language} onChange={e => setLanguage(e.target.value)}>{!options.some(item => item.value === language) && <option value={language}>{language}</option>}{options.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select>;
}

export function FontScaleSelect() {
  const [scale, setScale] = useState(localStorage.getItem('dalo_font_scale') || '1');
  return <label className="font-scale-control" title="Adjust interface text size">Text size <select aria-label="Text size" value={scale} onChange={e => { setScale(e.target.value); applyFontScale(e.target.value); }}><option value="0.9">Small</option><option value="1">Standard</option><option value="1.15">Large</option><option value="1.3">Extra large</option></select></label>;
}

const fontScaleTextSelector = 'body *';
let fontScaleObserver;
let fontScaleResizeHandler;

function applyFontScaleToElements(root = document) {
  const elements = [];
  if (root instanceof Element && root.matches(fontScaleTextSelector)) elements.push(root);
  if (root.querySelectorAll) elements.push(...root.querySelectorAll(fontScaleTextSelector));
  const targets = elements.filter(element => !element.closest('svg,script,style,link,meta') && !element.hasAttribute('data-app-font-base')).map(element => ({
    element,
    baseSize: Number.parseFloat(getComputedStyle(element).fontSize) * (element.closest('.home-page') ? 1.25 : 1),
    inlineSize: element.style.getPropertyValue('font-size'),
    inlinePriority: element.style.getPropertyPriority('font-size'),
  }));
  for (const { element, baseSize, inlineSize, inlinePriority } of targets) {
    if (!Number.isFinite(baseSize)) continue;
    element.setAttribute('data-app-font-base', String(baseSize));
    element.setAttribute('data-app-font-inline', inlineSize);
    element.setAttribute('data-app-font-priority', inlinePriority);
    element.style.setProperty('font-size', `calc(${baseSize}px * var(--app-font-scale, 1))`, 'important');
  }
}

function refreshFontScaleTargets() {
  document.querySelectorAll('[data-app-font-base]').forEach(element => {
    element.style.removeProperty('font-size');
    const inlineSize = element.getAttribute('data-app-font-inline');
    const inlinePriority = element.getAttribute('data-app-font-priority') || '';
    if (inlineSize) element.style.setProperty('font-size', inlineSize, inlinePriority);
    element.removeAttribute('data-app-font-base');
    element.removeAttribute('data-app-font-inline');
    element.removeAttribute('data-app-font-priority');
  });
  applyFontScaleToElements();
}

export function applyFontScale(scale) {
  const value = ['0.9', '1', '1.15', '1.3'].includes(String(scale)) ? String(scale) : '1';
  localStorage.setItem('dalo_font_scale', value);
  document.documentElement.style.setProperty('--app-font-scale', value);
  applyFontScaleToElements();
}

export function initializePreferences() {
  setLanguage(getLanguage());
  applyFontScale(localStorage.getItem('dalo_font_scale') || '1');
  fontScaleObserver?.disconnect();
  fontScaleObserver = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') {
        const element = record.target;
        const baseSize = element.getAttribute('data-app-font-base');
        if (baseSize) element.style.setProperty('font-size', `calc(${baseSize}px * var(--app-font-scale, 1))`, 'important');
        continue;
      }
      if (record.type === 'characterData') applyFontScaleToElements(record.target.parentElement);
      for (const node of record.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) applyFontScaleToElements(node);
    }
  });
  fontScaleObserver.observe(document.documentElement, { childList: true, characterData: true, attributes: true, attributeFilter: ['style'], subtree: true });
  if (fontScaleResizeHandler) window.removeEventListener('resize', fontScaleResizeHandler);
  fontScaleResizeHandler = () => refreshFontScaleTargets();
  window.addEventListener('resize', fontScaleResizeHandler, { passive: true });
}
