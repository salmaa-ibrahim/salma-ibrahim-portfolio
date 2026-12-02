// // Seeds ONLY facts taken from Salma's CV, certificates and links. Safe to re-run: it never overwrites
// // existing content. Everything here can be edited later from the Admin Dashboard.
// import { createPool } from './db.js';

// const pool = createPool();
// const count = async (table) => (await pool.query(`SELECT count(*)::int AS c FROM ${table}`)).rows[0].c;

// async function insertRows(table, rows) {
//   for (const [i, row] of rows.entries()) {
//     const data = { ...row, display_order: i };
//     const keys = Object.keys(data);
//     await pool.query(
//       `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map((_, n) => `$${n + 1}`).join(', ')})`,
//       keys.map((k) => data[k]),
//     );
//   }
// }

// try {
//   // Profile (single row)
//   await pool.query(
//     `INSERT INTO profiles (id, full_name, job_title, hero_text, bio, location, email, whatsapp, linkedin_url, github_url, photo_url, photo_alt, phone)
//      VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) ON CONFLICT (id) DO NOTHING`,
//     [
//       'Salma Ibrahim',
//       'Front-End Developer | React.js',
//       'I build modern, responsive and user-focused web experiences using React.js.',
//       'Computer Engineering graduate and front-end developer specializing in responsive web applications with React.js, JavaScript, HTML5 and CSS3. I take real projects from UI implementation through deployment, with a focus on reusable components and user experience.',
//       'Cairo, Egypt',
//       'salmaa.ibrahimm19@gmail.com',
//       '01203527773',
//       'https://linkedin.com/in/salma-ibrahim-07116a287',
//       'https://github.com/salmaa-ibrahim',
//       '/seed/salma-ibrahim.webp',
//       'Portrait of Salma Ibrahim',
//       '+20 1141341192',
//     ],
//   );

//   // Settings
//   const settings = {
//     site_title: 'Salma Ibrahim — Front-End Developer | React.js',
//     site_description:
//       'Portfolio of Salma Ibrahim, a Front-End Developer in Cairo, Egypt, building responsive web experiences with React.js.',
//     site_url: process.env.APP_URL || null,
//     contact_cta: "Let's build something meaningful.",
//     default_theme: 'system',
//     show_contact_form: false,
//   };
//   for (const [key, value] of Object.entries(settings)) {
//     await pool.query('INSERT INTO settings (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING', [
//       key,
//       JSON.stringify(value),
//     ]);
//   }

//   if ((await count('skills')) === 0) {
//     const groups = {
//       Frontend: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React.js', 'React Router', 'React Hooks'],
//       Tools: ['Git', 'GitHub', 'Vite', 'VS Code', 'EmailJS', 'LocalStorage', 'Vercel', 'Domain & DNS Configuration'],
//       Other: ['Responsive Web Design', 'UI Implementation', 'Reusable Components'],
//     };
//     const rows = Object.entries(groups).flatMap(([category, names]) => names.map((name) => ({ name, category })));
//     for (const name of ['Communication', 'Teamwork', 'Problem Solving', 'Time Management', 'Adaptability', 'Attention to Detail']) {
//       rows.push({ name, category: 'Soft Skills' });
//     }
//     await insertRows('skills', rows);
//   }

//   if ((await count('experiences')) === 0) {
//     await insertRows('experiences', [
//       {
//         position: 'Freelance Frontend Developer',
//         company: 'Freelance',
//         start_date: '2026',
//         is_current: true,
//         highlights: [
//           'Developed responsive web applications using React.js, JavaScript, HTML5, and CSS3.',
//           'Translated business requirements and design ideas into functional and responsive web interfaces.',
//           'Developed real-world client projects from UI implementation through deployment.',
//           'Worked with reusable React components, responsive layouts, third-party integrations, and deployment workflows.',
//         ],
//         technologies: ['React.js', 'JavaScript', 'HTML5', 'CSS3'],
//       },
//     ]);
//   }

