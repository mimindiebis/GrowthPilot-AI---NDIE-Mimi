import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Cpu,
  Lightbulb,
  Target,
  Users,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import brandStoryOrbitImg from '../assets/images/brand_story_orbit_editorial_1794565911151.jpg';
import teamStandupCoffeeImg from '../assets/images/team_standup_coffee_1795166923956.jpg';
import officeOpenDesksImg from '../assets/images/office_open_desks_1795166924743.jpg';
import consultantVideoSessionImg from '../assets/images/consultant_video_session_1795166926237.jpg';

interface BrandStoryPageProps {
  onBackToLanding: () => void;
  onStartDiagnostic: () => void;
  onOpenExpertModal: () => void;
}

const COMPLEMENTARY_DIMENSIONS = [
  {
    number: '01',
    title: 'Intelligence artificielle',
    detail:
      'Analyse structurée de votre profil, recommandations ciblées et assistant conversationnel contextualisé.',
    icon: Cpu,
  },
  {
    number: '02',
    title: 'Stratégie marketing',
    detail:
      'Évaluation de cinq domaines clés et organisation des priorités dans un plan d’action sur 30 jours.',
    icon: Target,
  },
  {
    number: '03',
    title: 'Expertise humaine',
    detail:
      'Accès à un accompagnement humain sur mesure dès que vous souhaitez accélérer l’exécution.',
    icon: Users,
  },
];

const VISION_VALUES = [
  {
    title: 'Innovation',
    description: 'Imaginer de nouvelles façons de développer les entreprises.',
    icon: Lightbulb,
  },
  {
    title: 'Accessibilité',
    description: 'Rendre l’intelligence artificielle compréhensible et utile.',
    icon: Compass,
  },
  {
    title: 'Transmission',
    description: 'Partager les connaissances pour donner à chacun les moyens d’agir.',
    icon: BookOpen,
  },
  {
    title: 'Empowerment',
    description: 'Encourager les ambitions et donner confiance dans leur réalisation.',
    icon: ArrowUpRight,
  },
];

