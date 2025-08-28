'use client';

import { useEffect } from 'react';
import './style.css';

const Landing = () => {
  
  useEffect(() => {
    window.location.href = "/tabela";
  }, []);
  
  return (
    <main>
      <section>
      </section>
    </main>
  )
};

export default Landing;