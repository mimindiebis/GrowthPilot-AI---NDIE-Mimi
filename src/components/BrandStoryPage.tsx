import { useState } from 'react';
import {
  ArrowLeft,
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
import heroOrbitImg from '../assets/images/hero_orbit_soft_lilac_1794565909993.jpg';
import brandStoryOrbitImg from '../assets/images/brand_story_orbit_editorial_1794565911151.jpg';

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
      'Analyse structurée de votre profil d’entreprise, génération de recommandations ciblées et assistant conversationnel contextualisé.',
    icon: Cpu,
  },
  {
    number: '02',
    title: 'Stratégie marketing',
    detail:
      'Évaluation de cinq domaines clés, hiérarchisation des priorités et organisation concrète en un plan d’action sur 30 jours.',
    icon: Target,
  },
  {
    number: '03',
    title: 'Expertise humaine',
    detail:
      'Possibilité de solliciter à tout moment un accompagnement humain sur mesure lorsque vous souhaitez accélérer l’exécution.',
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
  const [constatImgFailed, setConstatImgFailed] = useState(false);
  const [founderImgFailed, setFounderImgFailed] = useState(false);

  return (
    <article className="bg-[#F7F5FA] text-[#30283E] animate-fade-in-soft">
      {/* SECTION 1 — HERO */}
      <section className="relative overflow-hidden bg-[#F7F5FA] border-b border-[#D9DCEB]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-[#E8E2F5] opacity-80 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-14 lg:pb-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#5E5570] hover:text-[#30283E] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Retour à l’accueil</span>
            </button>

            <nav aria-label="Chapitres de l'histoire" className="hidden md:flex items-center gap-6 text-xs font-medium text-[#5E5570]">
              <a href="#story-constat" className="hover:text-[#5B48B6] transition-colors">
                Le constat
              </a>
              <a href="#story-fondatrice" className="hover:text-[#5B48B6] transition-colors">
                La fondatrice
              </a>
              <a href="#story-convictions" className="hover:text-[#5B48B6] transition-colors">
                Nos convictions
              </a>
              <a href="#story-vision" className="hover:text-[#5B48B6] transition-colors">
                Notre vision
              </a>
            </nav>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold tracking-wide text-[#5B48B6]">
                Notre histoire <span aria-hidden="true">·</span> Notre vision
              </p>

              <h1 className="font-editorial text-[clamp(2.15rem,4.3vw,3.65rem)] font-semibold leading-[1.09] tracking-tight text-[#30283E] text-balance">
                Et si la technologie pouvait changer notre façon de voir les choses ?
              </h1>

              <div className="max-w-2xl space-y-4 text-base sm:text-[17px] leading-relaxed text-[#5E5570]">
                <p>
                  Nous vivons dans un monde où les idées peuvent devenir des projets, où les
                  ambitions peuvent devenir des entreprises et où la technologie ouvre des
                  possibilités qui semblaient autrefois inaccessibles.
                </p>
                <p className="font-medium text-[#30283E]">
                  Mais encore faut-il savoir comment s’en saisir.
                </p>
                <p>
                  GrowthPilot AI est née d’une conviction : l’intelligence artificielle ne devrait
                  pas être réservée à ceux qui en maîtrisent déjà les codes. Elle devrait être
                  accessible à toutes celles et ceux qui ont envie d’aller plus loin.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative mx-auto aspect-square w-full max-w-[350px] flex items-center justify-center group">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-tr from-[#B7A9E8]/45 to-[#E8E2F5]/75 blur-2xl gp-aura-pulse"
                />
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
                <div className="relative h-[82%] w-[82%] overflow-hidden rounded-full border-2 border-white/90 bg-white shadow-(--shadow-soft)">
                  {!heroOrbitFailed ? (
                    <div className="h-full w-full gp-orbit-image-spin">
                      <img
                        src={heroOrbitImg}
                        alt="Illustration 3D Orbit translucide lilas représentant la clarté et la croissance"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroOrbitFailed(true)}
                        className="h-full w-full object-cover scale-[1.32]"
                      />
                    </div>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#E8E2F5]/40 p-8">
                      <BrandMark className="h-24 w-24" variant="lilac" />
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
      <section id="story-constat" className="bg-white py-16 lg:py-24 border-b border-[#D9DCEB]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold text-[#5B48B6]">01 · Le constat</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-[#30283E] text-balance">
                L’ambition ne manque pas. Les moyens pour la concrétiser, parfois.
              </h2>

              <div className="space-y-4 text-base leading-relaxed text-[#5E5570]">
                <p>
                  Développer une entreprise demande bien plus qu’une bonne idée. Il faut comprendre
                  son marché, attirer les bons clients, construire une stratégie, communiquer
                  efficacement et prendre les bonnes décisions.
                </p>
                <p>
                  Pour beaucoup de petites entreprises, ces enjeux représentent un véritable défi.
                  Les ressources sont limitées, le temps manque et les outils disponibles peuvent
                  sembler complexes.
                </p>
                <p>
                  Parallèlement, l’intelligence artificielle transforme profondément les métiers du
                  marketing et de la stratégie.
                </p>
                <p>
                  Une opportunité immense, mais qui ne devrait pas être réservée aux grandes
                  entreprises ou aux experts de la technologie.
                </p>
                <p className="font-medium text-[#30283E]">
                  C’est de ce décalage qu’est née notre réflexion.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="animate-gentle-float group overflow-hidden rounded-[20px] border border-[#D9DCEB] bg-[#F7F5FA] p-3 shadow-(--shadow-soft)">
                <div className="overflow-hidden rounded-[14px] aspect-[4/3] bg-white gp-glass-sheen">
                  {!constatImgFailed ? (
                    <img
                      src={brandStoryOrbitImg}
                      alt="Composition sculpturale en verre dépoli lavande illustrant la structuration stratégique"
                      referrerPolicy="no-referrer"
                      onError={() => setConstatImgFailed(true)}
                      className="h-full w-full object-cover gp-orbit-image-motion transition-transform duration-700 ease-out group-hover:scale-[1.08]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#E8E2F5]/35">
                      <BrandMark className="h-16 w-16" variant="lilac" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — LA FONDATRICE */}
      <section
        id="story-fondatrice"
        className="bg-[#E8E2F5]/35 py-16 lg:py-24 border-b border-[#D9DCEB]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
            {/* Portrait réel (au-dessus sur mobile, à gauche sur desktop), sans filtre ni altération */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-[#5B48B6]">
                    La fondatrice de GrowthPilot AI
                  </span>
                  <BrandMark className="h-5 w-5" variant="lilac" />
                </div>

                <div className="overflow-hidden rounded-[20px] border border-[#D9DCEB] bg-white p-3 shadow-(--shadow-soft)">
                  {!founderImgFailed ? (
                    <img
                      src="/assets/aistudio/IMG_1117_7fa01da6.JPEG"
                      alt="Portrait professionnel en noir et blanc de la fondatrice de GrowthPilot AI"
                      decoding="async"
                      onError={() => setFounderImgFailed(true)}
                      className="w-full aspect-square rounded-[14px] object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center rounded-[14px] bg-[#F7F5FA]">
                      <BrandMark className="h-16 w-16" variant="lilac" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Récit fondatrice */}
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold text-[#5B48B6]">02 · La fondatrice</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-[#30283E] text-balance">
                À l’origine, une envie d’entreprendre autrement.
              </h2>

              <div className="space-y-4 text-base leading-relaxed text-[#30283E]/85">
                <p className="font-semibold text-[#30283E]">
                  Je suis la fondatrice de GrowthPilot AI.
                </p>
                <p>
                  Mon parcours dans le commerce, le marketing et la gestion de projet m’a permis de
                  découvrir plusieurs facettes du développement d’une entreprise : comprendre les
                  besoins des clients, construire des projets, développer une présence digitale et
                  réfléchir à des stratégies pour faire évoluer une activité.
                </p>
                <p>
                  Au fil de ces expériences, une question a progressivement pris de l’importance :
                  comment rendre les nouvelles technologies réellement utiles et accessibles aux
                  entreprises qui n’ont pas nécessairement les ressources d’une grande structure ?
                </p>
                <p>
                  J’ai voulu imaginer un projet qui réunisse ce qui m’intéresse profondément : le
                  marketing, la créativité, l’innovation et l’intelligence artificielle.
                </p>
                <p>
                  Pas simplement pour suivre une tendance, mais pour construire quelque chose qui
                  puisse avoir une véritable utilité.
                </p>
                <p className="font-semibold text-[#30283E]">
                  GrowthPilot AI est le résultat de cette ambition.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — NOS CONVICTIONS */}
      <section
        id="story-convictions"
        className="relative overflow-hidden bg-[#F7F5FA] py-16 lg:py-24 border-b border-[#D9DCEB]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8E2F5]/80 blur-3xl"
        />

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-4">
            <span className="h-px w-12 bg-[#D9DCEB]" aria-hidden="true" />
            <BrandMark className="h-8 w-8" variant="lilac" />
            <span className="h-px w-12 bg-[#D9DCEB]" aria-hidden="true" />
          </div>

          <p className="mt-6 text-xs font-semibold text-[#5B48B6]">03 · Nos convictions</p>

          <blockquote className="mt-4 font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-tight text-[#30283E] text-balance">
            « L’innovation doit être une opportunité pour tout le monde. »
          </blockquote>

          <div className="mx-auto mt-10 max-w-2xl space-y-5 text-base sm:text-[17px] leading-relaxed text-[#5E5570] text-left sm:text-center">
            <p>
              Il existe encore des barrières dans l’accès à la technologie : le manque de
              connaissances, la complexité des outils, le sentiment de ne pas être légitime ou
              simplement la difficulté de savoir par où commencer.
            </p>
            <p className="font-medium text-[#30283E]">
              Nous voulons contribuer à faire évoluer cette réalité.
            </p>
            <p>
              Nous croyons particulièrement à la capacité des femmes à prendre leur place dans
              l’entrepreneuriat, l’innovation et les métiers technologiques.
            </p>
            <p>
              Non pas parce que la technologie devrait leur être réservée, mais parce qu’elles
              doivent pouvoir y accéder pleinement, l’utiliser, l’influencer et contribuer à la
              faire évoluer.
            </p>
            <p className="font-editorial text-xl sm:text-2xl font-medium italic text-[#30283E] pt-2">
              Notre ambition est simple : rendre la technologie plus accessible pour que chacun
              puisse développer la sienne.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 5 — LA NAISSANCE DE GROWTHPILOT AI */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#D9DCEB]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold text-[#5B48B6]">
                04 · La naissance de GrowthPilot AI
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-[#30283E] text-balance">
                L’intelligence artificielle donne les possibilités. La stratégie leur donne une
                direction.
              </h2>

              <p className="text-base leading-relaxed text-[#5E5570]">
                GrowthPilot AI repose sur une idée : associer la puissance de l’intelligence
                artificielle à la réflexion stratégique et à l’expertise humaine.
              </p>

              <div>
                <p className="text-sm font-semibold text-[#30283E]">
                  Nous avons imaginé une plateforme capable d’aider les entreprises à :
                </p>
                <ul className="mt-4 space-y-3 text-sm sm:text-base text-[#5E5570]">
                  <li className="flex items-start gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8270D8]" />
                    <span>Comprendre leur maturité marketing.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8270D8]" />
                    <span>Identifier leurs opportunités de croissance.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8270D8]" />
                    <span>Construire des recommandations adaptées à leurs objectifs.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8270D8]" />
                    <span>Organiser leurs priorités grâce à un plan d’action concret.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8270D8]" />
                    <span>Accéder à un accompagnement humain lorsque cela devient nécessaire.</span>
                  </li>
                </ul>
              </div>

              <p className="text-base font-medium text-[#30283E] pt-1">
                Parce qu’une technologie n’a de valeur que lorsqu’elle permet de passer de l’idée à
                l’action.
              </p>
            </div>

            {/* Complémentarité des 3 dimensions */}
            <div className="lg:col-span-6 space-y-4">
              {COMPLEMENTARY_DIMENSIONS.map((dim) => {
                const Icon = dim.icon;
                return (
                  <div
                    key={dim.number}
                    className="rounded-[20px] border border-[#D9DCEB] bg-[#F7F5FA]/75 p-6 flex items-start gap-4 transition-colors hover:border-[#B7A9E8] hover:bg-white"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E8E2F5] text-[#5B48B6]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums">
                          {dim.number}.
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-[#30283E]">
                          {dim.title}
                        </h3>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">{dim.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 — NOTRE VISION */}
      <section id="story-vision" className="bg-[#F7F5FA] py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold text-[#5B48B6]">05 · Notre vision</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-[#30283E] text-balance">
              Nous ne voulons pas simplement suivre l’évolution du marketing. Nous voulons
              contribuer à la façonner.
            </h2>
            <p className="text-base leading-relaxed text-[#5E5570]">
              GrowthPilot AI ambitionne de devenir un environnement dans lequel les entreprises
              peuvent apprendre, expérimenter, progresser et développer leur potentiel.
            </p>
            <p className="text-base leading-relaxed text-[#5E5570]">
              Nous voulons rendre les outils stratégiques plus accessibles, simplifier l’utilisation
              de l’intelligence artificielle et replacer l’humain au cœur de la transformation
              digitale.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VISION_VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B7A9E8] hover:shadow-(--shadow-soft)"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#E8E2F5] text-[#5B48B6]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-5 text-sm font-bold tracking-wider uppercase text-[#30283E]">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5E5570]">{val.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7 — CONCLUSION (Deep Plum #30283E) */}
      <section className="relative overflow-hidden bg-[#30283E] py-18 lg:py-24 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#8270D8]/25 blur-3xl"
        />

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex justify-center">
            <BrandMark className="h-10 w-10" variant="light" />
          </div>

          <h2 className="mt-6 font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-tight text-white text-balance">
            Les grandes ambitions méritent de nouvelles possibilités.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#E8E2F5]/90">
            Chaque projet mérite les bons outils. Chaque idée mérite une chance de grandir. Et
            chaque ambition mérite d’être accompagnée.
          </p>

          <p className="mt-6 text-sm font-semibold tracking-wide text-[#B7A9E8]">
            Think Growth. Powered by AI.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7A9E8]"
            >
              <span>Découvrir GrowthPilot AI</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onStartDiagnostic}
              className="inline-flex items-center justify-center rounded-[12px] border border-white/25 bg-white/5 px-5 py-3.5 text-sm font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              Lancer mon diagnostic gratuit
            </button>
          </div>
        </div>
      </section>
    </article>
  );
}
