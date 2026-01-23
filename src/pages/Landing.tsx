import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Hand, Zap, Target, Monitor, Heart, Camera, Type, ArrowRight, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import heroGirlSigning from '@/assets/hero-girl-signing.jpg';
const Landing = () => {
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const features = [
    {
      icon: Zap,
      title: 'Real-time Recognition',
      description: 'Instant gesture detection with minimal latency for seamless communication.',
    },
    {
      icon: Target,
      title: 'High Accuracy',
      description: 'AI-powered predictions trained on thousands of sign language samples.',
    },
    {
      icon: Monitor,
      title: 'Easy to Use',
      description: 'Simple webcam setup — no special hardware or complex configuration needed.',
    },
    {
      icon: Heart,
      title: 'Accessibility First',
      description: 'Breaking communication barriers and making technology inclusive for everyone.',
    },
  ];

  const steps = [
    {
      icon: Camera,
      title: 'Enable Camera',
      description: 'Grant webcam access to start capturing your hand gestures.',
    },
    {
      icon: Hand,
      title: 'Show Sign Language',
      description: 'Make hand gestures in front of the camera for the AI to analyze.',
    },
    {
      icon: Type,
      title: 'See Translation',
      description: 'Watch as your gestures are instantly translated into text.',
    },
  ];

  return (
    <div className="min-h-screen bg-transparent overflow-x-hidden">
      {/* Navigation */}
      <nav className="glass-nav fixed top-0 left-0 right-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 backdrop-blur flex items-center justify-center shadow-[var(--shadow-neon)]">
                <Hand className="w-6 h-6 text-primary" />
              </div>
              <span className="text-xl font-bold">SignLang AI</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="hidden md:flex items-center gap-8"
            >
              <button
                onClick={() => scrollToSection('features')}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Features
              </button>
              <button
                onClick={() => scrollToSection('how-it-works')}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                How It Works
              </button>
              <button
                onClick={() => scrollToSection('cta')}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                About
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Button asChild className="bg-primary/90 hover:bg-primary text-primary-foreground shadow-[var(--shadow-neon)]">
                <Link to="/app">Get Started</Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        {/* Animated Orbs */}
        <div className="hero-orb w-[500px] h-[500px] bg-primary/20 top-20 -left-40" />
        <div className="hero-orb w-[400px] h-[400px] bg-accent/20 top-40 right-0" style={{ animationDelay: '-2s' }} />
        <div className="hero-orb w-[300px] h-[300px] bg-primary/15 bottom-20 left-1/3" style={{ animationDelay: '-4s' }} />

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-block mb-6"
              >
                <span className="px-4 py-2 rounded-full text-sm font-medium bg-primary/10 border border-primary/20 text-primary">
                  AI-Powered Sign Language Recognition
                </span>
              </motion.div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Break Language{' '}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Barriers
                </span>{' '}
                with AI
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
                Real-time sign language recognition powered by advanced AI. Transform hand gestures into text instantly.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button
                  asChild
                  size="lg"
                  className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground shadow-[var(--shadow-neon)] text-lg px-8"
                >
                  <Link to="/app">
                    Get Started
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => scrollToSection('features')}
                  className="border-primary/30 hover:bg-primary/10 text-lg px-8"
                >
                  Learn More
                </Button>
              </div>
            </motion.div>

            {/* Right Content - Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="relative"
            >
              <div className="glass-card p-6 relative">
                <div className="absolute -top-3 -right-3 w-24 h-24 bg-primary/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-3 -left-3 w-32 h-32 bg-accent/20 rounded-full blur-3xl" />
                
                {/* Mock Dashboard */}
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-3 h-3 rounded-full bg-destructive" />
                    <div className="w-3 h-3 rounded-full bg-warning" />
                    <div className="w-3 h-3 rounded-full bg-success" />
                  </div>
                  
                  <div className="aspect-video bg-secondary/50 rounded-xl border border-primary/20 overflow-hidden">
                    <img 
                      src={heroGirlSigning} 
                      alt="Girl using sign language with AI recognition" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="glass-card p-4">
                      <div className="text-4xl font-bold text-primary mb-1">A</div>
                      <div className="text-sm text-muted-foreground">Detected</div>
                    </div>
                    <div className="glass-card p-4">
                      <div className="text-2xl font-bold text-accent mb-1">98%</div>
                      <div className="text-sm text-muted-foreground">Confidence</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose{' '}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                SignLang AI
              </span>
              ?
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Cutting-edge technology meets accessibility in our sign language recognition platform.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card group cursor-default"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center mb-4 group-hover:shadow-[var(--shadow-neon)] transition-shadow">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 relative">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How It{' '}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Works
              </span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Get started in three simple steps.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting Lines */}
            <div className="hidden md:block absolute top-1/2 left-1/4 right-1/4 h-0.5 step-connector -translate-y-1/2" />

            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="glass-card text-center relative"
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center text-primary-foreground font-bold text-sm shadow-[var(--shadow-neon)]">
                  {index + 1}
                </div>
                <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/25 flex items-center justify-center mx-auto mb-4 mt-4">
                  <step.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="cta" className="py-24 relative">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card text-center max-w-3xl mx-auto relative overflow-hidden"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-accent/20 rounded-full blur-3xl" />
            
            <div className="relative z-10 py-8">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to Start{' '}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Recognizing
                </span>
                ?
              </h2>
              <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
                Experience the power of AI-driven sign language recognition. No signup required.
              </p>
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground shadow-[var(--shadow-neon)] text-lg px-10"
              >
                <Link to="/app">
                  Launch App
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-background/15 backdrop-blur-xl py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center">
                <Hand className="w-4 h-4 text-primary" />
              </div>
              <span className="font-semibold">SignLang AI</span>
            </div>
            
            <p className="text-sm text-muted-foreground">
              Built with MediaPipe + RandomForest • 5 Classes (A-E) • 35 Features
            </p>
            
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg hover:bg-secondary/60 transition-colors"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
