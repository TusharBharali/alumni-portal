import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TopRibbon } from '../components/Ribbons';
import {
  PORTAL_STORAGE_KEYS,
  SEED_DEFAULTS,
  readCollection,
  subscribePortalStorage,
} from '../shared/portalStorage';

interface EventsPageProps {
  onOpenJoin: () => void;
}

interface EventItem {
  id: string;
  category: 'reunion' | 'webinar' | 'mentoring' | 'meetup';
  categoryLabel: string;
  dateBadge: string;
  title: string;
  time: string;
  location: string;
  description: string;
  buttonLabel: string;
}

const EVENTS_DATA: EventItem[] = [
  {
    id: 'reunion-2026',
    category: 'reunion',
    categoryLabel: 'Campus Reunion',
    dateBadge: 'DEC 19, 2026',
    title: 'Annual TU CSE Alumni Reunion 2026',
    time: '10:00 AM to 5:00 PM IST',
    location: 'Council Hall and CSE Department, Napaam Campus',
    description:
      'Our flagship annual gathering welcoming past graduates from every batch back to university grounds. Enjoy faculty catch-ups, student project exhibitions, and a shared alumni lunch.',
    buttonLabel: 'RSVP FOR REUNION ↗',
  },
  {
    id: 'webinar-cloud',
    category: 'webinar',
    categoryLabel: 'Webinars & Talks',
    dateBadge: 'NOV 28, 2026',
    title: 'Building Reliable Cloud Architecture',
    time: '6:00 PM to 7:30 PM IST',
    location: 'Online via Google Meet · Ankur Sarma (Batch 2012)',
    description:
      'An interactive technical session sharing practical architecture lessons learned from scaling large distributed databases, followed by open questions from students.',
    buttonLabel: 'REGISTER FOR WEBINAR ↗',
  },
  {
    id: 'mock-interviews',
    category: 'mentoring',
    categoryLabel: 'Student Mentoring',
    dateBadge: 'NOV 21, 2026',
    title: 'Mock Interviews & Resume Reviews',
    time: '2:00 PM to 6:00 PM IST',
    location: 'Virtual 1-on-1 Sessions · Volunteer Mentors',
    description:
      'Alumni volunteers provide one-on-one resume reviews and conduct practice technical interviews to help graduating B.Tech, M.Tech, and MCA students gain interview confidence.',
    buttonLabel: 'VOLUNTEER AS MENTOR ↗',
  },
  {
    id: 'meetup-bengaluru',
    category: 'meetup',
    categoryLabel: 'Regional Meetup',
    dateBadge: 'DEC 05, 2026',
    title: 'Bengaluru Chapter Alumni Meetup',
    time: '5:30 PM to 8:30 PM IST',
    location: 'Indiranagar, Bengaluru',
    description:
      'An informal evening meetup for Tezpur University graduates living and working in Karnataka. Great company, familiar stories, and new professional friendships.',
    buttonLabel: 'RSVP FOR MEETUP ↗',
  },
  {
    id: 'mixer-guwahati',
    category: 'meetup',
    categoryLabel: 'Regional Meetup',
    dateBadge: 'JAN 09, 2027',
    title: 'Guwahati Tech Mixer & Dinner',
    time: '6:30 PM to 9:30 PM IST',
    location: 'Khanapara, Guwahati',
    description:
      'Connect with alumni building startups, leading regional IT offices, and working remotely across Assam. Open to graduates from all programs and batches.',
    buttonLabel: 'ATTEND MIXER ↗',
  },
  {
    id: 'talk-nlp',
    category: 'webinar',
    categoryLabel: 'Webinars & Talks',
    dateBadge: 'JAN 23, 2027',
    title: 'Research in Natural Language Processing',
    time: '3:30 PM to 5:00 PM IST',
    location: 'CSE Seminar Hall and Online · Dr. Priyakshi Dutta',
    description:
      'A research seminar on language processing for regional languages and low resource dialects, followed by a discussion on higher study opportunities in computing research.',
    buttonLabel: 'REGISTER FOR TALK ↗',
  },
];