//   if ((await count('education')) === 0) {
//     await insertRows('education', [
//       {
//         institution: 'Al-Safwa High Institute of Engineering & Technology',
//         degree: "Bachelor's Degree",
//         field: 'Computer Engineering',
//         start_date: '2018',
//         end_date: '2023',
//         grade: 'Overall Grade: Excellent · Graduation Project: Excellent',
//       },
//     ]);
//   }

//   if ((await count('certifications')) === 0) {
//     const organization = 'Egyptian Council for Training and Development — UN Women programme';
//     await insertRows('certifications', [
//       {
//         title: 'Frontend Development Basics Level Course',
//         organization,
//         issued_date: 'March – May 2024',
//         image_url: '/seed/certificate-frontend-basics.webp',
//         image_alt: 'Certificate of completion: Frontend Development Basics Level Course, March to May 2024',
//       },
//       {
//         title: 'Frontend Development Advanced Course By React',
//         organization,
//         issued_date: 'June – August 2024',
//         image_url: '/seed/certificate-react-advanced.webp',
//         image_alt: 'Certificate of completion: Frontend Development Advanced Course By React, June to August 2024',
//       },
//     ]);
//   }

//   if ((await count('projects')) === 0) {
//     const projects = [
//       {
//         row: {
//           slug: 'vozolegy',
//           name: 'Vozolegy',
//           short_description:
//             'A production e-commerce website built for a real client. Live and used for real commercial sales.',
//           full_description:
//             'Production-ready e-commerce website developed for a real client, from UI implementation through deployment. The website is live and actively used for real commercial sales.',
//           category: 'E-commerce Website',
//           role: 'Frontend Developer',
//           client_project: true,
//           live_url: 'https://www.vozolegy.com/',
//           github_url: 'https://github.com/salmaa-ibrahim/VOZOL_EGY',
//           features: [
//             'Reusable React components for product listings, product cards, shopping cart, checkout and interactive sections',
//             'Product filtering, product information and stock status',
//             'Responsive layouts',
//             'Customer order details sent by email with EmailJS',
//             'Client-side data persistence with LocalStorage',
//             'Managed with Git and GitHub, deployed on Vercel',
//           ],
//           is_featured: true,
//           is_published: true,
//         },
//         tech: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'React Router', 'React Hooks', 'EmailJS', 'LocalStorage', 'Git', 'GitHub', 'Vercel'],
//       },
//       {
//         row: {
//           slug: 'sitecraft',
//           name: 'SiteCraft',
//           short_description: 'Website for SiteCraft, a web development studio, built from scratch with React.js.',
//           full_description:
//             'A modern website for SiteCraft, a web development studio and personal portfolio project, designed and built from scratch with React.js and a reusable component-based architecture.',
//           category: 'Web Development Studio Website',
//           role: 'Frontend Developer',
//           client_project: false,
//           live_url: 'https://sitecraft-delta.vercel.app/',
//           github_url: 'https://github.com/salmaa-ibrahim/sitecraft',
//           features: [
//             'Responsive Services, Portfolio, About and Contact sections',
//             'Project case study sections',
//             'Responsive layouts and interactive UI across desktop, tablet and mobile',
//             'Animations and interactive features',
//             'Reusable component-based architecture',
//             'Deployed on Vercel',
//           ],
//           is_featured: true,
//           is_published: true,
//         },
//         tech: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'React Router', 'Vite', 'LocalStorage', 'Git', 'GitHub', 'Vercel'],
//       },
//     ];
//     for (const [i, { row, tech }] of projects.entries()) {
//       const data = { ...row, display_order: i };
//       const keys = Object.keys(data);
//       const res = await pool.query(
//         `INSERT INTO projects (${keys.join(', ')}) VALUES (${keys.map((_, n) => `$${n + 1}`).join(', ')}) RETURNING id`,
//         keys.map((k) => data[k]),
//       );
//       for (const [n, name] of tech.entries()) {
//         await pool.query('INSERT INTO project_technologies (project_id, name, display_order) VALUES ($1, $2, $3)', [
//           res.rows[0].id,
//           name,
//           n,
//         ]);
//       }
//     }
//   }

//   console.log('Seed complete. Missing items (project screenshots, CV PDF, case-study text) are left empty for the Admin Dashboard.');
// } catch (err) {
//   console.error('Seed failed:', err.message);
//   process.exitCode = 1;
// } finally {
//   await pool.end();
// }





