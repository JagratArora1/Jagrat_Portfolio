import { dragToSpin } from "../stage/input";

const spin = dragToSpin("door", 0.004);

// Pinned while the vault door opens (src/stage/Door.jsx) and the visitor goes
// through it to the computer inside.
const Hero = () => (
  <section className='hero' data-pinned>
    <div className='hero-pin'>
      <div data-slot='door' className='hero-door' {...spin}>
        {/* A still of the door, shown until the 3D one is ready (and instead of
            it where WebGL isn't available) */}
        <div className='hero-poster' />
      </div>
      <div data-slot='computer' className='hero-computer' />
      <div className='hero-text'>
        <h1>
          <span>Hi, I&apos;m</span> <strong>Jagrat Arora</strong>
        </h1>
        <p>Full-stack developer building secure fintech products for web and mobile.</p>
      </div>
      <a className='hero-cue' href='#about' aria-label='Scroll to About section'>
        <svg viewBox='0 0 24 24' width='26' height='26' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
          <path d='M12 5v14M5 12l7 7 7-7' />
        </svg>
      </a>
    </div>
  </section>
);

export default Hero;
