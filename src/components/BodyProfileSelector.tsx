import React from 'react';
import { Baby, User, UserRound } from 'lucide-react';
import type { BodyProfile } from '../engine/physiology';
import type { AppLang } from '../i18n/translations';

interface BodyProfileSelectorProps {
  profile: BodyProfile;
  lang: AppLang;
  disabled?: boolean;
  onChange: (profile: BodyProfile) => void;
}

interface ProfileStrings {
  groupLabel: string;
  male: string;
  female: string;
  child: string;
  maleHint: string;
  femaleHint: string;
  childHint: string;
}

const LABELS: Record<AppLang, ProfileStrings> = {
  es: {
    groupLabel: 'Perfil anatómico corporal',
    male: 'Hombre',
    female: 'Mujer',
    child: 'Niño',
    maleHint: 'Adulto masculino · 1.74 m · 72 LPM · 14 RPM',
    femaleHint: 'Adulta femenina · 1.63 m · Pelvis ginecoide + útero, ovarios y mamas 3D · 75 LPM',
    childHint: 'Pediátrico (~6 años) · 1.12 m · Alometría infantil, timo +48% y cartílago de crecimiento · 102 LPM · 24 RPM',
  },
  en: {
    groupLabel: 'Anatomical body profile',
    male: 'Male',
    female: 'Female',
    child: 'Child',
    maleHint: 'Adult male · 1.74 m · 72 BPM · 14 RPM',
    femaleHint: 'Adult female · 1.63 m · Gynecoid pelvis + 3D uterus, ovaries & mammary glands · 75 BPM',
    childHint: 'Pediatric (~6 yrs) · 1.12 m · Pediatric allometry, +48% thymus & growth plates · 102 BPM · 24 RPM',
  },
  pt: {
    groupLabel: 'Perfil anatômico corporal',
    male: 'Homem',
    female: 'Mulher',
    child: 'Criança',
    maleHint: 'Adulto masculino · 1.74 m · 72 BPM · 14 RPM',
    femaleHint: 'Adulta feminina · 1.63 m · Pelve ginecoide + útero, ovários e mamas 3D · 75 BPM',
    childHint: 'Pediátrico (~6 anos) · 1.12 m · Alometria infantil, timo +48% e placas epifisárias · 102 BPM · 24 RPM',
  },
  fr: {
    groupLabel: 'Profil anatomique corporel',
    male: 'Homme',
    female: 'Femme',
    child: 'Enfant',
    maleHint: 'Adulte masculin · 1,74 m · 72 BPM · 14 RPM',
    femaleHint: 'Adulte féminine · 1,63 m · Bassin gynécoïde + utérus, ovaires et seins 3D · 75 BPM',
    childHint: 'Pédiatrique (~6 ans) · 1,12 m · Allométrie infantile, thymus +48% et cartilages de croissance · 102 BPM',
  },
  de: {
    groupLabel: 'Anatomisches Körperprofil',
    male: 'Mann',
    female: 'Frau',
    child: 'Kind',
    maleHint: 'Erwachsener Mann · 1,74 m · 72 BPM · 14 RPM',
    femaleHint: 'Erwachsene Frau · 1,63 m · Gynäkoides Becken + 3D-Uterus, Ovarien & Brustdrüsen · 75 BPM',
    childHint: 'Pädiatrisch (~6 J.) · 1,12 m · Kinder-Allometrie, Thymus +48% & Wachstumsfugen · 102 BPM',
  },
  la: {
    groupLabel: 'Forma corporis anatomica',
    male: 'Vir',
    female: 'Femina',
    child: 'Puer',
    maleHint: 'Vir adultus · 1.74 m · 72 BPM · 14 RPM',
    femaleHint: 'Femina adulta · 1.63 m · Pelvis gynaecoidea + uterus, ovaria et mammae 3D · 75 BPM',
    childHint: 'Puer (~6 ann.) · 1.12 m · Proportiones pediatricae, thymus +48% et physes · 102 BPM',
  },
};

export const BodyProfileSelector: React.FC<BodyProfileSelectorProps> = ({
  profile,
  lang,
  disabled,
  onChange,
}) => {
  const t = LABELS[lang] ?? LABELS.es;

  const options: {
    id: BodyProfile;
    label: string;
    hint: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'male',
      label: t.male,
      hint: t.maleHint,
      icon: <User size={13} />,
    },
    {
      id: 'female',
      label: t.female,
      hint: t.femaleHint,
      icon: <UserRound size={13} />,
    },
    {
      id: 'child',
      label: t.child,
      hint: t.childHint,
      icon: <Baby size={13} />,
    },
  ];

  return (
    <div className="body-profile-selector" role="group" aria-label={t.groupLabel}>
      {options.map((opt) => {
        const active = profile === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            title={opt.hint}
            data-profile={opt.id}
            className={`bp-btn ${opt.id} ${active ? 'active' : ''}`}
            onClick={() => onChange(opt.id)}
          >
            {opt.icon}
            <span className="bp-label">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};