export function BrandStoryPage({
  onBackToLanding,
  onStartDiagnostic,
}: BrandStoryPageProps) {
  const [heroOrbitFailed, setHeroOrbitFailed] = useState(false);
  const [founderImgFailed, setFounderImgFailed] = useState(false);

  return (
    <article className="bg-[#F7F5FA] text-[#30283E] animate-fade-in-soft">
      {/* Barre rapide intra-page accessible sur mobile et desktop */}
      <nav
        aria-label="Chapitres de l'histoire"
        className="border-b border-[#D9DCEB] bg-white px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex max-w-6xl items-center gap-5 overflow-x-auto py-3 text-xs font-medium text-[#5E5570]">
          <a href="#story-constat" className="whitespace-nowrap hover:text-[#5B48B6] transition-colors">
            01. Le constat
          </a>
          <a href="#story-fondatrice" className="whitespace-nowrap hover:text-[#5B48B6] transition-colors">
            02. La fondatrice
          </a>
          <a href="#story-convictions" className="whitespace-nowrap hover:text-[#5B48B6] transition-colors">
            03. Nos convictions
          </a>
          <a href="#story-vision" className="whitespace-nowrap hover:text-[#5B48B6] transition-colors">
            04. Notre vision
          </a>
        </div>
      </nav>

      {/* SECTION 1 — HERO */}
      <section className="bg-[#F7F5FA] border-b border-[#D9DCEB]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold tracking-wide text-[#5B48B6]">
                Notre histoire <span aria-hidden="true">·</span> Notre vision
              </p>

              <h1 className="font-editorial text-[clamp(2rem,4vw,3.35rem)] font-semibold leading-[1.1] tracking-tight text-[#30283E] text-balance">
                Et si la technologie pouvait changer notre façon de voir les choses ?
              </h1>

              <div className="max-w-2xl space-y-3 text-base leading-relaxed text-[#5E5570]">
                <p>
                  GrowthPilot AI est née d’une conviction simple : l’intelligence artificielle ne
                  devrait pas être réservée à ceux qui en maîtrisent déjà les codes, mais être
                  accessible à toutes celles et ceux qui souhaitent développer leur entreprise.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative mx-auto aspect-square w-full max-w-[290px] flex items-center justify-center group">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full border border-[#B7A9E8]/65 gp-orbit-image-spin"
                >
                  <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-[#8270D8] shadow-xs" />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-full border border-[#8270D8]/35 gp-ring-spin-ccw"
                >
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-[#B7A9E8]" />
                </div>
                <div className="relative h-[82%] w-[82%] overflow-hidden rounded-full border-2 border-white bg-white shadow-(--shadow-soft)">
                  {!heroOrbitFailed ? (
                    <div className="h-full w-full gp-orbit-image-spin">
                      <img
                        src={brandStoryOrbitImg}
                        alt="Illustration 3D Orbit translucide lilas représentant la clarté et la croissance"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroOrbitFailed(true)}
                        className="h-full w-full object-cover scale-[1.32]"
                      />
                    </div>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#E8E2F5]/40 p-8">
                      <BrandMark className="h-20 w-20" variant="lilac" />
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,transparent_54%,rgba(232,226,245,0.42)_84%,rgba(247,245,250,0.92)_100%)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — LE CONSTAT */}
      <section id="story-constat" className="bg-white py-12 lg:py-16 border-b border-[#D9DCEB]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#5B48B6]">01 · Le constat</p>
              <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-[#30283E] text-balance">
                L’ambition ne manque pas. Les moyens pour la concrétiser, parfois.
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-4 text-base leading-relaxed text-[#5E5570]">
              <p>
                Pour beaucoup de petites entreprises, comprendre son marché, attirer les bons
                clients et structurer une stratégie demande du temps et des outils souvent perçus
                comme complexes.
              </p>
              <p>
                Parallèlement, l’intelligence artificielle transforme profondément le marketing — une
                opportunité majeure qui ne doit pas rester réservée aux grandes structures.
              </p>
              <p className="font-medium text-[#30283E]">
                C’est de ce décalage qu’est née GrowthPilot AI.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — LA FONDATRICE */}
      <section
        id="story-fondatrice"
        className="bg-[#E8E2F5]/30 py-12 lg:py-16 border-b border-[#D9DCEB]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <div className="mx-auto max-w-xs">
                <div className="overflow-hidden rounded-[18px] border border-[#D9DCEB] bg-white p-2.5 shadow-(--shadow-soft)">
                  {!founderImgFailed ? (
                    <img
                      src="/assets/aistudio/IMG_1117_7fa01da6.JPEG"
                      alt="Portrait professionnel en noir et blanc de la fondatrice de GrowthPilot AI"
                      decoding="async"
                      onError={() => setFounderImgFailed(true)}
                      className="w-full aspect-square rounded-[12px] object-cover object-top"
                    />
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center rounded-[12px] bg-[#F7F5FA]">
                      <BrandMark className="h-14 w-14" variant="lilac" />
                    </div>
                  )}
                </div>
                <p className="mt-2.5 text-center text-xs font-semibold text-[#5B48B6]">
                  La fondatrice de GrowthPilot AI
                </p>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-semibold text-[#5B48B6]">02 · La fondatrice</p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-[#30283E] text-balance">
                À l’origine, une envie d’entreprendre autrement.
              </h2>

              <div className="space-y-3.5 text-base leading-relaxed text-[#30283E]/85">
                <p>
                  Mon parcours dans le commerce, le marketing et la gestion de projet m’a amenée à
                  me poser une question centrale : comment rendre les nouvelles technologies
                  réellement utiles et accessibles aux PME qui n’ont pas les ressources d’un grand
                  groupe ?
                </p>
                <p>
                  J’ai voulu réunir le marketing, la créativité, l’innovation et l’intelligence
                  artificielle pour bâtir un outil à la fois exigeant, clair et immédiatement
                  activable.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — NOS CONVICTIONS & NAISSANCE */}
      <section
        id="story-convictions"
        className="bg-white py-12 lg:py-16 border-b border-[#D9DCEB]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="mx-auto max-w-3xl text-center space-y-4">
            <p className="text-xs font-semibold text-[#5B48B6]">03 · Nos convictions</p>
            <blockquote className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight text-[#30283E] text-balance">
              « L’innovation doit être une opportunité pour tout le monde. »
            </blockquote>
            <p className="text-base leading-relaxed text-[#5E5570]">
              Nous croyons particulièrement à la capacité des femmes à prendre toute leur place dans
              l’entrepreneuriat, l’innovation et les métiers technologiques — en rendant les outils
              stratégiques compréhensibles et concrets.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 border-t border-[#D9DCEB] pt-10">
            {COMPLEMENTARY_DIMENSIONS.map((dim) => {
              const Icon = dim.icon;
              return (
                <div
                  key={dim.number}
                  className="rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/70 p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums">
                      {dim.number}.
                    </span>
                    <Icon className="h-4 w-4 text-[#8270D8]" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#30283E]">{dim.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">{dim.detail}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <figure className="overflow-hidden rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/60 p-2">
              <img
                src={teamStandupCoffeeImg}
                alt="Échange informel de l'équipe GrowthPilot AI près de la fenêtre dans nos bureaux parisiens"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="aspect-[4/3] w-full rounded-[12px] object-cover"
              />
              <figcaption className="px-2 pt-2 pb-1 text-xs font-medium text-[#5E5570]">
                Échanges quotidiens d’équipe
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/60 p-2">
              <img
                src={officeOpenDesksImg}
                alt="Espace de travail ouvert de nos équipes marketing et stratégie à Paris"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="aspect-[4/3] w-full rounded-[12px] object-cover"
              />
              <figcaption className="px-2 pt-2 pb-1 text-xs font-medium text-[#5E5570]">
                Studio de travail · Paris
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/60 p-2">
              <img
                src={consultantVideoSessionImg}
                alt="Consultant GrowthPilot AI animant un atelier stratégique à distance avec un client B2B"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="aspect-[4/3] w-full rounded-[12px] object-cover"
              />
              <figcaption className="px-2 pt-2 pb-1 text-xs font-medium text-[#5E5570]">
                Accompagnement &amp; ateliers visio
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* SECTION 5 — NOTRE VISION & CONCLUSION */}
      <section id="story-vision" className="bg-[#F7F5FA] py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-[#5B48B6]">04 · Notre vision</p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-[#30283E] text-balance">
                Les grandes ambitions méritent les bons outils.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="inline-flex items-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Lancer mon diagnostic gratuit</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onBackToLanding}
                className="rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-3 text-sm font-medium text-[#30283E] hover:bg-[#E8E2F5]/60 transition-colors whitespace-nowrap shrink-0"
              >
                Retour à l’accueil
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VISION_VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-[18px] border border-[#D9DCEB] bg-white p-6"
                >
                  <Icon className="h-5 w-5 text-[#8270D8]" strokeWidth={1.75} />
                  <h3 className="mt-4 text-base font-bold text-[#30283E]">{val.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">{val.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </article>
  );
}
