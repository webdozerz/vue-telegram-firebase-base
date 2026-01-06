export const techStack = {
  // Языки программирования
  languages: [
    'Assembly',
    'Bash',
    'C',
    'C#',
    'C++',
    'Clojure',
    'Crystal',
    'D',
    'Dart',
    'Elixir',
    'Erlang',
    'F#',
    'Fortran',
    'Go',
    'Groovy',
    'Haskell',
    'Java',
    'JavaScript',
    'Julia',
    'Kotlin',
    'Lua',
    'MATLAB',
    'Nim',
    'Objective-C',
    'OCaml',
    'Perl',
    'PHP',
    'PowerShell',
    'Python',
    'R',
    'Ruby',
    'Rust',
    'Scala',
    'Shell',
    'Swift',
    'TypeScript',
    'V',
    'Zig',
  ],

  // Фреймворки и библиотеки
  frameworks: [
    'Angular',
    'ASP.NET',
    'Astro',
    'Blazor',
    'Django',
    'Express',
    'FastAPI',
    'Flask',
    'Gatsby',
    'Laravel',
    'Next.js',
    'NestJS',
    'Nuxt',
    'Phoenix',
    'Play Framework',
    'Rails',
    'React',
    'Remix',
    'Svelte',
    'SvelteKit',
    'Spring',
    'Symfony',
    'Vue',
    'React Native',
    'Flutter',
    'SwiftUI',
    'Jetpack Compose',
    'Ionic',
  ],

  // Базы данных
  databases: [
    'PostgreSQL',
    'MySQL',
    'SQLite',
    'MongoDB',
    'Redis',
    'ClickHouse',
    'Elasticsearch',
    'Firebase',
    'Supabase',
  ],

  // DevOps / Инфраструктура
  devops: [
    'Docker',
    'Kubernetes',
    'Terraform',
    'Ansible',
    'NGINX',
    'RabbitMQ',
    'Kafka',
    'CI/CD',
    'GitHub Actions',
    'GitLab CI',
  ],

  // AI / Machine Learning
  ai: [
    'TensorFlow',
    'PyTorch',
    'Scikit-learn',
    'OpenCV',
    'LangChain',
    'ONNX',
  ],

  // Telegram / Bots
  bots: [
    'Telegram Bot API',
    'Telegraf',
    'aiogram',
    'grammY',
  ],

  // Testing / Tooling
  tools: [
    'Jest',
    'Vitest',
    'Playwright',
    'Cypress',
    'Storybook',
    'ESLint',
    'Prettier',
    'Webpack',
    'Vite',
    'Bun',
    'Deno',
    'Node.js',
  ],

  // Web / Styling
  web: [
    'Tailwind CSS',
    'CSS',
    'Sass',
    'Less',
    'Web Components',
    'Three.js',
  ],

  // Документация / Разметка
  documentation: [
    'Markdown',
    'Text',
    'YAML',
    'JSON',
    'XML',
    'HTML',
    'LaTeX',
    'AsciiDoc',
    'reStructuredText',
  ],
}

// Тип для группы технологий
export interface TechStackGroup {
  label: string
  items: Array<{ label: string, value: string }>
}

// Helper для преобразования в формат групп для Select/MultiSelect
export function getTechStackGroups(): TechStackGroup[] {
  return [
    {
      label: 'Языки программирования',
      items: techStack.languages.map(tech => ({ label: tech, value: tech })),
    },
    {
      label: 'Фреймворки и библиотеки',
      items: techStack.frameworks.map(tech => ({ label: tech, value: tech })),
    },
    {
      label: 'Базы данных',
      items: techStack.databases.map(tech => ({ label: tech, value: tech })),
    },
    {
      label: 'DevOps / Инфраструктура',
      items: techStack.devops.map(tech => ({ label: tech, value: tech })),
    },
    {
      label: 'AI / Machine Learning',
      items: techStack.ai.map(tech => ({ label: tech, value: tech })),
    },
    {
      label: 'Telegram / Bots',
      items: techStack.bots.map(tech => ({ label: tech, value: tech })),
    },
    {
      label: 'Testing / Tooling',
      items: techStack.tools.map(tech => ({ label: tech, value: tech })),
    },
    {
      label: 'Web / Styling',
      items: techStack.web.map(tech => ({ label: tech, value: tech })),
    },
    {
      label: 'Документация / Разметка',
      items: techStack.documentation.map(tech => ({ label: tech, value: tech })),
    },
  ]
}

// Плоский список для обратной совместимости
export const programmingLanguages: string[] = [
  ...techStack.languages,
  ...techStack.frameworks,
  ...techStack.databases,
  ...techStack.devops,
  ...techStack.ai,
  ...techStack.bots,
  ...techStack.tools,
  ...techStack.web,
  ...techStack.documentation,
].sort()
