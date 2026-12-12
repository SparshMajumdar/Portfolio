export interface ChapterConfig {
  id: string;
  chapterNumber: string;
  title: string;
  subtitle: string;
  spreadIndex: number;
  pageNumberLeft: number;
  pageNumberRight: number;
}

export interface ProjectEntry {
  title: string;
  subtitle: string;
  year: string;
  stackSummary: string;
  technologies: string[];
  highlights: string[];
  stackNote?: string;
  githubUrl?: string;
}

export interface SkillGroup {
  groupName: string;
  skills: string[];
}

export interface SchoolEntry {
  institution: string;
  credential: string;
  period: string;
}

export interface ResumeData {
  author: {
    label: string;
    name: string;
    tagline: string;
    quote: string;
    pageNumber: number;
  };
  tableOfContents: {
    title: string;
    subtitle: string;
    description: string;
    entries: {
      chapterNum: string;
      title: string;
      pageNumber: number;
      spreadIndex: number;
    }[];
  };
  chapters: {
    introduction: {
      left: {
        number: string;
        title: string;
        subtitle: string;
        pageNumber: number;
      };
      right: {
        pageNumber: number;
        professionalSummary: string;
        coreFocus: string[];
        engineeringFoundation: string[];
      };
    };
    education: {
      left: {
        number: string;
        title: string;
        subtitle: string;
        pageNumber: number;
      };
      right: {
        pageNumber: number;
        degree: string;
        institution: string;
        period: string;
        location: string;
        schooling: SchoolEntry[];
        certifications: string[];
      };
    };
    projects: {
      left: {
        number: string;
        title: string;
        subtitle: string;
        pageNumber: number;
      };
      pageNumbers: {
        first: number;
        second: number;
        third: number;
      };
      items: ProjectEntry[];
    };
    skills: {
      left: {
        number: string;
        title: string;
        subtitle: string;
        pageNumber: number;
      };
      right: {
        pageNumber: number;
        groups: SkillGroup[];
      };
    };
    contact: {
      left: {
        number: string;
        title: string;
        subtitle: string;
        pageNumber: number;
      };
      right: {
        pageNumber: number;
        phone: string;
        email: string;
        linkedin: string;
        linkedinUrl: string;
        github: string;
        githubUrl: string;
        location: string;
        invitation: string;
      };
    };
    coAuthor: {
      left: {
        number: string;
        title: string;
        subtitle: string;
        pageNumber: number;
      };
      right: {
        pageNumber: number;
        heading: string;
        invitation: string;
        opportunities: {
          title: string;
          description: string;
        }[];
        linkedinUrl: string;
        emailUrl: string;
      };
    };
  };
}

