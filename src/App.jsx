import { useState } from 'react';
import { sections } from './site/data.js';
import Hero from './site/Hero.jsx';
import About from './site/About.jsx';
import Services from './site/Services.jsx';
import Work from './site/Work.jsx';
import Experience from './site/Experience.jsx';
import { Contact, Footer } from './site/Contact.jsx';
import SideNav from './site/SideNav.jsx';
import Ambient from './site/Ambient.jsx';
import { useActiveSection, useReveal } from './motion/useReveal.js';
import { useLinkTracking } from './game/track.js';
import { useMagnetic, useScrollFx, useSpotlight, useTilt } from './site/fx.js';

const IDS = sections.map((s) => s.id);

export default function App() {
  const [active, setActive] = useState('top');
  useReveal();
  useLinkTracking();
  useActiveSection(IDS, setActive);
  // Page-wide motion helpers: elements opt in with data-tilt, data-magnetic, data-spot, data-parallax, data-scroll-progress.
  useTilt();
  useMagnetic();
  useSpotlight();
  useScrollFx();
  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      {/* Decoration around the page: background light, film grain and the scroll line. The grid lines draw over the light. */}
      <Ambient />
      <div className="gridlines" aria-hidden="true"><div className="wrap"><span /><span /><span /><span /><span /></div></div>
      <SideNav active={active} />
      <Hero />
      <main>
        <About />
        <Services />
        <Work />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
