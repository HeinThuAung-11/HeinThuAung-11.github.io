import { Stage } from "@/components/three/Stage";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Expertise } from "@/components/sections/Expertise";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { SmoothScroll } from "@/components/ui/SmoothScroll";

export default function Page() {
  return (
    <>
      <a href="#content" className="fixed left-gutter top-4 z-50 -translate-y-20 rounded-full bg-white px-5 py-2 text-label text-void focus:translate-y-0">
        Skip to content
      </a>
      <SmoothScroll />
      <SiteHeader />
      <main id="content">
        <Stage />
        <Hero />
        <About />
        <Projects />
        <Expertise />
        <Experience />
        <Contact />
      </main>
    </>
  );
}
