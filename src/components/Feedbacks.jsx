/* eslint-disable react/prop-types */
import SectionTitle from "./SectionTitle";
import { testimonials } from "../constants";

// "Arko Bagchi" -> "AB", "Miss Abha" -> "A" (titles are skipped).
const initials = (name) =>
  name
    .split(" ")
    .filter((word) => word && !/^(mr|mrs|ms|miss|dr|prof)\.?$/i.test(word))
    .map((word) => word[0].toUpperCase())
    .slice(0, 2)
    .join("");

const Quote = ({ testimonial, name, designation, company, image }) => (
  <li className='quote' data-open>
    <figure className='plate'>
      <span className='quote-mark'>&quot;</span>
      <blockquote>{testimonial}</blockquote>
      <figcaption>
        {image ? (
          <img src={image} alt={name} className='quote-face' />
        ) : (
          // No photo yet: show initials. Add an `image` to the testimonial in
          // src/constants/index.js to use a real photo instead.
          <span aria-hidden='true' className='quote-face'>
            {initials(name)}
          </span>
        )}
        <div>
          <p className='quote-name'>
            <span>@</span> {name}
          </p>
          <p>
            {designation} of {company}
          </p>
        </div>
      </figcaption>
    </figure>
  </li>
);

const Feedbacks = () => (
  <section className='section quotes'>
    <SectionTitle kicker='What others say'>Testimonials.</SectionTitle>
    <div data-slot='keys' className='quotes-keys' />
    <ul>
      {testimonials.map((testimonial) => (
        <Quote key={testimonial.name} {...testimonial} />
      ))}
    </ul>
  </section>
);

export default Feedbacks;
