/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ARCHIVE_TITLES, SERVICE_SLUGS, getPage, listSlugs } from "@/lib/ireauto/content";
import { DiviPage } from "@/components/sites/ireauto/divi/Renderer";
import type { PageContent } from "@/lib/ireauto/types";
import { ReceptionBand } from "@/components/sites/ireauto/reception/ReceptionPromo";

export const dynamicParams = false;

export function generateStaticParams() {
  return listSlugs().filter((s) => s !== "home").map((slug) => ({ slug }));
}

/** Several WordPress pages had no <h1> (SEO); add an accessible one when the content lacks it. */
const hasH1 = (p: PageContent) => !!p.archive || (!!p.post && !p.sections.some((s) => s.fullwidth)) || JSON.stringify(p.sections).includes("<h1");

const CANONICAL: Record<string, string> = { "politica-privacidad": "/politica-de-privacidad/" };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPage(slug);
  if (!p) return {};
  const title = ARCHIVE_TITLES[slug] ? `${ARCHIVE_TITLES[slug]} - Ireauto 2000` : p.title;
  return { title, ...(p.description ? { description: p.description } : {}), alternates: { canonical: CANONICAL[slug] ?? `/${slug}/` } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) notFound();
  const band = SERVICE_SLUGS.has(slug) || !!page.post || !!page.archive;
  // Insert the reception band before the closing contact / financing sections when present, else at the end.
  const contactIdx = page.sections.findIndex((s) => s.anchors?.includes("contacto") || s.anchors?.includes("cita-taller"));
  const at = contactIdx > 0 ? contactIdx - 1 : page.sections.length - 1;

  return (
    <>
      {page.archive && (
        <div className="ire-post">
          <h1 className="ire-post-title">{ARCHIVE_TITLES[slug] ?? page.title}</h1>
          <div className="dv-posts-cards">
            {page.archive.posts.map((p) => (
              <article key={p.href} className="dv-post-card">
                {p.image?.src && <a href={p.href}><img src={p.image.src} alt={p.image.alt || p.title} loading="lazy" /></a>}
                <h2><a href={p.href}>{p.title}</a></h2>
                {p.meta && <p className="dv-post-meta">{p.meta}</p>}
              </article>
            ))}
          </div>
        </div>
      )}
      {page.post && !page.sections.some((s) => s.fullwidth) && (
        <div className="ire-post">
          <h1 className="ire-post-title">{page.post.title}</h1>
          {page.post.meta && <p className="ire-post-meta">{page.post.meta}</p>}
        </div>
      )}
      {!hasH1(page) && <h1 className="sr-only">{(ARCHIVE_TITLES[slug] ?? page.title).replace(/ - Ireauto 2000$/, "")}</h1>}
      {page.html && <div className="ire-post dv-rich" dangerouslySetInnerHTML={{ __html: page.html }} />}
      <DiviPage page={page} inject={band ? { [at]: <ReceptionBand /> } : undefined} />
    </>
  );
}
