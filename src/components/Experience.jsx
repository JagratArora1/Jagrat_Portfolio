/* eslint-disable react/prop-types */
import SectionTitle from "./SectionTitle";
import { experiences } from "../constants";

const Job = ({ experience }) => (
  <li className='job' data-open>
    <article className='plate'>
      <div className='job-head'>
        <span className='job-logo' style={{ background: experience.iconBg }}>
          <img src={experience.icon} alt={experience.company_name} />
        </span>
        <div>
          <h3>{experience.title}</h3>
          <p>{experience.company_name}</p>
        </div>
        <p className='job-date'>{experience.date}</p>
      </div>
      <ul>
        {experience.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </article>
  </li>
);

// Beside the jobs, scrolling pushes a key into a lock (src/stage/Lock.jsx).
const Experience = () => (
  <section id='work' className='section work'>
    <div className='work-lock'>
      <div data-slot='lock' />
    </div>
    <div className='work-jobs'>
      <SectionTitle kicker='What I have done so far'>Work Experience</SectionTitle>
      <ol>
        {experiences.map((experience) => (
          <Job key={`${experience.company_name}-${experience.date}`} experience={experience} />
        ))}
      </ol>
    </div>
  </section>
);

export default Experience;
