import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
// FIX: Reverting to MessageCircle to resolve the 'No matching export for Whatsapp' error
import { Instagram, Twitter, Facebook, Youtube, MessageCircle, ArrowUpRight } from 'lucide-react';

// --- CONFIGURATION ---
const GOLD_COLOR = '#EAD199'; // Dark gold
const LIGHT_GOLD_COLOR = '#FFF8E1'; // Very light gold/off-white for headline
const DARK_BLACK_BG = '#0A0A0A'; // Matte black

// --- UTILITY HOOKS & COMPONENTS ---

/**
 * Custom hook to detect if the user prefers reduced motion for accessibility.
 */
const useReducedMotion = () => {
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            setReducedMotion(mediaQuery.matches);

            const listener = (event) => setReducedMotion(event.matches);
            mediaQuery.addListener(listener);
            return () => mediaQuery.removeListener(listener);
        }
    }, []);
    return reducedMotion;
};

/**
 * Hook to apply a scroll-triggered, high-level 3D reveal animation to sections.
 * Implements fade in, vertical move, and rotation (3D flip effect).
 */
const useScrollAnimation = (rootMargin = '-100px') => {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        if (reducedMotion) {
            setInView(true); // Always visible if reduced motion is preferred
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    observer.unobserve(entry.target); 
                }
            },
            {
                rootMargin,
                threshold: 0.1,
            }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => {
            if (observer && ref.current) observer.unobserve(ref.current);
        };
    }, [rootMargin, reducedMotion]);

    // Enhanced 3D animation classes (fade, rotation, and translation)
    const animationClass = inView
        ? 'opacity-100 transform translate-y-0 rotate-x-0 rotate-y-0 scale-100' // Final state
        : 'opacity-0 transform translate-y-[100px] rotate-x-[-15deg] rotate-y-[-10deg] scale-95'; // Initial 3D hidden state

    return [ref, animationClass, inView];
};

/**
 * Background Network Node component with animation
 */
const NetworkNode = ({ size, top, left, delay, reducedMotion }) => {
    const baseStyle = {
        width: `${size}px`,
        height: `${size}px`,
        top: top,
        left: left,
        animationDelay: `${delay}s`,
        boxShadow: `0 0 ${size / 2}px ${LIGHT_GOLD_COLOR}`,
    };

    const animationClasses = reducedMotion
        ? 'opacity-70'
        : 'animate-node-pulse animate-node-float';

    return (
        <div
            className={`absolute rounded-full bg-white opacity-90 transition-opacity duration-1000 ${animationClasses}`}
            style={baseStyle}
            aria-hidden="true"
        />
    );
};

/**
 * Shared Background for Network Motifs (Hero and About)
 */
const SubtleNetworkBackground = ({ reducedMotion, opacity = 0.2 }) => {
    const nodeConfig = useMemo(() => [
        { size: 8, top: '10%', left: '70%', delay: 0 },
        { size: 12, top: '45%', left: '85%', delay: 1.5 },
        { size: 6, top: '80%', left: '60%', delay: 3 },
        { size: 10, top: '25%', left: '50%', delay: 2.2 },
        { size: 14, top: '70%', left: '30%', delay: 0.8 },
    ], []);

    return (
        <div className="absolute inset-0 pointer-events-none" style={{ opacity: opacity }}>
            {/* Simulated connection lines (SVG) */}
            <svg className="absolute w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                    <filter id="goldGlow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur in="SourceAlpha" stdDeviation="0.5" result="blur" />
                        <feOffset in="blur" dx="0" dy="0" result="offsetBlur" />
                        <feMerge>
                            <feMergeNode in="offsetBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                <g stroke={GOLD_COLOR} strokeWidth="0.1" fill="none" style={{ filter: 'url(#goldGlow)' }}>
                    <path d="M 10 10 L 40 40 L 60 40 L 90 10" className="animate-[network-line-draw_5s_infinite_ease-in-out]" />
                    <path d="M 20 80 C 40 70, 70 90, 80 50" className="animate-[network-line-draw_6s_infinite_ease-in-out_1s]" />
                    <path d="M 50 50 L 30 20" className="animate-[network-line-draw_4s_infinite_ease-in-out_2s]" />
                </g>
            </svg>

            {/* Network Nodes */}
            {nodeConfig.map((node, index) => (
                <NetworkNode key={index} {...node} reducedMotion={reducedMotion} />
            ))}
        </div>
    );
};