export const EventsPage: React.FC<EventsPageProps> = ({ onOpenJoin }) => {
  const [filter, setFilter] = useState<string>('all');

  const mapEvents = (): EventItem[] => {
    const parsed = readCollection(PORTAL_STORAGE_KEYS.EVENTS, SEED_DEFAULTS.events);
    const dynamicEvents = parsed.map((item) => ({
      id: item.id,
      category: item.category || 'webinar',
      categoryLabel: item.categoryLabel || item.departmentName || 'Webinars & Talks',
      dateBadge: item.dateBadge || 'UPCOMING',
      title: item.title,
      time: item.time,
      location: item.location,
      description: item.description,
      buttonLabel: item.buttonLabel || 'REGISTER FOR SESSION ↗',
    }));

    const dynamicTitles = new Set(dynamicEvents.map((d) => d.title.toLowerCase()));
    const remainingBase = EVENTS_DATA.filter((b) => !dynamicTitles.has(b.title.toLowerCase()));
    return [...dynamicEvents, ...remainingBase];
  };

  const [eventsList, setEventsList] = useState<EventItem[]>(mapEvents);

  useEffect(() => {
    return subscribePortalStorage([PORTAL_STORAGE_KEYS.EVENTS], () => {
      setEventsList(mapEvents());
    });
  }, []);

  const filteredEvents =
    filter === 'all'
      ? eventsList
      : eventsList.filter((e) => e.category === filter);

  return (
    <>
      <TopRibbon />

      <main>
        {/* Hero Section */}
        <section className="hero text-center">
          <div className="hero-content">
            <img className="hero-crest" src="/tulogo.png" alt="Tezpur University Crest" />
            <div className="text-[11px] uppercase tracking-[.22em] text-blue-200 mb-2 font-semibold">
              TEZPUR UNIVERSITY · ALUMNI NETWORK
            </div>
            <h1 className="serif font-light text-white mb-2 leading-none">Events & Gatherings</h1>
            <p className="text-[14px] text-neutral-300 tracking-[.18em] font-medium uppercase max-w-xl mx-auto">
              RECONNECT, SHARE KNOWLEDGE AND CELEBRATE SHARED MILESTONES
            </p>
          </div>

          <div className="hero-features">
            <div className="feature-card text-white">
              <svg className="feature-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <path
                  d="M5 15 20 6l15 9M8 15v18h24V15M15 33V21h10v12M13 18h2m5 0h2m5 0h2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path d="M17 10h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
              <div>
                <h3>CAMPUS REUNIONS</h3>
                <p>Annual gatherings welcoming past graduates from every batch back to Napaam.</p>
              </div>
            </div>

            <div className="feature-card text-white">
              <svg className="feature-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <rect x="5" y="6" width="30" height="22" rx="2" stroke="currentColor" strokeWidth="1.7" />
                <path
                  d="M11 33h18M20 28v5M12 13h16M12 18h10"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <path
                  d="m26 22 3-3 3 3"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div>
                <h3>TECH WEBINARS</h3>
                <p>Online research seminars, architecture deep dives and practical tech talks.</p>
              </div>
            </div>

            <div className="feature-card text-white">
              <svg className="feature-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <path
                  d="M14 16a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM4 34v-3a7 7 0 0 1 14 0v3"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <path
                  d="M26 10a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM20 34v-2.5a5.5 5.5 0 0 1 11 0V34"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              <div>
                <h3>REGIONAL MIXERS</h3>
                <p>Informal alumni meetups in Bengaluru, Guwahati, Hyderabad and beyond.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filter-wrap">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
              type="button"
            >
              All Events
            </button>
            <button
              className={`filter-btn ${filter === 'reunion' ? 'active' : ''}`}
              onClick={() => setFilter('reunion')}
              type="button"
            >
              Campus Reunions
            </button>
            <button
              className={`filter-btn ${filter === 'webinar' ? 'active' : ''}`}
              onClick={() => setFilter('webinar')}
              type="button"
            >
              Webinars & Talks
            </button>
            <button
              className={`filter-btn ${filter === 'meetup' ? 'active' : ''}`}
              onClick={() => setFilter('meetup')}
              type="button"
            >
              Regional Meetups
            </button>
            <button
              className={`filter-btn ${filter === 'mentoring' ? 'active' : ''}`}
              onClick={() => setFilter('mentoring')}
              type="button"
            >
              Student Mentoring
            </button>
          </div>
        </div>

        {/* Events Grid */}
        <section className="dark-section">
          <div className="container-inner">
            <h2 className="serif section-title">Network Events Calendar.</h2>

            <div className="events-grid">
              {filteredEvents.map((evt) => (
                <article key={evt.id} className="event-card" data-category={evt.category}>
                  <div className="event-header">
                    <span className="event-date-badge">{evt.dateBadge}</span>
                    <span className="event-tag">{evt.categoryLabel}</span>
                  </div>
                  <div className="event-body">
                    <h3 className="event-title">{evt.title}</h3>
                    <div className="event-meta">
                      <div className="meta-row">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>{evt.time}</span>
                      </div>
                      <div className="meta-row">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span>{evt.location}</span>
                      </div>
                    </div>
                    <p className="event-desc">{evt.description}</p>
                    <button
                      type="button"
                      onClick={onOpenJoin}
                      className="event-rsvp-btn cursor-pointer border-0 text-left"
                    >
                      {evt.buttonLabel}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Propose an Event */}
        <section className="propose-section">
          <div className="container-inner">
            <div className="callout-box">
              <div>
                <h3>Host or Propose an Event</h3>
                <p>
                  Would you like to organize an alumni meetup in your city, host a technical workshop, or visit the
                  department for a guest lecture? We would love to help you make it happen.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to="/alumni"
                  className="callout-btn inline-block no-underline"
                  style={{ borderRadius: 0 }}
                >
                  PROPOSE VIA ALUMNI PORTAL &rarr;
                </Link>
                <button
                  type="button"
                  onClick={onOpenJoin}
                  className="callout-btn cursor-pointer border-0 bg-transparent text-neutral-300 hover:text-white"
                  style={{ borderRadius: 0 }}
                >
                  JOIN NETWORK
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default EventsPage;

