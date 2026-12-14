import React from 'react';
import { Link } from 'react-router-dom';

export interface HeroFeatureItem {
  title: string;
  description: string;
  icon: React.ReactNode;
  to?: string;
  onClick?: () => void;
}

interface PageHeroProps {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
  features: HeroFeatureItem[];
}

export const PageHero: React.FC<PageHeroProps> = ({
  id,
  eyebrow = 'TEZPUR UNIVERSITY · ALUMNI NETWORK',
  title,
  subtitle,
  features,
}) => {
  return (
    <section id={id} className="hero text-center">
      <div className="hero-content relative z-10">
        <img className="hero-crest" src="/tulogo.png" alt="Tezpur University Crest" />
        <div className="hero-eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p className="hero-subtitle">{subtitle}</p>
      </div>

      <div className="hero-features text-left">
        {features.map((item, idx) => {
          const content = (
            <>
              {item.icon}
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </>
          );

          if (item.to) {
            return (
              <Link
                key={`${item.title}-${idx}`}
                className="feature-card text-white no-underline"
                to={item.to}
              >
                {content}
              </Link>
            );
          }

          if (item.onClick) {
            return (
              <button
                key={`${item.title}-${idx}`}
                type="button"
                onClick={item.onClick}
                className="feature-card text-white no-underline text-left cursor-pointer"
              >
                {content}
              </button>
            );
          }

          return (
            <div key={`${item.title}-${idx}`} className="feature-card text-white">
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default PageHero;