/**
 * Placeholder for the company PNG Logo (Used in About Section)
 */
const PngLogoPlaceholder = ({ isVisible, delay = 0 }) => {
    const reducedMotion = useReducedMotion();
    
    // Define explicit transition properties 
    const transitionDefaults = {
        transitionProperty: 'opacity, transform',
        transitionDuration: '0.7s',
        transitionTimingFunction: 'ease-out',
        transitionDelay: `${delay}ms`,
    };

    const style = { ...transitionDefaults };
    
    if (reducedMotion || isVisible) {
        style.opacity = 1;
        style.transform = 'translateY(0)';
        style.transitionDelay = '0ms';
    } else {
        style.opacity = 0;
        style.transform = 'translateY(20px)';
    }

    return (
        <div 
            className="relative w-32 h-32 flex items-center justify-center rounded-full bg-white/5 p-2 shadow-inner border border-gold/50"
            style={style}
        >
            <img
                src="about.png"
                alt="CreaGen Solutions Network Logo"
                className="w-full h-full object-contain rounded-full"
                onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/128x128/0A0A0A/EAD199?text=CG+Logo" }}
            />
            <div className="text-xs text-gold mt-1 absolute bottom-[-1.5rem]">
                Your Logo Here
            </div>
        </div>
    );
};

/**
 * Glassmorphism Rotating Loader (Lottie Replacement using advanced CSS/SVG)
 */
const GlassmorphismLoader = ({ reducedMotion }) => {
    // Basic glassmorphism style
    const style = {
        backdropFilter: 'blur(10px)',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        boxShadow: '0 0 30px rgba(234, 209, 153, 0.2)',
        transformStyle: 'preserve-3d',
    };

    return (
        <div 
            className={`w-40 h-40 rounded-full border border-gold/50 flex items-center justify-center transition-opacity duration-500 z-20 ${
                !reducedMotion ? 'animate-spin-slow' : ''
            }`}
            style={style}
            aria-hidden="true"
        >
            {/* Inner rotating element (for complex movement simulation) */}
            <div className={`absolute inset-4 ${!reducedMotion ? 'animate-inner-spin' : ''}`}>
                 <svg className="w-full h-full" viewBox="0 0 100 100">
                    <path 
                        d="M 10 50 C 30 20, 70 20, 90 50 S 70 80, 50 80 S 30 80, 10 50" // Complex, curvy path
                        stroke={LIGHT_GOLD_COLOR} 
                        strokeWidth="1" 
                        fill="none" 
                        className="animate-loader-path-flow opacity-70"
                        style={{ filter: 'drop-shadow(0 0 1px #EAD199)' }}
                    />
                    <circle cx="50" cy="50" r="3" fill={GOLD_COLOR} className="animate-pulse" />
                </svg>
            </div>

            <div className="text-gold text-sm font-light tracking-widest z-10" style={{ transform: 'translateZ(10px)' }}>
                LOADING
            </div>
        </div>
    );
};


/**
 * Individual Social Icon Link
 */
const SocialIcon = ({ Icon, name, reducedMotion, link }) => {
    // FIX: Using MessageCircle, as Whatsapp export failed.
    const FinalIcon = Icon; 
    
    const iconClass = reducedMotion
        ? 'hover:scale-105'
        : 'transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-yellow-600/50 hover:bg-white/10';

    return (
        <a
            href={link}
            target="_blank" // Open external links in a new tab
            rel="noopener noreferrer" // Security best practice for target="_blank"
            aria-label={`Link to CreaGen ${name} profile`}
            className={`w-10 h-10 flex items-center justify-center rounded-full border border-gold text-white ${iconClass}`}
            style={{
                borderColor: GOLD_COLOR,
            }}
        >
            <FinalIcon size={20} />
        </a>
    );
};


