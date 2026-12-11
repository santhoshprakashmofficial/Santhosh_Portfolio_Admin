/*
 * What the admin panel lets you edit. Each tab maps to part of content.json.
 * Field types: text, textarea, url, number, percent, toggle, color, image, file, icon, date, tags, select, strings, list, object
 */
window.ADMIN_SCHEMA = [
  {
    id: 'design', label: 'Theme & Design', icon: 'color-palette-outline', page: null, custom: 'design',
    intro: 'Pick a template and colours. The preview updates instantly; nothing goes live until you Publish.',
    fields: []
  },
  {
    id: 'inbox', label: 'Inbox', icon: 'mail-unread-outline', page: null, custom: 'inbox', fields: []
  },
  {
    id: 'site', label: 'Site & SEO', icon: 'globe-outline', page: null,
    fields: [
      { key: 'site', type: 'object', fields: [
        { key: 'title', type: 'text', label: 'Browser tab title', help: 'Shown in Google results and the browser tab.' },
        { key: 'description', type: 'textarea', label: 'Search description', help: 'One or two sentences. Google shows this under your title.', rows: 3 },
        { key: 'keywords', type: 'text', label: 'Keywords', help: 'Comma separated.' },
        { key: 'url', type: 'url', label: 'Your live website address', placeholder: 'https://your-site.vercel.app', help: 'Needed for the sitemap and link previews on WhatsApp / LinkedIn.' },
        { key: 'favicon', type: 'image', label: 'Favicon (browser tab icon)', noResize: true },
        { key: 'shareImage', type: 'image', label: 'Share image', help: 'Shown when your link is shared. 1200×630 works best.' },
        { key: 'googleAnalyticsId', type: 'text', label: 'Google Analytics ID (optional)', placeholder: 'G-XXXXXXXXXX' }
      ]}
    ]
  },
  {
    id: 'profile', label: 'Profile & Hero', icon: 'person-circle-outline', page: 'about',
    fields: [
      { key: 'profile', type: 'object', fields: [
        { key: 'avatar', type: 'image', label: 'Profile photo', maxSize: 900 },
        { key: 'name', type: 'text', label: 'Name' },
        { key: 'title', type: 'text', label: 'Job title' },
        { key: 'tagline', type: 'textarea', label: 'Hero tagline', rows: 2, rich: true, help: 'One line under your name on the modern templates.' },
        { key: 'roles', type: 'strings', label: 'Typing animation (roles)', addLabel: 'Add role', help: 'These rotate with a typing effect. Leave empty to show your job title.' },
        { key: 'availability', type: 'object', section: true, label: 'Availability badge', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show badge' },
          { key: 'text', type: 'text', label: 'Text', placeholder: 'Available for freelance projects' }
        ]},
        { key: 'primaryButton', type: 'text', label: 'Main button text', placeholder: 'View my work' },
        { key: 'secondaryButton', type: 'text', label: 'Second button text (opens resume)', placeholder: 'Download CV' },
        { key: 'timezone', type: 'select', label: 'Your time zone (live clock in Bento)', options: [
          ['Asia/Kolkata', 'India (IST)'], ['Asia/Dubai', 'Dubai'], ['Asia/Singapore', 'Singapore'], ['Europe/London', 'London'],
          ['Europe/Berlin', 'Central Europe'], ['America/New_York', 'New York'], ['America/Chicago', 'Chicago'], ['America/Los_Angeles', 'Los Angeles'], ['Australia/Sydney', 'Sydney']
        ]},
        { key: 'contactsButtonText', type: 'text', label: '"Show Contacts" button text (Classic, mobile)' },
        { key: 'contacts', type: 'list', label: 'Contact details', itemTitle: 'label', newItem: { icon: 'information-circle-outline', label: 'New', value: '', link: '' }, fields: [
          { key: 'icon', type: 'icon', label: 'Icon' },
          { key: 'label', type: 'text', label: 'Label', placeholder: 'Email' },
          { key: 'value', type: 'text', label: 'Value shown', placeholder: 'you@example.com' },
          { key: 'link', type: 'text', label: 'Link (optional)', placeholder: 'mailto:you@example.com  or  tel:+91...', help: 'Leave empty for plain text.' }
        ]},
        { key: 'socials', type: 'list', label: 'Social links', itemTitle: 'label', newItem: { icon: 'logo-github', label: 'GitHub', url: 'https://github.com/' }, fields: [
          { key: 'icon', type: 'icon', label: 'Icon', help: 'e.g. logo-github, logo-facebook, logo-youtube, logo-whatsapp, logo-dribbble, logo-behance' },
          { key: 'label', type: 'text', label: 'Name' },
          { key: 'url', type: 'url', label: 'Link' }
        ]}
      ]}
    ]
  },
  {
    id: 'pages', label: 'Menu & Pages', icon: 'menu-outline', page: null,
    intro: 'Use the switch on each row to show or hide that section on your site and in the menu. You can also rename the menu text.',
    fields: [
      { key: 'pages', type: 'object', fields: ['about', 'resume', 'portfolio', 'blog', 'contact'].map(function (k) {
        return { key: k, type: 'object', inline: true, label: k.charAt(0).toUpperCase() + k.slice(1), fields: [
          { key: 'enabled', type: 'toggle', label: 'Show' },
          { key: 'label', type: 'text', label: 'Menu text' }
        ]};
      })}
    ]
  },
  {
    id: 'about', label: 'About', icon: 'happy-outline', page: 'about',
    fields: [
      { key: 'about', type: 'object', fields: [
        { key: 'heading', type: 'text', label: 'Section heading' },
        { key: 'paragraphs', type: 'strings', label: 'About text (paragraphs)', rich: true, addLabel: 'Add paragraph' },
        { key: 'stats', type: 'object', section: true, label: 'Number counters', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show this section' },
          { key: 'items', type: 'list', label: 'Counters', itemTitle: 'label', compact: true, newItem: { value: '10', suffix: '+', label: 'Happy clients' }, fields: [
            { key: 'value', type: 'text', label: 'Number', placeholder: '100' },
            { key: 'suffix', type: 'text', label: 'After', placeholder: '+' },
            { key: 'label', type: 'text', label: 'Label' }
          ]}
        ]},
        { key: 'services', type: 'object', section: true, label: 'Services ("What I\'m doing")', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show this section' },
          { key: 'heading', type: 'text', label: 'Heading' },
          { key: 'items', type: 'list', label: 'Services', itemTitle: 'title', newItem: { icon: 'assets/images/icon-dev.svg', title: 'New service', text: '' }, fields: [
            { key: 'icon', type: 'image', label: 'Icon', maxSize: 200 },
            { key: 'title', type: 'text', label: 'Title' },
            { key: 'text', type: 'textarea', label: 'Description', rich: true, rows: 6 }
          ]}
        ]},
        { key: 'highlights', type: 'object', section: true, label: 'Highlights list ("Roles & Responsibilities")', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show this section' },
          { key: 'heading', type: 'text', label: 'Heading' },
          { key: 'items', type: 'strings', label: 'Points', rich: true, addLabel: 'Add point' }
        ]},
        { key: 'testimonials', type: 'object', section: true, label: 'Testimonials', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show this section' },
          { key: 'heading', type: 'text', label: 'Heading' },
          { key: 'items', type: 'list', label: 'Testimonials', itemTitle: 'name', newItem: { avatar: 'assets/images/avatar-1.png', name: 'Client name', text: '' }, fields: [
            { key: 'avatar', type: 'image', label: 'Photo', maxSize: 300 },
            { key: 'name', type: 'text', label: 'Name' },
            { key: 'text', type: 'textarea', label: 'What they said', rich: true, rows: 4 }
          ]}
        ]},
        { key: 'clients', type: 'object', section: true, label: 'Client logos', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show this section' },
          { key: 'heading', type: 'text', label: 'Heading' },
          { key: 'items', type: 'list', label: 'Clients', itemTitle: 'name', newItem: { logo: '', name: 'Client', url: '' }, fields: [
            { key: 'logo', type: 'image', label: 'Logo', maxSize: 500 },
            { key: 'name', type: 'text', label: 'Client name' },
            { key: 'url', type: 'url', label: 'Website (optional)' }
          ]}
        ]}
      ]}
    ]
  },
  {
    id: 'resume', label: 'Resume', icon: 'document-text-outline', page: 'resume',
    fields: [
      { key: 'resume', type: 'object', fields: [
        { key: 'heading', type: 'text', label: 'Section heading' },
        { key: 'experience', type: 'object', section: true, label: 'Experience', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show this section' },
          { key: 'heading', type: 'text', label: 'Heading' },
          { key: 'items', type: 'list', label: 'Jobs', itemTitle: 'title', newItem: { title: 'Job title', organization: '@ Company', organizationUrl: '', period: '2025 — Present', text: '' }, fields: [
            { key: 'title', type: 'text', label: 'Job title' },
            { key: 'organization', type: 'text', label: 'Company' },
            { key: 'organizationUrl', type: 'url', label: 'Company website (optional)' },
            { key: 'period', type: 'text', label: 'Period', placeholder: 'December 2023 — Present' },
            { key: 'text', type: 'textarea', label: 'Description', rich: true, rows: 3 }
          ]}
        ]},
        { key: 'education', type: 'object', section: true, label: 'Education', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show this section' },
          { key: 'heading', type: 'text', label: 'Heading' },
          { key: 'items', type: 'list', label: 'Education', itemTitle: 'title', newItem: { title: 'Course', score: '', period: '', text: '' }, fields: [
            { key: 'title', type: 'text', label: 'Course / degree' },
            { key: 'score', type: 'text', label: 'Score (optional)', placeholder: '8.5 CGPA' },
            { key: 'period', type: 'text', label: 'Period' },
            { key: 'text', type: 'textarea', label: 'School / college', rich: true, rows: 2 }
          ]}
        ]},
        { key: 'skills', type: 'object', section: true, label: 'Skills', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show this section' },
          { key: 'heading', type: 'text', label: 'Heading' },
          { key: 'items', type: 'list', label: 'Skills', itemTitle: 'name', compact: true, newItem: { name: 'New skill', percent: 80 }, fields: [
            { key: 'name', type: 'text', label: 'Skill' },
            { key: 'percent', type: 'percent', label: 'Level' }
          ]}
        ]},
        { key: 'tools', type: 'object', section: true, label: 'Tech stack / tools', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show this section' },
          { key: 'heading', type: 'text', label: 'Heading' },
          { key: 'items', type: 'tags', label: 'Tools', help: 'Separate with commas: Shopify, Liquid, WordPress, Figma ...' }
        ]},
        { key: 'certifications', type: 'object', section: true, label: 'Certifications', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show this section' },
          { key: 'heading', type: 'text', label: 'Heading' },
          { key: 'items', type: 'list', label: 'Certificates', itemTitle: 'title', newItem: { title: 'Certificate', issuer: '', year: '', url: '' }, fields: [
            { key: 'title', type: 'text', label: 'Certificate name' },
            { key: 'issuer', type: 'text', label: 'Issued by' },
            { key: 'year', type: 'text', label: 'Year' },
            { key: 'url', type: 'url', label: 'Certificate link (optional)' }
          ]}
        ]},
        { key: 'resumeButton', type: 'object', section: true, label: 'Resume PDF', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show the resume button' },
          { key: 'text', type: 'text', label: 'Button text' },
          { key: 'file', type: 'file', label: 'Resume PDF', accept: 'application/pdf' }
        ]}
      ]}
    ]
  },
  {
    id: 'portfolio', label: 'Portfolio', icon: 'briefcase-outline', page: 'portfolio',
    intro: 'Filter buttons are created from the categories. "Featured" projects show bigger on the modern templates.',
    fields: [
      { key: 'portfolio', type: 'object', fields: [
        { key: 'heading', type: 'text', label: 'Section heading' },
        { key: 'intro', type: 'textarea', label: 'Intro line (optional)', rows: 2 },
        { key: 'allLabel', type: 'text', label: '"All" filter text' },
        { key: 'projects', type: 'list', label: 'Projects', itemTitle: 'title', thumb: 'image', addToTop: true, newItem: { title: 'New project', category: 'Wordpress Development', url: '', image: '', description: '', tags: [], year: '', featured: false, note: '' }, fields: [
          { key: 'image', type: 'image', label: 'Screenshot', maxSize: 1400 },
          { key: 'title', type: 'text', label: 'Project name' },
          { key: 'category', type: 'text', label: 'Category', datalist: 'categories' },
          { key: 'url', type: 'url', label: 'Live link' },
          { key: 'description', type: 'textarea', label: 'Short description (optional)', rows: 2 },
          { key: 'tags', type: 'tags', label: 'Tech used (optional)', help: 'Comma separated, e.g. Shopify, Liquid, Klaviyo' },
          { key: 'year', type: 'text', label: 'Year (optional)', placeholder: '2025' },
          { key: 'featured', type: 'toggle', label: 'Featured (show bigger)' },
          { key: 'note', type: 'text', label: 'Small note (optional)', placeholder: 'e.g. store password' }
        ]}
      ]}
    ]
  },
  {
    id: 'blog', label: 'Blog', icon: 'newspaper-outline', page: 'blog',
    intro: 'Posts link to your articles on Medium, LinkedIn, Hashnode or anywhere else.',
    fields: [
      { key: 'blog', type: 'object', fields: [
        { key: 'heading', type: 'text', label: 'Section heading' },
        { key: 'posts', type: 'list', label: 'Posts', itemTitle: 'title', thumb: 'image', addToTop: true, newItem: { title: 'New post', category: '', date: '', image: '', excerpt: '', url: '' }, fields: [
          { key: 'image', type: 'image', label: 'Cover image', maxSize: 1000 },
          { key: 'title', type: 'text', label: 'Title' },
          { key: 'category', type: 'text', label: 'Category' },
          { key: 'date', type: 'date', label: 'Date' },
          { key: 'excerpt', type: 'textarea', label: 'Short summary', rows: 3 },
          { key: 'url', type: 'url', label: 'Link to full post (Medium, LinkedIn, Hashnode...)' }
        ]}
      ]}
    ]
  },
  {
    id: 'contact', label: 'Contact', icon: 'mail-outline', page: 'contact',
    fields: [
      { key: 'contact', type: 'object', fields: [
        { key: 'heading', type: 'text', label: 'Section heading' },
        { key: 'intro', type: 'text', label: 'Big call-to-action line', placeholder: 'Have a project in mind? Let’s talk.', help: 'Shown large on the modern templates.' },
        { key: 'navButton', type: 'text', label: 'Header button text', placeholder: 'Hire me' },
        { key: 'map', type: 'object', section: true, label: 'Map', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show map' },
          { key: 'embedUrl', type: 'textarea', label: 'Google Maps embed link', rows: 3, help: 'Google Maps → Share → Embed a map → Copy HTML, and paste it here (the whole <iframe> code is fine).' }
        ]},
        { key: 'form', type: 'object', section: true, label: 'Contact form', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show form' },
          { key: 'heading', type: 'text', label: 'Heading' },
          { key: 'web3formsKey', type: 'text', label: 'Web3Forms access key (email)', help: 'Messages are emailed to the address registered with this key at web3forms.com. Every message also lands in Admin → Inbox, and on WhatsApp if you set that up (see Inbox → Notification setup).' },
          { key: 'emailSubject', type: 'text', label: 'Email subject you receive' },
          { key: 'namePlaceholder', type: 'text', label: 'Name box placeholder' },
          { key: 'emailPlaceholder', type: 'text', label: 'Email box placeholder' },
          { key: 'messagePlaceholder', type: 'text', label: 'Message box placeholder' },
          { key: 'buttonText', type: 'text', label: 'Button text' },
          { key: 'successTitle', type: 'text', label: 'Success title', placeholder: 'Message sent!', help: 'Shown inside the form after sending, with the visitor’s first name, e.g. “Message sent, Priya!”' },
          { key: 'successMessage', type: 'text', label: 'Success message' },
          { key: 'againText', type: 'text', label: '“Send another” button text', placeholder: 'Send another message' },
          { key: 'errorMessage', type: 'text', label: 'Message if sending fails' }
        ]}
      ]}
    ]
  },
  {
    id: 'features', label: 'Features', icon: 'rocket-outline', page: null,
    intro: 'Extra touches that work on every template.',
    fields: [
      { key: 'features', type: 'object', fields: [
        { key: 'whatsapp', type: 'object', section: true, label: 'WhatsApp chat button', fields: [
          { key: 'enabled', type: 'toggle', label: 'Show the floating WhatsApp button' },
          { key: 'number', type: 'text', label: 'WhatsApp number with country code', placeholder: '+91 98765 43210' },
          { key: 'message', type: 'textarea', label: 'Pre-filled message', rows: 2 }
        ]},
        { key: 'backToTop', type: 'toggle', label: 'Back-to-top button' },
        { key: 'scrollProgress', type: 'toggle', label: 'Reading progress bar at the top' },
        { key: 'footerText', type: 'text', label: 'Footer text', placeholder: 'Designed & built by ...' }
      ]}
    ]
  },
  {
    id: 'tools', label: 'Backup & History', icon: 'time-outline', page: null, custom: 'tools', fields: []
  }
];