// Seeds ONLY facts taken from Salma's CV, certificates and links. Safe to re-run: it never overwrites
// existing content. Everything here can be edited later from the Admin Dashboard.
import { createPool } from './db.js';

const pool = createPool();
const count = async (table) => (await pool.query(`SELECT count(*)::int AS c FROM ${table}`)).rows[0].c;

async function insertRows(table, rows) {
  for (const [i, row] of rows.entries()) {
    const data = { ...row, display_order: i };
    const keys = Object.keys(data);
    await pool.query(
      `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map((_, n) => `$${n + 1}`).join(', ')})`,
      keys.map((k) => data[k]),
    );
  }
}

try {
  // Profile (single row)
  await pool.query(
    `INSERT INTO profiles (id, full_name, job_title, hero_text, bio, location, email, whatsapp, linkedin_url, github_url, photo_url, photo_alt, phone)
     VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) ON CONFLICT (id) DO NOTHING`,
    [
      'Salma Ibrahim',
      'Front-End Developer | React.js',
      'I build modern, responsive and user-focused web experiences using React.js.',
      'Computer Engineering graduate and front-end developer specializing in responsive web applications with React.js, JavaScript, HTML5 and CSS3. I take real projects from UI implementation through deployment, with a focus on reusable components and user experience.',
      'Cairo, Egypt',
      'salmaa.ibrahimm19@gmail.com',
      '01203527773',
      'https://linkedin.com/in/salma-ibrahim-07116a287',
      'https://github.com/salmaa-ibrahim',
      '/seed/salma-ibrahim.webp',
      'Portrait of Salma Ibrahim',
      '+20 1141341192',
    ],
  );

  // About highlights (same text as migration 003, for databases created from scratch)
  await pool.query(
    "UPDATE profiles SET about_highlights = $1 WHERE id = 1 AND cardinality(about_highlights) = 0",
    [[
      'React.js & Modern Front-End Development',
      'Responsive Websites & User-Focused Interfaces',
      'Real Client Projects & Production Experience',
    ]],
  );

  // Settings
  const settings = {
    site_title: 'Salma Ibrahim — Front-End Developer | React.js',
    site_description:
      'Portfolio of Salma Ibrahim, a Front-End Developer in Cairo, Egypt, building responsive web experiences with React.js.',
    site_url: process.env.APP_URL || null,
    contact_cta: "Let's build something meaningful.",
    default_theme: 'system',
    show_contact_form: false,
  };
  for (const [key, value] of Object.entries(settings)) {
    await pool.query('INSERT INTO settings (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING', [
      key,
      JSON.stringify(value),
    ]);
  }

  if ((await count('skills')) === 0) {
    const groups = {
      Frontend: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React.js', 'React Router', 'React Hooks'],
      Tools: ['Git', 'GitHub', 'Vite', 'VS Code', 'EmailJS', 'LocalStorage', 'Vercel', 'Domain & DNS Configuration'],
      Other: ['Responsive Web Design', 'UI Implementation', 'Reusable Components'],
    };
    const rows = Object.entries(groups).flatMap(([category, names]) => names.map((name) => ({ name, category })));
    for (const name of ['Communication', 'Teamwork', 'Problem Solving', 'Time Management', 'Adaptability', 'Attention to Detail']) {
      rows.push({ name, category: 'Soft Skills' });
    }
    await insertRows('skills', rows);
  }

  if ((await count('experiences')) === 0) {
    await insertRows('experiences', [
      {
        position: 'Freelance Frontend Developer',
        company: 'Freelance',
        start_date: '2026',
        is_current: true,
        highlights: [
          'Developed responsive web applications using React.js, JavaScript, HTML5, and CSS3.',
          'Translated business requirements and design ideas into functional and responsive web interfaces.',
          'Developed real-world client projects from UI implementation through deployment.',
          'Worked with reusable React components, responsive layouts, third-party integrations, and deployment workflows.',
        ],
        technologies: ['React.js', 'JavaScript', 'HTML5', 'CSS3'],
      },
    ]);
  }

  if ((await count('education')) === 0) {
    await insertRows('education', [
      {
        institution: 'Al-Safwa High Institute of Engineering & Technology',
        degree: "Bachelor's Degree",
        field: 'Computer Engineering',
        start_date: '2018',
        end_date: '2023',
        grade: 'Overall Grade: Excellent · Graduation Project: Excellent',
      },
    ]);
  }

  if ((await count('certifications')) === 0) {
    const organization = 'Egyptian Council for Training and Development — UN Women programme';
    await insertRows('certifications', [
      {
        title: 'Frontend Development Basics Level Course',
        organization,
        issued_date: 'March – May 2024',
        image_url: '/seed/certificate-frontend-basics.webp',
        image_alt: 'Certificate of completion: Frontend Development Basics Level Course, March to May 2024',
      },
      {
        title: 'Frontend Development Advanced Course By React',
        organization,
        issued_date: 'June – August 2024',
        image_url: '/seed/certificate-react-advanced.webp',
        image_alt: 'Certificate of completion: Frontend Development Advanced Course By React, June to August 2024',
      },
    ]);
  }

  if ((await count('projects')) === 0) {
    const projects = [
      {
        row: {
          slug: 'vozolegy',
          name: 'Vozolegy',
          short_description:
            'A production e-commerce website built for a real client. Live and used for real commercial sales.',
          full_description:
            'Production-ready e-commerce website developed for a real client, from UI implementation through deployment. The website is live and actively used for real commercial sales.',
          category: 'E-commerce Website',
          role: 'Frontend Developer',
          client_project: true,
          live_url: 'https://www.vozolegy.com/',
          github_url: 'https://github.com/salmaa-ibrahim/VOZOL_EGY',
          features: [
            'Reusable React components for product listings, product cards, shopping cart, checkout and interactive sections',
            'Product filtering, product information and stock status',
            'Responsive layouts',
            'Customer order details sent by email with EmailJS',
            'Client-side data persistence with LocalStorage',
            'Managed with Git and GitHub, deployed on Vercel',
          ],
          is_featured: true,
          is_published: true,
        },
        tech: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'React Router', 'React Hooks', 'EmailJS', 'LocalStorage', 'Git', 'GitHub', 'Vercel'],
      },
      {
        row: {
          slug: 'sitecraft',
          name: 'SiteCraft',
          short_description: 'Website for SiteCraft, a web development studio, built from scratch with React.js.',
          full_description:
            'A modern website for SiteCraft, a web development studio and personal portfolio project, designed and built from scratch with React.js and a reusable component-based architecture.',
          category: 'Web Development Studio Website',
          role: 'Frontend Developer',
          client_project: false,
          live_url: 'https://sitecraft-delta.vercel.app/',
          github_url: 'https://github.com/salmaa-ibrahim/sitecraft',
          features: [
            'Responsive Services, Portfolio, About and Contact sections',
            'Project case study sections',
            'Responsive layouts and interactive UI across desktop, tablet and mobile',
            'Animations and interactive features',
            'Reusable component-based architecture',
            'Deployed on Vercel',
          ],
          is_featured: true,
          is_published: true,
        },
        tech: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'React Router', 'Vite', 'LocalStorage', 'Git', 'GitHub', 'Vercel'],
      },
    ];
    for (const [i, { row, tech }] of projects.entries()) {
      const data = { ...row, display_order: i };
      const keys = Object.keys(data);
      const res = await pool.query(
        `INSERT INTO projects (${keys.join(', ')}) VALUES (${keys.map((_, n) => `$${n + 1}`).join(', ')}) RETURNING id`,
        keys.map((k) => data[k]),
      );
      for (const [n, name] of tech.entries()) {
        await pool.query('INSERT INTO project_technologies (project_id, name, display_order) VALUES ($1, $2, $3)', [
          res.rows[0].id,
          name,
          n,
        ]);
      }
    }
  }

  console.log('Seed complete. Missing items (project screenshots, CV PDF, case-study text) are left empty for the Admin Dashboard.');
} catch (err) {
  console.error('Seed failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}

