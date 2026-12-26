import SectionTitle from "./SectionTitle";
import { services } from "../constants";

// Each service is the window of a combination lock: a six-sided wheel rolls
// round until its name lines up.
const Wheel = ({ title, icon }) => (
  <li className='wheel' data-open>
    <div className='wheel-body'>
      <div className='wheel-face wheel-front'>
        <img src={icon} alt={title} width='64' height='64' />
        <h3>{title}</h3>
      </div>
      {[1, 2, 3, 4, 5].map((side) => (
        <div key={side} className='wheel-face' style={{ "--side": side }} aria-hidden='true' />
      ))}
    </div>
  </li>
);

const About = () => (
  <section id='about' className='section about'>
    <div className='about-top'>
      <div>
        <SectionTitle kicker='Introduction'>Overview.</SectionTitle>
        <p className='prose'>
          I&apos;m Jagrat Arora, a full-stack software developer based in Faridabad, India. At Quikkred, a digital lending platform, I lead development of the website, loan management CRM and backend, the Quikkred Connect partner app, VIKAM and Finvox, and I oversee the entire loan disbursement process. I build products end to end in TypeScript: React and Next.js web apps, React Native mobile apps, and Node.js (Fastify) services on PostgreSQL, MongoDB and Redis. Security has interested me since my first cybersecurity internships, and I bring it into everyday engineering, from end-to-end encryption and tenant isolation to hardened sign-in and role-based permissions. Before Quikkred I trained as a Java developer at Fidelity International. I like owning a feature from design to deployment, and I&apos;m always learning.
        </p>
      </div>
      {/* Also referenced as the "image" of the Person in index.html's
          structured data, so keep the same file name if you replace it. */}
      <div className='portrait' data-open>
        <img
          src='/jagrat-arora.jpg'
          alt='Jagrat Arora'
          width={800}
          height={1000}
          loading='lazy'
          decoding='async'
        />
      </div>
    </div>
    <ul className='wheels'>
      {services.map((service) => (
        <Wheel key={service.title} {...service} />
      ))}
    </ul>
  </section>
);

export default About;
