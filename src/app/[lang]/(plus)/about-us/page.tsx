import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { toLocale } from '@/components/plus/helpers';
import { Arrow, Box, Calendar, Check, ClipboardCheck, Headset, Layers, Printer, Shield } from '@/components/plus/icons';
import pages from '@/components/plus/pages.module.css';
import ServeMap from '@/components/plus/ServeMap';
import serve from '@/components/plus/serve.module.css';
import work from '@/components/plus/work.module.css';
import { Rich } from '@/components/plus/Rich';
import ui from '@/components/plus/ui.module.css';
import { getPlusCopy } from '@/content/plus';
import { alternates, localePath } from '@/lib/i18n';

export async function generateMetadata({ params }: PageProps<'/[lang]/about-us'>): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const t = getPlusCopy(lang).meta;
  return { title: t.aboutTitle, description: t.aboutDescription, alternates: alternates('/about-us', lang) };
}

export default async function AboutPage({ params }: PageProps<'/[lang]/about-us'>) {
  const lang = toLocale((await params).lang);
  const t = getPlusCopy(lang);
  const a = t.about;
  const highlightIcons = [Calendar, Box, Printer, Shield];
  const differentIcons = [Layers, ClipboardCheck, Headset];
  const storyImages = ['/images/plus/about/story-counter.jpg', '/images/plus/industry-logistics.jpg', '/images/plus/industry-retail.png'];

  return (
    <>
      <section className={pages.hero}>
        <div className={`${ui.container} ${pages.heroGrid}`}>
          <div>
            <nav className={ui.breadcrumbs} aria-label={t.common.breadcrumb}>
              <ol>
                <li><Link href={localePath(lang, '/plus')}>{t.common.home}</Link></li>
                <li aria-current="page">{a.eyebrow}</li>
              </ol>
            </nav>
            <h1><Rich text={a.title} /></h1>
            <p className={pages.lead}>{a.lead}</p>
            <div className={pages.ctas}>
              <Link className={`${ui.btn} ${ui.primary}`} href={localePath(lang, '/contactus')}>{a.contactSales} <Arrow /></Link>
              <Link className={`${ui.btn} ${ui.ghost}`} href={localePath(lang, '/shop')}>{a.shop}</Link>
            </div>
          </div>
          <div className={pages.heroMedia}>
            <div className={pages.heroPhoto}>
              <div className={pages.parallaxFill} data-parallax="0.08"><Image src="/images/plus/industry-logistics.jpg" alt={a.imageAlt} fill preload sizes="(max-width: 980px) 100vw, 600px" /></div>
            </div>
            <div className={pages.statCard} aria-hidden="true">
              <b>15+</b>
              <span>{t.home.trust[0].text}</span>
            </div>
          </div>
        </div>
        <div className={ui.container}>
          <ul className={pages.highlights}>
            {a.highlights.map((h, i) => {
              const Icon = highlightIcons[i];
              return <li key={h} data-reveal data-reveal-delay={String(Math.min(i + 1, 6))}><span><Icon /></span>{h}</li>;
            })}
          </ul>
        </div>
      </section>

      <section className={ui.section} aria-labelledby="story-title">
        <div className={ui.container}>
          <div className={ui.secHead} data-reveal><div><h2 id="story-title"><Rich text={a.storyTitle} /></h2><p>{a.storyText}</p></div></div>
          <ol className={pages.story} role="list">
            {a.story.map((s, i) => (
              <li key={s.title} className={pages.storyCard} data-reveal data-reveal-delay={String(Math.min(i + 1, 6))}>
                <div className={pages.storyImg}>
                  <Image src={storyImages[i]} alt="" fill sizes="(max-width: 980px) 100vw, 420px" />
                  <span className={pages.storyNum}>0{i + 1}</span>
                </div>
                <div className={pages.storyBody}><h3>{s.title}</h3><p>{s.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- What makes us different / How we work ---------- */}
      <section className={work.work}>
        <div className={ui.container}>
          <div className={work.row} aria-labelledby="diff-title">
            <div className={work.copy} data-reveal="left">
              <h2 id="diff-title"><Rich text={a.differentTitle} /></h2>
              <p className={work.lead}>{a.differentText}</p>
              <ul className={work.values}>
                {a.different.map((d, i) => {
                  const Icon = differentIcons[i];
                  return (
                    <li key={d.title}>
                      <span className={work.valueIcon} aria-hidden="true"><Icon /></span>
                      <h3>{d.title}</h3>
                      <p>{d.text}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className={work.photo} data-reveal="fade">
              <Image src="/images/plus/about/awraquna-van.jpg" alt={a.differentImageAlt} fill sizes="(max-width: 980px) 100vw, 560px" style={{ objectPosition: "50% 72%" }} />
            </div>
          </div>

          <hr className={work.divider} />

          <div className={`${work.row} ${work.rowFlip}`} aria-labelledby="how-title">
            <div className={work.photo} data-reveal="fade">
              <Image src="/images/plus/hero-still.jpg" alt={a.howImageAlt} fill sizes="(max-width: 980px) 100vw, 420px" />
            </div>
            <div className={work.copy} data-reveal="right">
              <h2 id="how-title"><Rich text={a.howTitle} /></h2>
              <p className={work.lead}>{a.howText}</p>
              <ol className={work.steps} role="list">
                {a.how.map((h, i) => (
                  <li key={h.title}>
                    <span className={work.num} aria-hidden="true">{i + 1}</span>
                    <h3>{h.title}</h3>
                    <p>{h.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className={serve.serve} aria-labelledby="serve-title">
        <div className={`${ui.container} ${serve.inner}`}>
          <div className={serve.copy} data-reveal="left">
            <p className={serve.eyebrow}>{a.serveEyebrow}</p>
            <h2 id="serve-title">{a.serveTitleA}<em>{a.serveTitleEm}</em></h2>
            <p className={serve.lead}>{a.serveText}</p>
            <Link className={`${ui.linkArrow} ${serve.ask}`} href={localePath(lang, '/contactus')}>{a.serveAsk} <Arrow /></Link>
            <ul className={serve.points} data-stagger>
              {a.servePoints.map((pt) => (
                <li key={pt.title}><span className={serve.tick} aria-hidden="true"><Check /></span><div><strong>{pt.title}</strong><span>{pt.text}</span></div></li>
              ))}
            </ul>
          </div>
          <div data-reveal="fade" style={{ display: 'grid' }}>
            <ServeMap label={a.serveMapLabel} credit={a.mapCredit} cities={a.cities} />
          </div>
        </div>
      </section>
    </>
  );
}
