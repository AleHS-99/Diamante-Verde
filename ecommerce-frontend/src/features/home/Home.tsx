// src/features/home/Home.tsx
import React from 'react';
import { Helmet } from 'react-helmet-async';
import Hero from '../../components/home/Hero';
import Categories from '../../components/home/Categories';
import LatestProducts from '../../components/home/LatestProducts';
import FAQ from '../../components/home/FAQ';

const Home: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Diamante Verde - Tu tienda de confianza</title>
        <meta name="description" content="Descubre productos increíbles a los mejores precios" />
      </Helmet>
      
      <Hero />
      <Categories />
      <LatestProducts />
      <FAQ />
      {/* Las siguientes secciones las añadiremos después */}
    </>
  );
};

export default Home;