import { useState } from "react";
import emailjs from "@emailjs/browser";

import SectionTitle from "./SectionTitle";
import { dragToSpin } from "../stage/input";

const spin = dragToSpin("planet");

const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const handleChange = (e) => {
    const { target } = e;
    const { name, value } = target;

    setForm({
      ...form,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus("");

    emailjs
      .send(
        'service_pqa0juj',
        'template_sah37kn',
        {
          from_name: form.name,
          to_name: "Jagrat Arora",
          from_email: form.email,
          to_email: "jagratarora293@gmail.com",
          message: form.message,
        },
        {
          publicKey: '965FyAhrJ1Hu5T3Zg',
          // Client-side spam friction. The real protection is the EmailJS
          // dashboard config (fixed recipient, domain allowlist, rate limit).
          blockHeadless: true,
          limitRate: { id: 'contact-form', throttle: 10000 },
        }
      )
      .then(
        () => {
          setLoading(false);
          setStatus("Thank you. I will get back to you as soon as possible.");

          setForm({
            name: "",
            email: "",
            message: "",
          });
        },
        (error) => {
          setLoading(false);
          console.error(error);

          setStatus("Ahh, something went wrong. Please try again.");
        }
      );
  };

  return (
    <section id='contact' className='section contact'>
      <div>
        <SectionTitle kicker='Get in touch'>Contact.</SectionTitle>
        <form onSubmit={handleSubmit} className='plate'>
          <label>
            <span>Your Name</span>
            <input
              type='text'
              name='name'
              autoComplete='name'
              value={form.name}
              onChange={handleChange}
              required
              maxLength={100}
              placeholder="What's your good name?"
            />
          </label>
          <label>
            <span>Your email</span>
            <input
              type='email'
              name='email'
              autoComplete='email'
              value={form.email}
              onChange={handleChange}
              required
              maxLength={254}
              placeholder="What's your web address?"
            />
          </label>
          <label>
            <span>Your Message</span>
            <textarea
              rows={6}
              name='message'
              value={form.message}
              onChange={handleChange}
              required
              maxLength={5000}
              placeholder='What you want to say?'
            />
          </label>
          <button type='submit' className='button button-primary' disabled={loading}>
            {loading ? "Sending..." : "Send"}
          </button>
          <p role='status' className='form-status'>
            {status}
          </p>
        </form>
      </div>
      <div data-slot='planet' className='contact-planet' {...spin} />
    </section>
  );
};

export default Contact;
