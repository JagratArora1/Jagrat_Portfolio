/* eslint-disable react/prop-types */
import SectionTitle from "./SectionTitle";
import { github } from "../assets";
import { projects } from "../constants";

const LiveIcon = () => (
  <svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    <path d='M14 4h6v6' />
    <path d='M20 4l-9 9' />
    <path d='M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5' />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox='0 0 24 24' width='18' height='18' fill='currentColor' aria-hidden='true'>
    <path d='M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z' />
  </svg>
);

const ProjectLink = ({ href, label, primary, children }) => (
  <a
    href={href}
    target='_blank'
    rel='noopener noreferrer'
    aria-label={label}
    title={label}
    className={primary ? "button button-primary" : "button"}
  >
    {children}
  </a>
);

// A safe-deposit box. Its lid starts shut over the text and swings open as the
// box scrolls in; the screenshot is on the inside of the lid.
const Project = ({
  name,
  description,
  tags,
  image,
  label,
  live_link,
  source_code_link,
  demo_video_link,
  demo_video_length,
}) => {
  const demoText = `Watch the demo${demo_video_length ? ` (${demo_video_length}, with sound)` : ""}`;
  return (
    <li className='box' data-open>
      <article>
        <div className='box-text'>
          <h4>{name}</h4>
          <p>{description}</p>
          <ul className='tags'>
            {tags.map((tag) => (
              <li key={tag.name}>#{tag.name}</li>
            ))}
          </ul>
          {(live_link || source_code_link || demo_video_link) && (
            <div className='box-links'>
              {live_link && (
                <ProjectLink href={live_link} label={`Open ${name} (live site)`} primary>
                  <LiveIcon />
                  Live site
                </ProjectLink>
              )}
              {source_code_link && (
                <ProjectLink href={source_code_link} label={`${name} source code on GitHub`}>
                  <img src={github} alt='' width='18' height='18' className='github-icon' />
                  Source code
                </ProjectLink>
              )}
              {demo_video_link && (
                <ProjectLink href={demo_video_link} label={`${demoText}: ${name} demo video`}>
                  <PlayIcon />
                  {demoText}
                </ProjectLink>
              )}
            </div>
          )}
        </div>
        <div className='box-lid'>
          <div className='box-image'>
            <img src={image} alt={name} loading='lazy' decoding='async' />
            {label && <span>{label}</span>}
          </div>
          <div className='box-front' aria-hidden='true'>
            <i />
          </div>
        </div>
      </article>
    </li>
  );
};

const groups = [
  {
    type: "work",
    title: "Work projects",
    intro:
      "Products I lead at Quikkred, where I also oversee the entire loan disbursement process. Their code is private, so these cards link to the live product where there is one.",
  },
  {
    type: "personal",
    title: "Personal projects",
    intro: "Things I've built on my own.",
  },
];

const ProjectGroup = ({ title, intro, items }) => (
  <div className='project-group'>
    <div className='group-head'>
      <h3>
        {title} <span>{items.length}</span>
      </h3>
      <p>{intro}</p>
    </div>
    <ul>
      {items.map((project) => (
        <Project key={project.name} {...project} />
      ))}
    </ul>
  </div>
);

const Works = () => (
  <section className='section projects'>
    <SectionTitle kicker='My work'>Projects.</SectionTitle>
    <p className='prose'>
      Products I lead at Quikkred, and things I&apos;ve built on my own.
      Use the buttons on each card to open the live site, the source code
      or a narrated demo video.
    </p>
    {groups.map((group) => (
      <ProjectGroup
        key={group.type}
        title={group.title}
        intro={group.intro}
        items={projects.filter((project) => project.type === group.type)}
      />
    ))}
  </section>
);

export default Works;
