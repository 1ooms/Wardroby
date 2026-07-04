"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

export default function Home() {
  const [appUrl, setAppUrl] = useState("#");

  useEffect(() => {
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const protocol = window.location.protocol;
    
    if (hostname.startsWith('app.')) {
      setAppUrl('/dashboard');
    } else {
      setAppUrl(`${protocol}//app.${hostname}${port}/dashboard`);
    }
  }, []);

  return (
    <div className="flex flex-col flex-1 w-full">
      <section className="w-full py-12 md:py-20 lg:py-32 flex-1 flex items-center">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16 items-center w-full">
          <div className="flex flex-col justify-center space-y-8">
            <div className="space-y-6">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none text-wardrobe-primary leading-[1.15]">
                Your Wardrobe, <br className="hidden sm:inline" />
                <span className="text-wardrobe-secondary">Beautifully Organized.</span>
              </h1>
              <p className="max-w-[600px] text-wardrobe-secondary md:text-xl/relaxed lg:text-lg/relaxed xl:text-xl/relaxed leading-relaxed font-medium">
                Catalog your fashion items, mix and match outfits, and bring order to your closet. Wardroby is the premium digital home for your personal style.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href={appUrl}
                className="inline-flex h-14 items-center justify-center bg-wardrobe-primary px-8 text-sm font-semibold text-wardrobe-bg transition-colors hover:bg-wardrobe-primary-hover uppercase tracking-wider group"
              >
                Start cataloging
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          </div>
          <div className="flex items-center justify-center relative">
            {/* Modular decorative elements */}
            <div className="absolute -top-6 -right-6 w-24 h-24 border-t-4 border-r-4 border-wardrobe-muted/20 hidden lg:block"></div>
            <div className="absolute -bottom-6 -left-6 w-24 h-24 border-b-4 border-l-4 border-wardrobe-muted/20 hidden lg:block"></div>
            
            <div className="relative w-full aspect-square bg-wardrobe-surface overflow-hidden shadow-2xl border-4 border-white z-10 hover:shadow-wardrobe-muted/50 transition-shadow duration-500">
              <Image
                src="/hero-mockup.png"
                alt="Wardroby app dashboard mockup"
                fill
                className="object-cover object-top hover:scale-105 transition-transform duration-700 ease-out"
                priority
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
