import { PublicNavbar } from "@/components/public-navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import {
  ClipboardCheck,
  Users,
  Award,
  Rocket,
  CheckCircle,
  Code,
  MessageSquare,
  TrendingUp,
  Star,
} from "lucide-react";

const steps = [
  {
    icon: ClipboardCheck,
    title: "Apply & Get Accepted",
    description: "Submit your application with your skills and interests. Get matched to the right internship track.",
  },
  {
    icon: Code,
    title: "Complete Weekly Tasks",
    description: "Work on real-world projects with clear requirements, resources, and rubrics to guide you.",
  },
  {
    icon: Users,
    title: "Peer Review System",
    description: "Review 2 submissions from peers to unlock your next task. Learn from others while teaching.",
  },
  {
    icon: Award,
    title: "Earn Your Certificate",
    description: "Complete all tasks and reviews to receive a verified certificate with your final score.",
  },
];

const features = [
  {
    icon: Rocket,
    title: "Project-Based Learning",
    description: "Build real applications that you can add to your portfolio. No theoretical fluff.",
  },
  {
    icon: MessageSquare,
    title: "Structured Feedback",
    description: "Get detailed feedback from peers using standardized rubrics. Improve with every task.",
  },
  {
    icon: TrendingUp,
    title: "Track Your Progress",
    description: "Visual dashboard showing your journey from week 1 to completion with clear milestones.",
  },
  {
    icon: CheckCircle,
    title: "Self-Paced Learning",
    description: "Work at your own pace within weekly deadlines. No live sessions required.",
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Frontend Developer at TechCorp",
    content:
      "InternTrack helped me build real projects that impressed my interviewers. The peer review system taught me how to give and receive constructive feedback.",
    rating: 5,
  },
  {
    name: "James Wilson",
    role: "Junior Developer at StartupXYZ",
    content:
      "As someone without connections in tech, this platform gave me the practical experience I needed. My certificate helped me land my first job.",
    rating: 5,
  },
  {
    name: "Aisha Patel",
    role: "CS Student at State University",
    content:
      "The structured tasks and clear rubrics made learning so much easier. I finally understood what professional code looks like.",
    rating: 5,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
            No mentors needed. Learn by doing.
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance">
            Real Virtual Internships with
            <span className="text-primary"> Projects + Peer Review</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-8 text-pretty">
            Gain practical experience through structured projects, get feedback from peers, and earn a certificate that
            proves your skills. All without needing a mentor or connections.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" asChild className="text-base px-8">
              <Link href="/apply">Apply Now</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-base px-8 bg-transparent">
              <Link href="/login">Login</Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
            {[
              { value: "500+", label: "Students Trained" },
              { value: "8", label: "Week Programs" },
              { value: "95%", label: "Completion Rate" },
              { value: "4.8", label: "Average Rating" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-4 bg-card">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our structured approach ensures you learn practical skills while building real projects.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <Card key={step.title} className="bg-secondary border-border relative overflow-hidden">
                <CardContent className="p-6">
                  <div className="absolute top-4 right-4 text-6xl font-bold text-muted/30">{index + 1}</div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <step.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{step.title}</h3>
                  <p className="text-muted-foreground text-sm">{step.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Why InternTrack?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to gain real-world experience and stand out to employers.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="bg-card border-border hover:border-primary/50 transition-colors">
                <CardContent className="p-6 flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-4 bg-card">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">What Our Students Say</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Hear from students who completed our internship programs.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="bg-secondary border-border">
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="text-foreground mb-4">{'"'}{testimonial.content}{'"'}</p>
                  <div>
                    <div className="font-semibold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Ready to Start Your Journey?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join hundreds of students who have gained practical experience and advanced their careers through our
            internship programs.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" asChild className="text-base px-8">
              <Link href="/apply">Apply Now - It{"'"}s Free</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-base px-8 bg-transparent">
              <Link href="/login">Already Applied? Login</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">IT</span>
            </div>
            <span className="text-sm text-muted-foreground">InternTrack 2026. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Terms of Service
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
