/* eslint-disable react/prop-types */
// A section's small line and its heading, which widens as it scrolls in.
const SectionTitle = ({ kicker, children }) => (
  <header className='title' data-open>
    <p>{kicker}</p>
    <h2>{children}</h2>
  </header>
);

export default SectionTitle;