// --- SECTIONS ---

// Helper function updated to use explicit transition properties
const createContentRevealStyle = (shouldBeVisible, reducedMotion, delay) => {
    if (reducedMotion) return {};
    
    const transitionDuration = '0.8s';
    const transitionTimingFunction = 'ease-out';

    return {
        opacity: shouldBeVisible ? 1 : 0,
        transform: shouldBeVisible ? 'translateY(0)' : 'translateY(30px)',
        
        transitionProperty: 'opacity, transform',
        transitionDuration: transitionDuration,
        transitionTimingFunction: transitionTimingFunction,
        
        // Add 500ms section landing delay + staggered content delay
        transitionDelay: `${shouldBeVisible ? delay + 500 : 0}ms`,
    };
};


const HeroSection = ({ reducedMotion, nodeConfig }) => {
    const [sectionRef, revealClass, inView] = useScrollAnimation('0px');
    const headline = "CREAGEN SOLUTIONS NETWORK";
    const words = useMemo(() => headline.split(' '), []);
    const [animatedWords, setAnimatedWords] = useState([]);

    // Staggered Headline Animation (triggered by inView)
    useEffect(() => {
        if (!inView || reducedMotion) {
            setAnimatedWords(reducedMotion ? words : []);
            return;
        }

        // Start the animation immediately upon entering view
        words.forEach((word, index) => {
            setTimeout(() => {
                setAnimatedWords(prev => [...prev, word]);
            }, 150 * index); // Stagger delay
        });
    }, [words, reducedMotion, inView]);

    const headlineStyle = {
        color: LIGHT_GOLD_COLOR,
        textShadow: `0 0 5px ${GOLD_COLOR}, 0 0 10px ${DARK_BLACK_BG}`,
    };

    const taglineStyle = {
        color: '#E0E0E0',
    };

    // Apply resolved styles after inView is true (only controls tagline/socials)
    const resolvedTaglineStyle = animatedWords.length > 0 || reducedMotion ? taglineStyle : createContentRevealStyle(inView, reducedMotion, 400);
    const resolvedSocialStyle = animatedWords.length > 0 || reducedMotion ? {} : createContentRevealStyle(inView, reducedMotion, 600);


    return (
        // Hero Section Container with 3D Reveal
        <div
            ref={sectionRef}
            className={`relative w-full h-screen overflow-hidden flex items-center justify-center p-4 sm:p-8 ${revealClass}`}
            style={{
                backgroundColor: DARK_BLACK_BG,
                backgroundImage: `radial-gradient(circle at center, ${DARK_BLACK_BG} 50%, #000000 100%)`,
                transformStyle: 'preserve-3d', // Enable 3D transitions
            }}
        >
            {/* --- Background Network Motif (Lines and Nodes) --- */}
            <SubtleNetworkBackground reducedMotion={reducedMotion} opacity={0.2} />

            {/* --- Content Grid Layout (Centered) --- */}
            <div className="relative z-10 w-full max-w-7xl h-full flex flex-col items-center justify-center">
                
                {/* Top-Right: JOIN NOW Button (MAILTO link added) */}
                <div className="absolute top-4 right-4 sm:top-8 sm:right-8">
                    <a
                        href="mailto:creagen.solutions@gmail.com"
                        className={`flex items-center space-x-1 px-4 py-2 text-sm sm:text-base font-semibold rounded-full border-2 text-white bg-transparent transition-all duration-300 ease-out ${!reducedMotion ? 'join-button-glow' : ''}`}
                        style={{
                            borderColor: GOLD_COLOR,
                            boxShadow: '0 0 5px rgba(234, 209, 153, 0.5)',
                        }}
                    >
                        <span>JOIN NOW</span>
                        <ArrowUpRight size={18} />
                    </a>
                </div>

                {/* Center Section: Headline and Tagline (Now the main focus) */}
                <div className="flex flex-col items-center text-center w-full max-w-xl px-4">
                    <div className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase overflow-hidden mb-4">
                        {words.map((word, index) => (
                            <span
                                key={index}
                                className={`inline-block mx-1 transform transition-transform duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                                    animatedWords.includes(word) || reducedMotion
                                        ? 'translate-y-0 opacity-100'
                                        : 'translate-y-full opacity-0'
                                }`}
                                style={headlineStyle}
                            >
                                {word}
                            </span>
                        ))}
                    </div>

                    <p className="text-sm sm:text-lg mt-4 max-w-md font-light tracking-wide" style={resolvedTaglineStyle}>
                        We build the future by connecting visionaries and resources across digital and physical domains, powering the next generation of global impact.
                    </p>
                </div>
            </div>

            {/* Vertical Right/Bottom-Right: Social Icons (LINKS ADDED) */}
            <div className="absolute bottom-4 right-4 sm:bottom-8 sm:right-8 flex flex-row sm:flex-col space-x-4 sm:space-x-0 sm:space-y-4 z-20" style={resolvedSocialStyle}>
                <SocialIcon Icon={Instagram} name="Instagram" reducedMotion={reducedMotion} link="https://www.instagram.com/creagen_solutions?igsh=NGIybXpyeTZucDNq" />
                <SocialIcon Icon={Twitter} name="Twitter" reducedMotion={reducedMotion} link="https://x.com/Sivaji745443" />
                <SocialIcon Icon={Facebook} name="Facebook" reducedMotion={reducedMotion} link="https://www.facebook.com/share/179naHmJcZ/" />
                <SocialIcon Icon={Youtube} name="Youtube" reducedMotion={reducedMotion} link="https://youtube.com/@creagensolutions?si=y314tkSozxO7nkKc" />
                {/* FIX: Using MessageCircle for the WhatsApp link */}
                <SocialIcon Icon={MessageCircle} name="WhatsApp" reducedMotion={reducedMotion} link="https://chat.whatsapp.com/DwRxNC8HWqz8aqcl2XE4Fw" />
            </div>
        </div>
    );
};