export const resumeData: ResumeData = {
  author: {
    label: "AUTHOR",
    name: "SPARSH MAJUMDAR",
    tagline: "Cloud, DevOps & Agentic AI Engineer",
    quote: "“Every experience tells a story. This is mine.”",
    pageNumber: 1,
  },
  tableOfContents: {
    title: "CONTENTS",
    subtitle: "A GUIDE TO MY STORY",
    description:
      "A collection of my education, technical skills, cloud & DevOps projects, and engineering journey.",
    entries: [
      { chapterNum: "01", title: "Introduction", pageNumber: 4, spreadIndex: 2 },
      { chapterNum: "02", title: "Education", pageNumber: 6, spreadIndex: 3 },
      { chapterNum: "03", title: "Projects", pageNumber: 8, spreadIndex: 4 },
      { chapterNum: "04", title: "Skills", pageNumber: 12, spreadIndex: 6 },
      { chapterNum: "05", title: "Contact", pageNumber: 14, spreadIndex: 7 },
      { chapterNum: "06", title: "Be a Co-Author", pageNumber: 16, spreadIndex: 8 },
    ],
  },
  chapters: {
    introduction: {
      left: {
        number: "CHAPTER 01",
        title: "INTRODUCTION",
        subtitle: "“Where curiosity meets technology.”",
        pageNumber: 4,
      },
      right: {
        pageNumber: 5,
        professionalSummary:
          "Cloud and DevOps-focused engineer with hands-on experience in AWS and Azure, CI/CD pipelines, containerization, Infrastructure as Code and monitoring. Strong foundation in Linux, operating systems and computer networks, with C/C++ and Python for automation and backend development. Experienced in building secure, event-driven and serverless cloud systems and in implementing the end-to-end DevOps lifecycle from commit to deployment and observability.",
        coreFocus: [
          "End-to-end DevOps lifecycle from commit and CI/CD to IaC, deployment & observability",
          "Containerization, security scanning (Trivy), and real-time Prometheus/Grafana telemetry",
          "Agentic AI automation for intelligent CI/CD failure investigation and remediation",
        ],
        engineeringFoundation: [
          "AWS & Azure event-driven, serverless, and cloud security architectures",
          "Linux (Ubuntu, Oracle Linux), OS primitives, Nginx & TCP/IP computer networks",
          "Backend & automation engineering with Python, C/C++, TypeScript, Flask & FastAPI",
        ],
      },
    },
    education: {
      left: {
        number: "CHAPTER 02",
        title: "EDUCATION",
        subtitle: "“Knowledge is the foundation of every journey.”",
        pageNumber: 6,
      },
      right: {
        pageNumber: 7,
        degree: "B.Tech. in Computer Science with Business Systems",
        institution: "VIT-AP University",
        period: "2022 – 2026",
        location: "Amravati, Andhra Pradesh",
        schooling: [
          {
            institution: "Global Public School, Kota, Rajasthan",
            credential: "12th Grade (86%)",
            period: "2022",
          },
          {
            institution: "Global Public School, Kota, Rajasthan",
            credential: "10th Grade (84%)",
            period: "2020",
          },
        ],
        certifications: [
          "Cisco Networking Essentials",
          "Oracle Professional Networking",
        ],
      },
    },
    projects: {
      left: {
        number: "CHAPTER 03",
        title: "PROJECTS",
        subtitle: "“Turning ideas into working systems.”",
        pageNumber: 8,
      },
      pageNumbers: {
        first: 9,
        second: 10,
        third: 11,
      },
      items: [
        {
          title: "TicketFlow – Ticket Escalation Software",
          subtitle: "End-to-End DevOps Implementation",
          year: "2026",
          stackSummary: "AWS, Jenkins, Docker, Terraform",
          technologies: ["Flask", "PostgreSQL", "GitHub Actions", "Jenkins", "Docker", "Nginx", "Trivy", "Terraform", "Prometheus", "Grafana"],
          highlights: [
            "Built a customer support ticket management system (Flask, PostgreSQL) with registration/login, ticket tracking, assignment, status management, admin/staff dashboard, notifications and ticket escalation.",
            "Implemented the full DevOps lifecycle: Git feature-branch and pull-request workflow, GitHub Actions for CI, and Jenkins for CD on merge to main.",
            "Containerized the application with Docker and Docker Compose behind an Nginx web server; published images to Docker Hub/GHCR.",
            "Integrated Trivy image scanning into the pipeline to catch vulnerabilities before deployment.",
            "Provisioned AWS infrastructure with Terraform and deployed to Linux (Ubuntu/Oracle Linux) hosts.",
            "Set up Prometheus and Grafana dashboards for real-time monitoring of application and infrastructure metrics.",
          ],
          githubUrl: "https://github.com/SparshMajumdar/Ticket_Flow_Software",
        },
        {
          title: "PipelinePilot AI",
          subtitle: "Agentic AI-Powered CI/CD Automation",
          year: "2026",
          stackSummary: "LangGraph, FastAPI, GitHub Actions, Grafana Loki",
          technologies: ["LangGraph", "FastAPI", "Python", "GitHub Actions", "Grafana Loki", "Next.js", "TypeScript", "Docker", "PostgreSQL"],
          highlights: [
            "Built an intelligent CI/CD system that uses Agentic AI to automatically detect, classify, investigate and troubleshoot pipeline failures in the Escalation Desk ticket management application.",
            "Automated GitHub Actions pipelines (linting, testing, building, security scans) triggered from feature-branch pushes, with pipeline logs collected and stored in Grafana Loki.",
            "Extracted and classified error events using JEV, and built a routing engine to select the right diagnostic workflow for each failure type.",
            "Developed LangGraph-powered AI agents (Python, FastAPI) that investigate errors, analyze code and identify root causes.",
            "Generated proposed code fixes in isolated branches and validated them with automated tests before opening draft pull requests.",
            "Kept a human in the loop: developers review draft PRs, approve changes and authorize deployment, reducing manual CI/CD troubleshooting while retaining control of merges.",
          ],
          stackNote: "Stack: Next.js, TypeScript, Docker, PostgreSQL, Git, GitHub.",
          githubUrl: "https://github.com/SparshMajumdar",
        },
        {
          title: "Automated Cloud Misconfiguration Scanner",
          subtitle: "Event-Driven Azure Security & Auto-Mitigation",
          year: "2026",
          stackSummary: "Azure, Python",
          technologies: ["Azure Activity Logs", "Log Analytics", "Azure Functions", "Python", "Serverless Security"],
          highlights: [
            "Designed an event-driven cloud security system to detect misconfigurations using Azure Activity Logs and Log Analytics.",
            "Built a real-time log processing pipeline to filter and analyze cloud activity data for security issues.",
            "Implemented serverless auto-mitigation using Azure Functions to automatically enforce security policies.",
          ],
          githubUrl: "https://github.com/SparshMajumdar/Cloudmisconfiguration",
        },
      ],
    },
    skills: {
      left: {
        number: "CHAPTER 04",
        title: "SKILLS",
        subtitle: "“Tools are only as powerful as the ideas behind them.”",
        pageNumber: 12,
      },
      right: {
        pageNumber: 13,
        groups: [
          {
            groupName: "Cloud",
            skills: ["AWS", "Azure (Activity Logs, Log Analytics, Azure Functions)", "MongoDB Atlas", "Firebase"],
          },
          {
            groupName: "DevOps & CI/CD",
            skills: ["Jenkins", "GitHub Actions", "Git", "GitHub", "Docker", "Docker Compose", "Terraform (IaC)"],
          },
          {
            groupName: "AI & Automation",
            skills: ["Agentic AI", "LangGraph", "FastAPI", "Grafana Loki", "AI-assisted pipeline troubleshooting"],
          },
          {
            groupName: "Security & Monitoring",
            skills: ["Trivy", "Prometheus", "Grafana", "Loki", "RBAC", "Cloud Misconfiguration Detection"],
          },
          {
            groupName: "OS & Networking",
            skills: ["Linux (Ubuntu, Oracle Linux)", "Nginx", "TCP/IP", "Computer Networks"],
          },
          {
            groupName: "Programming",
            skills: ["Python", "C/C++", "JavaScript", "TypeScript", "SQL", "HTML/CSS"],
          },
          {
            groupName: "Frameworks & Libraries",
            skills: ["Flask", "FastAPI", "Node.js", "Next.js", "React", "Pandas", "NumPy", "Matplotlib"],
          },
          {
            groupName: "Databases & Tools",
            skills: ["PostgreSQL", "MongoDB", "Firebase", "VS Code", "Power BI"],
          },
        ],
      },
    },
    contact: {
      left: {
        number: "CHAPTER 05",
        title: "CONTACT",
        subtitle: "“Every good story leaves room for a new connection.”",
        pageNumber: 14,
      },
      right: {
        pageNumber: 15,
        phone: "+91-8302040131",
        email: "sparshmajumdar04@gmail.com",
        linkedin: "linkedin.com/in/sparsh-majumdar",
        linkedinUrl: "https://www.linkedin.com/in/sparsh-majumdar/",
        github: "github.com/SparshMajumdar",
        githubUrl: "https://github.com/SparshMajumdar",
        location: "India (IST / UTC+5:30)",
        invitation:
          "Whether you would like to discuss cloud infrastructure, DevOps automation, Agentic AI workflows, or engineering opportunities, feel free to reach out directly.",
      },
    },
    coAuthor: {
      left: {
        number: "CHAPTER 06",
        title: "BE A CO-AUTHOR",
        subtitle: "“Some of the best stories are written together.”",
        pageNumber: 16,
      },
      right: {
        pageNumber: 17,
        heading: "Write the Next Chapter With Me",
        invitation:
          "The next chapter of my engineering journey is being written right now. I am always excited to collaborate with builders, teams, and mentors on resilient technology.",
        opportunities: [
          {
            title: "DevOps & Cloud Engineering",
            description: "Designing Terraform-provisioned AWS/Azure infrastructure, CI/CD pipelines, and observability stacks.",
          },
          {
            title: "Agentic AI & Automation",
            description: "Building LangGraph and FastAPI workflows that automate diagnostics, remediation, and developer velocity.",
          },
          {
            title: "Full-Time & Internship Roles",
            description: "Cloud, DevOps, Platform Engineering, and Backend Software Engineering opportunities.",
          },
        ],
        linkedinUrl: "https://www.linkedin.com/in/sparsh-majumdar/",
        emailUrl: "mailto:sparshmajumdar04@gmail.com?subject=Collaboration%20Inquiry%20-%20Sparsh%20Majumdar",
      },
    },
  },
};
