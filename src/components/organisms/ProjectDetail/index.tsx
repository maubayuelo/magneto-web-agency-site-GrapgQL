import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import DOMPurify from 'isomorphic-dompurify';
import type { ProjectData, ProjectGalleryItem } from '@/data/projects';
import type { Locale } from '@/i18n/config';
import { format, getDictionary } from '@/i18n/dictionary';
import { localizePath } from '@/i18n/paths';
import './ProjectDetail.scss';

/** "https://www.dangelwellness.ca/fr/" → "dangelwellness.ca" (the live-link label, Phase 5a). */
export function liveSiteDomain(url: string | undefined): string {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

interface ProjectDetailProps {
  project: ProjectData;
  locale: Locale;
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({ project, locale }) => {
  const t = getDictionary(locale);
  return (
    <div className="main project-detail pt-lg-responsive pb-lg-responsive">
      <div className="project-detail__container">

        {/* Header */}
        <header className="project-detail__header">
          <h1 className="typo-4xl-extrabold typo-center m-0">{project.title}</h1>
          {project.tagText && (
            <h2 className="typo-2xl-bold mt-15 typo-center">{project.tagText}</h2>
          )}

          {/* Main Image. The file's own size (from the CMS) sets the reserved box, so nothing shifts when it loads
              and no aspect ratio is cropped; 1200×600 is only the fallback when the CMS has no dimensions. */}
          <div className="project-detail__image mb-md-responsive mt-15">
            <Image
              src={project.image}
              alt={project.title}
              width={project.imageWidth || 1200}
              height={project.imageHeight || 600}
              className="project-detail__main-image"
              priority
            />
          </div>

          <div
            className="project-detail__description typo-xl-medium pb-30"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(project.description || '') }}
          />
        </header>

        {/* Challenges, Solutions, Results in columns */}
        <div className="project-detail__columns mb-md-responsive">
          {/* Challenges */}
          {project.challenges && project.challenges.length > 0 && (
            <div className="project-detail__column">
              <h3 className="project-detail__column-title typo-2xl-extrabold">{t.projectDetail.challenges}</h3>
              <ul className="project-detail__list">
                {project.challenges.map((challenge, index) => (
                  <li key={index} className="typo-lg-medium">
                    {challenge}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Solutions */}
          {project.solutions && project.solutions.length > 0 && (
            <div className="project-detail__column">
              <h3 className="project-detail__column-title typo-2xl-extrabold">{t.projectDetail.solutions}</h3>
              <ul className="project-detail__list">
                {project.solutions.map((solution, index) => (
                  <li key={index} className="typo-lg-medium">
                    {solution}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Results */}
          {project.results && project.results.length > 0 && (
            <div className="project-detail__column">
              <h3 className="project-detail__column-title typo-2xl-extrabold">{t.projectDetail.results}</h3>
              <ul className="project-detail__list">
                {project.results.map((result, index) => (
                  <li key={index} className="typo-lg-medium">
                    <div className="project-detail__result-item">
                      <div className="project-detail__check-icon">
                        <Image
                          src="/assets/images/ico-check.svg"
                          alt=""
                          width={18}
                          height={18}
                          className="project-detail__check"
                        />
                      </div>
                      <span>{result}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Gallery - Full width images */}
        {project.gallery && project.gallery.length > 0 && (
          <div className="project-detail__gallery typo-center pb-md-responsive">
            {project.gallery.map((img: ProjectGalleryItem, i: number) => {
              const isMobileScreenshot = img.isMobileScreenshot;
              return (
                <div key={i} className={`project-detail__image mb-md-responsive${isMobileScreenshot ? ' project-detail__image--mobile-stage' : ''}`}>
                  <Image
                    // An item without an image passes null through, as before (every gallery item has one today).
                    src={img.image as string}
                    alt={img.footNote || format(t.cmsFallback.galleryImageAlt, { n: i + 1 })}
                    width={isMobileScreenshot ? 400 : 1200}
                    height={isMobileScreenshot ? 866 : 600}
                    className={`project-detail__main-image${isMobileScreenshot ? ' project-detail__main-image--mobile' : ''}`}
                  />
                  {/* Design round A5: no empty caption <p> (its margin left a gap under uncaptioned images). */}
                  {img.footNote?.trim() ? <p>{img.footNote}</p> : null}
                </div>
              );
            })}

            {project.projectUrl && (
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-detail__external-link typo-sm-medium mt-sm-responsive mb-lg-responsive"
            >
              {format(t.projectDetail.viewLiveSite, { domain: liveSiteDomain(project.projectUrl) })}
              <svg
                className="project-detail__external-link-icon"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 17L17 7M17 7H7M17 7V17" />
              </svg>
            </a>
          )}
          </div>
        )}

        {/* Back Button */}
        <nav className="project-detail__navigation mt-sm-responsive">
          
          <Link href={localizePath('/projects', locale)} className="btn btn-secondary">
            {t.projectDetail.backToProjects}
          </Link>
        </nav>

      </div>
    </div>
  );
};