const AboutSection = () => {
    const [sectionRef, revealClass, inView] = useScrollAnimation();
    const reducedMotion = useReducedMotion();
    const [showLoader, setShowLoader] = useState(true);
    
    // Control the visibility state of the loader
    useEffect(() => {
        if (inView && !reducedMotion) {
            // Loader hides 1000ms after section is in view, starting content reveal
            const loaderTimer = setTimeout(() => {
                setShowLoader(false); 
            }, 1000); 
            return () => clearTimeout(loaderTimer);
        } else if (reducedMotion) {
             // Skip loader if reduced motion is on
             setShowLoader(false);
        }
    }, [inView, reducedMotion]);

    // Content should only be visible AND animated if the loader is gone
    const shouldAnimateContent = inView && !showLoader;
    const contentRevealStyle = (delay) => createContentRevealStyle(shouldAnimateContent, reducedMotion, delay);

    return (
        <section 
            ref={sectionRef} 
            className={`relative py-20 bg-black text-white px-4 sm:px-8 border-t border-gold/10 overflow-hidden ${revealClass}`}
            style={{ transformStyle: 'preserve-3d' }}
        >
            {/* Added subtle background animation (opacity 0.1 for professional feel) */}
            <SubtleNetworkBackground reducedMotion={reducedMotion} opacity={0.1} />

            <div className="relative min-h-[400px]"> {/* Keep relative/min-h for loader positioning */}
                
                {/* Loader Overlay (Always centered in the section container) */}
                {inView && (showLoader || reducedMotion) && (
                    <div 
                        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 z-30 ${showLoader ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                    >
                        {/* Custom high-quality CSS/SVG loader */}
                        <GlassmorphismLoader reducedMotion={reducedMotion} />
                    </div>
                )}
                
                {/* Content Grid (max-w-7xl mx-auto applied here, fades in when loader is gone) */}
                <div 
                    // Keeping max-w-7xl and mx-auto inside the content div to ensure readability and center alignment
                    className={`mx-auto flex flex-col md:flex-row items-center space-y-10 md:space-y-0 md:space-x-12 transition-opacity duration-500 max-w-7xl ${showLoader ? 'opacity-0' : 'opacity-100'}`}
                >
                    
                    {/* Left: Logo (Content Stagger 1) */}
                    <div className="md:w-1/3 flex justify-center" style={contentRevealStyle(0)}>
                        <PngLogoPlaceholder isVisible={shouldAnimateContent} delay={500} /> 
                    </div>

                    {/* Right: Text */}
                    <div className="md:w-2/3 space-y-6">
                        {/* Header (Content Stagger 2) */}
                        <h2 
                            className="text-3xl font-bold uppercase" 
                            style={{ ...contentRevealStyle(200), color: LIGHT_GOLD_COLOR, textShadow: `0 0 5px ${GOLD_COLOR}22` }}
                        >
                            Empowering Global Innovation
                        </h2>
                        {/* Paragraph 1 (Content Stagger 3) */}
                        <p 
                            className="text-lg font-light" 
                            style={{ ...contentRevealStyle(400), color: '#E0E0E0' }}
                        >
                            CreaGen Solutions Network is the foundational layer for future innovation, dedicated to fostering global connections and translating visionary ideas into tangible realities. We are a decentralized collective of experts, technologists, and leaders committed to solving complex challenges through collaborative intelligence and cutting-edge technology.
                        </p>
                        {/* Paragraph 2 (Content Stagger 4) */}
                        <p 
                            className="text-lg font-light" 
                            style={{ ...contentRevealStyle(600), color: '#E0E0E0' }}
                        >
                            Our core mission is to bridge the gap between abstract potential and impactful execution. We provide the robust infrastructure—digital and human—necessary for rapid prototyping, strategic resource allocation, and sustained growth across diverse international markets. Join us to be part of a network that doesn't just predict the future, but actively builds it.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};


const NetworkSection = () => {
    const [sectionRef, revealClass, inView] = useScrollAnimation();
    const reducedMotion = useReducedMotion();

    // Staggered reveal for internal content
    const contentRevealStyle = (delay) => createContentRevealStyle(inView, reducedMotion, delay);

    return (
        <section 
            ref={sectionRef} 
            // Removed border-t to avoid double border after About Section
            className={`py-20 bg-black text-white px-4 sm:px-8 ${revealClass}`} 
            style={{ transformStyle: 'preserve-3d' }}
        >
            {/* Header (Content Stagger 1) */}
            <h2 
                className="text-4xl font-bold text-center mb-12 uppercase" 
                style={{ ...contentRevealStyle(0), color: LIGHT_GOLD_COLOR, textShadow: `0 0 5px ${GOLD_COLOR}22` }}
            >
                The CreaGen Solutions Network
            </h2>
            
            {/* Network Video container (full width, no max-width wrapper) */}
            <div 
                className="relative w-full h-[800px] shadow-2xl shadow-yellow-900/50 bg-[#000000] overflow-hidden"
                style={contentRevealStyle(200)} // Content Stagger 2
            >
                
                {/* Video Placeholder for Network Background UX */}
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover opacity-30"
                    src="network.mp4" 
                    poster="https://placehold.co/1920x1080/0A0A0A/EAD199?text=Network+Video+Placeholder"
                >
                    <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
                
                {/* Overlay Content (This div remains as a semi-transparent filter over the video) */}
                <div className="relative z-10 w-full h-full flex items-center justify-center backdrop-blur-sm bg-black/50">
                    {/* The content was here, now it's gone. */}
                </div>

            </div>
            {/* Footer Text (Content Stagger 5) */}
            <p 
                className="text-center mt-8 text-sm text-gray-400"
                style={contentRevealStyle(800)}
            >
                Real-time collaboration across our key global nodes: US, Germany, India, and Australia.
            </p>
        </section>
    );
};


// --- MAIN APP COMPONENT ---

const App = () => {
    const reducedMotion = useReducedMotion();

    // Define the hero background network nodes positions
    const heroNodeConfig = useMemo(() => [
        { size: 8, top: '10%', left: '70%', delay: 0 },
        { size: 12, top: '45%', left: '85%', delay: 1.5 },
        { size: 6, top: '80%', left: '60%', delay: 3 },
        { size: 10, top: '25%', left: '50%', delay: 2.2 },
        { size: 14, top: '70%', left: '30%', delay: 0.8 },
    ], []);

    return (
        <div className="w-full min-h-screen bg-black font-sans">
            <HeroSection reducedMotion={reducedMotion} nodeConfig={heroNodeConfig} />
            <AboutSection />
            <NetworkSection />

            {/* --- Global CSS Styles for Animations (Embedded) --- */}
            <style jsx="true">
                {`
                    /* Note: Perspective is set on the <body> tag in index.html */
                    
                    @keyframes logo-pulse {
                        0%, 100% { transform: scale(1); opacity: 1; }
                        50% { transform: scale(1.03); opacity: 0.95; }
                    }

                    @keyframes node-pulse {
                        0%, 100% { transform: scale(1); opacity: 0.9; }
                        50% { transform: scale(1.2); opacity: 0.7; }
                    }

                    @keyframes node-float {
                        0% { transform: translate(0, 0); }
                        25% { transform: translate(5px, 10px); }
                        50% { transform: translate(-5px, -5px); }
                        75% { transform: translate(10px, 0); }
                        100% { transform: translate(0, 0); }
                    }

                    @keyframes network-line-draw {
                        0% { stroke-dasharray: 0 1000; }
                        50% { stroke-dasharray: 1000 0; }
                        100% { stroke-dasharray: 0 1000; }
                    }
                    
                    /* 3D CG Text Rotation */
                    @keyframes cg-rotate {
                        0%, 100% { transform: translateZ(10px) rotateY(0deg) scale(1); }
                        50% { transform: translateZ(15px) rotateY(5deg) scale(1.05); }
                    }
                    
                    /* Slow spin for Glassmorphism Loader Container */
                    @keyframes spin-slow {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                    
                    /* Inner SVG element rotation (opposite direction for complexity) */
                    @keyframes inner-spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(-360deg); }
                    }

                    /* Flowing path animation inside the loader */
                    @keyframes loader-path-flow {
                        0% { stroke-dasharray: 50 20; stroke-dashoffset: 0; }
                        50% { stroke-dashoffset: 70; }
                        100% { stroke-dashoffset: 0; }
                    }

                    .animate-spin-slow {
                        animation: spin-slow 10s linear infinite;
                    }

                    .animate-inner-spin {
                        animation: inner-spin 5s linear infinite;
                    }

                    .animate-loader-path-flow {
                        animation: loader-path-flow 3s linear infinite;
                    }
                    
                    .animate-cg-rotate {
                        animation: cg-rotate 5s infinite alternate ease-in-out;
                    }

                    .animate-node-pulse {
                        animation: node-pulse 3s infinite ease-in-out;
                    }
                    .animate-node-float {
                        animation: node-float 10s infinite alternate ease-in-out;
                    }

                    /* Define gold color utility */
                    .border-gold {
                        border-color: ${GOLD_COLOR} !important;
                    }
                    
                    /* CSS for the JOIN NOW button hover glow */
                    .join-button-glow:hover {
                        background-color: rgba(234, 209, 153, 0.1);
                        box-shadow: 0 0 15px rgba(234, 209, 153, 0.8) !important;
                    }
                `}
            </style>
        </div>
    );
};

export default App;