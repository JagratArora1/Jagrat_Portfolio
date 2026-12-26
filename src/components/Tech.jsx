import { useEffect, useState } from "react";

import { technologies } from "../constants";
import { dragToSpin, input } from "../stage/input";

const spin = dragToSpin("tech", 0.007);
const release = () => {
  input.techTarget = null;
};

const Tech = () => {
  const [front, setFront] = useState(-1);
  useEffect(() => {
    input.onTechFront = setFront;
    return () => {
      input.onTechFront = null;
    };
  }, []);

  return (
    <section className='section tech' aria-label='Technologies'>
      <div data-slot='tech' className='tech-stage' {...spin} />
      <ul onPointerLeave={release}>
        {technologies.map(({ name, icon }, index) => {
          const bringToFront = () => {
            input.techTarget = index;
          };
          return (
            <li key={name}>
              <button
                type='button'
                data-front={front === index || undefined}
                onPointerEnter={bringToFront}
                onFocus={bringToFront}
                onBlur={release}
                onClick={bringToFront}
              >
                <img src={icon} alt='' width='32' height='32' loading='lazy' />
                {name}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default Tech;
