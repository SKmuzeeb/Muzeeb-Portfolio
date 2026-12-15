/** Identity and links. `email: null` simply hides the email row on /contact. */
export const profile = {
  name: 'Mohammad Muzeeb Shaik',
  role: 'Full stack developer with four years of experience, founder of Hire Target',
  email: 'skmuzeeb9666@gmail.com',
  linkedin: 'https://www.linkedin.com/in/mohammad-muzeeb-shaik-010597412',
  github: 'https://github.com/SKmuzeeb',
  companyEmail: 'contact@hiretarget.in',
}

/** Newest first. Without a `logo`, give `initials` to stand in. */
export const education = [
  {
    school: 'Saveetha School of Engineering',
    place: 'Saveetha Institute of Medical and Technical Sciences, Chennai',
    degree: 'Bachelor of Engineering, Computer Science and Engineering',
    logo: '/media/saveetha.png',
    alt: 'Saveetha Institute of Medical and Technical Sciences emblem',
  },
  { school: 'NR’s Brilliant Junior College', place: 'Vijayawada', degree: 'Intermediate', logo: '/media/nrs-brilliant.png', alt: 'NR’s Brilliant Junior College logo' },
  { school: 'Bhashyam Public School', place: 'Guntur', degree: 'Class 10', logo: '/media/bhashyam.png', alt: 'Bhashyam emblem' },
]

export const experience = [
  {
    company: 'Hire Target',
    position: 'Founder and developer',
    summary: 'I build HITA for job seekers and Hirenzo for the companies hiring them.',
    project: 'hire-target',
  },
  {
    company: 'AVA Software',
    position: 'Full stack developer',
    summary: 'Moving companies from Google to Microsoft: Gmail, groups, Teams and Drive permissions, with support for Slack to Teams.',
    project: 'migratron',
  },
  {
    company: 'Site2Gym',
    position: 'Full stack developer',
    summary: 'Staff management, personal training, the supplements store with Stripe, and the public website, on both the frontend and the backend.',
    project: 'site2gym',
  },
]
