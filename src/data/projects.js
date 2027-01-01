// Optional story fields shown in the side panel: problem, idea, plan, built, result.
// The order matches the models in the 3D Project Lab (`models` in office/path.js), so add new projects at the end.
export const categories = ['AI', 'Shopify', 'WordPress', 'Node.js', 'PHP'];
export const projects = [
    {
      title: "3D AI Office (this site)",
      category: "AI",
      tech: ["React", "Three.js", "Blender", "Claude Code"],
      description: "A portfolio you walk through, with a desk for each AI agent",
      idea: "Show how I work with AI agents as a software company a visitor can walk through.",
      plan: "Design first, then rooms and content, project stories, 3D cabins and click to walk.",
      built: "One scrolling React page over a Blender office rendered with Three.js, with light and dark themes.",
      color: '#4285F4'
    },
    {
      title: "AI Content Generator",
      category: "AI",
      tech: ["Python", "TensorFlow", "Django", "React"],
      description: "Content generation platform using advanced AI",
      link: "https://vosyn.ai/",
      color: '#FBBC04'
    },
    {
      title: "E-commerce Platform",
      category: "PHP",
      tech: ["PHP", "React", "My Sql", "Stripe"],
      description: "Modern e-commerce solution with AI recommendations",
      link: "https://www.auroramarine.ca",
      color: '#4285F4'
    },
    {
      title: "Developer Social Media Toolkit",
      category: "AI",
      tech: ["Claude Code", "GitHub Copilot", "Node.js", "Three.js", "FFmpeg"],
      description: "Claude Code and GitHub Copilot toolkit that turns a topic into posts, blogs, images and videos",
      problem: "One topic needs different words, sizes and files for every platform.",
      idea: "Name a topic and a platform, approve the plan and words, and get a folder of files ready to post.",
      plan: "Save the brand once, find trends, write the script, then build the files and check them against each platform's limits.",
      built: "Ten skills for brand, trends, writing, images, video, 3D and voice, with limits and sizes for 15 platforms. You post the files yourself.",
      link: "https://github.com/vcodementor/developer-social-media-toolkit",
      color: '#EA4335'
    },
    {
      title: "Real Estate Platform",
      category: "Node.js",
      tech: ["React", "Nodejs", "MySQL", "Google Maps"],
      description: "Property listing platform with virtual tours",
      link: "https://www.charthome.ca/",
      color: '#EA4335'
    },
    {
      title: "Tour guide",
      category: "PHP",
      tech: ["Angular", "PHP", "Redis", "Aws"],
      description: "Complete travel booking solution with AI itinerary",
      link: "https://www.shakaguide.com/",
      color: '#4285F4'
    },
    {
      title: "tour Book",
      category: "PHP",
      tech: ["Vue.js", "PHP", "Docker", "Azure"],
      description: "Multi-platform tour booking management tool",
      link: "https://citysightseeingtoronto.com/",
      color: '#34A853'
    },
    {
      title: "Education and LMS platform",
      category: "WordPress",
      tech: ["WordPress", "LearnDash"],
      description: "Online learning management system with custom integrations",
      link: "https://www.embark.ca/",
      color: '#EA4335'
    },
    {
      title: "Beauty and cosmetics store",
      category: "Shopify",
      tech: ["Shopify", "Liquid"],
      description: "Online store with a custom theme and apps",
      link: "https://www.momilash.com/",
      color: '#FBBC04'
    },
];
