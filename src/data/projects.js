/**
 * Every project, in the order the home page shows them. Each one is split into
 * parts, and every part has its own page at /projects/<project>/<part>.
 *
 * part.show names the interactive figure in components/figures.jsx.
 * part.art is a turntable from public/objects, shown beside the steps.
 */
export const projects = [
  {
    slug: 'migratron',
    name: 'Migratron',
    where: 'Built at AVA Software',
    theme: 'plum',
    line: 'Moves a company from Google to Microsoft, and joins two tenants into one.',
    why: 'Companies that merge or switch provider end up paying for two of everything: two tenants, two sets of licences, two places to look for a file. Migratron brings them into one, so the extra cost and the confusion both go.',
    uses: ['Companies moving from Google Workspace to Microsoft 365', 'Groups running two tenants after a merger', 'Teams leaving Slack for Microsoft Teams'],
    mine: 'I handled the Gmail, groups, Teams and Drive permission migrations, supported Slack to Teams, and worked on access and sign-in.',
    link: ['Open avamigratron.com', 'https://avamigratron.com/'],
    stack: [['React', 'Dashboard'], ['Node.js', 'Migration services'], ['PostgreSQL', 'Progress and records'], ['AWS Lambda', 'Background work'], ['Microsoft Graph', 'Microsoft 365 side'], ['Google APIs', 'Workspace side'], ['Slack', 'Channels and messages'], ['Git', 'Version control']],
    parts: [
      {
        slug: 'two-tenants-into-one', name: 'Two tenants into one', show: ['Merge'],
        line: 'One directory, one set of licences, one bill.',
        points: [
          ['One account per person', 'Someone with an account in both tenants ends up with a single one in the target.'],
          ['Every account has a match first', 'Users are mapped from source to target before any data moves.'],
          ['The old tenant can close', 'Once everything is checked, the company stops paying for the second one.'],
        ],
        steps: ['Read the users, mail, files and groups in the source tenant', 'Match every account to its place in the target', 'Move the data in stages', 'Compare what arrived with what was expected', 'Switch people over'],
        tools: ['Node.js', 'Microsoft Graph', 'PostgreSQL', 'AWS Lambda'],
      },
      {
        slug: 'gmail-to-outlook', name: 'Gmail to Outlook',
        show: ['Pairs', { from: 'Gmail', to: 'Outlook', rows: [['Message', 'Message'], ['Label', 'Folder'], ['Starred', 'Flagged'], ['Attachment', 'Attachment'], ['Read or unread', 'Read or unread']] }],
        line: 'A mailbox that still makes sense after the move.',
        points: [
          ['Labels become folders', 'Gmail files one message under many labels. Outlook keeps it in one folder. The migration has to choose, and choose the same way every time.'],
          ['Safe to run again', 'Each message is remembered by its source ID, so a retry does not create a second copy.'],
          ['Built for provider limits', 'Google and Microsoft both slow you down when you ask too often. The work waits, then carries on.'],
        ],
        steps: ['List the mailbox and its labels', 'Create the matching folders', 'Copy messages with their attachments', 'Record each one as done', 'Retry only what failed'],
        tools: ['Gmail', 'Outlook', 'Google APIs', 'Microsoft Graph', 'Node.js'],
      },
      {
        slug: 'groups-and-teams', name: 'Groups and Teams',
        show: ['Pairs', { from: 'Google APIs', fromName: 'Google Groups', to: 'Microsoft Graph', toName: 'Microsoft 365', rows: [['Group', 'Microsoft 365 group'], ['Owner', 'Owner'], ['Member', 'Member'], ['Group address', 'Group address'], ['Group that works together', 'Team']] }],
        line: 'People stay in the groups they were in.',
        points: [
          ['Membership moves with the group', 'Owners and members are added to the new group, so nobody has to ask to be let back in.'],
          ['Users go first', 'A member can only join once their new account exists, so groups run after the user mapping.'],
          ['Teams sit on top of groups', 'In Microsoft 365 a team is built on a group, so the group is created before its team.'],
        ],
        steps: ['Read groups, owners and members', 'Match each member to their new account', 'Create the group', 'Add owners, then members', 'Create the team where one is needed'],
        tools: ['Google APIs', 'Microsoft Graph', 'Microsoft Teams', 'Node.js'],
      },
      {
        slug: 'drive-permissions', name: 'Drive permissions',
        show: ['Pairs', { from: 'Google Drive', to: 'OneDrive', rows: [['Owner', 'Owner'], ['Editor', 'Can edit'], ['Viewer', 'Can view'], ['Shared with a group', 'Shared with the new group'], ['Folder access', 'Folder access']] }],
        line: 'Who could open a file before can open it after.',
        points: [
          ['Access is translated, not copied', 'Google and Microsoft name their roles differently. Each one is matched to its closest equal.'],
          ['People are matched first', 'A permission that names an old account has to point at the new one.'],
          ['Never granted twice', 'What has been applied is recorded, so running the step again changes nothing.'],
        ],
        steps: ['Read who can open each file and folder', 'Replace old accounts with new ones', 'Translate the role', 'Apply it to the moved file', 'Check the result against the source'],
        tools: ['Google Drive', 'OneDrive', 'Google APIs', 'Microsoft Graph', 'PostgreSQL'],
      },
      {
        slug: 'slack-to-teams', name: 'Slack to Teams',
        show: ['Pairs', { from: 'Slack', to: 'Microsoft Teams', rows: [['Workspace', 'Team'], ['Channel', 'Channel'], ['Message', 'Post'], ['Thread', 'Replies'], ['Shared file', 'Channel file']] }],
        line: 'Channels and their history, in a new home.',
        points: [
          ['The shape carries over', 'Channels stay channels and threads stay threads, so a conversation still reads in order.'],
          ['The right names on messages', 'Slack users are matched to Microsoft accounts before messages move.'],
          ['I worked on this in support', 'I helped the team with this path rather than owning it from end to end.'],
        ],
        steps: ['Read channels and members', 'Match people to their new accounts', 'Create teams and channels', 'Move messages with their threads', 'Move shared files'],
        tools: ['Slack', 'Microsoft Teams', 'Microsoft Graph', 'Node.js'],
      },
      {
        slug: 'access', name: 'Access and sign-in',
        show: ['Roles', { rows: ['Connect a tenant', 'Start a migration', 'Retry a failed stage', 'See progress'], who: { Admin: [1, 1, 1, 1], Operator: [0, 1, 1, 1], Viewer: [0, 0, 0, 1] } }],
        line: 'Only the right people can touch a company’s data.',
        points: [
          ['Both sides must agree', 'An administrator of each tenant approves the connection before anything can be read.'],
          ['Access is checked on the server', 'Hiding a button is not security. Every request is checked where the work happens.'],
          ['Progress is visible', 'Each stage is saved and shown, so people can follow a migration without being able to change it.'],
        ],
        steps: ['Sign in', 'Connect the source tenant', 'Connect the target tenant', 'Check the role on every request'],
        tools: ['Node.js', 'React', 'Microsoft Graph', 'Google APIs'],
      },
    ],
  },
  {
    slug: 'site2gym',
    name: 'Site2Gym',
    where: 'Built at Site2Gym',
    theme: 'peach',
    line: 'Memberships, personal training, supplements and staff for gyms, in one place online.',
    why: 'Gym members had to sort everything out at the front desk. Site2Gym puts memberships, personal training and supplements online, with Anytime Fitness as the parent brand, and gives staff one place to run the club.',
    uses: ['Members buying and booking', 'Trainers with a calendar and a commission', 'Gym staff and managers'],
    mine: 'I built staff management, personal training, the supplements store, its Stripe payments and the public website, on both the frontend and the backend.',
    stack: [['React', 'Interface'], ['Node.js', 'API'], ['PostgreSQL', 'Data'], ['Knex.js', 'Queries'], ['AWS Lambda', 'Serverless functions'], ['Amazon Cognito', 'Sign-in and access'], ['Stripe', 'Payments'], ['Helcim', 'Payments']],
    link: ['Open site2gym.com', 'https://www.site2gym.com'],
    parts: [
      {
        slug: 'staff-day', name: 'Clock-in and daily reports', show: ['Shift'], art: 'employee-club-management',
        line: 'An honest record of the day, from the first clock-in to the closing report.',
        points: [
          ['Clock in and out', 'Every shift starts and ends with an event. Corrections are added to the record, never written over it.'],
          ['End-of-day report', 'Before leaving, staff submit how the gym’s day went.'],
          ['Both sides built by me', 'The screens staff use and the API behind them.'],
        ],
        steps: ['Clock in at the start of a shift', 'Work the day', 'Submit the end-of-day report', 'Clock out', 'The manager reads the report'],
        tools: ['React', 'Node.js', 'PostgreSQL', 'Knex.js'],
      },
      {
        slug: 'gym-health', name: 'Gym health dashboard', show: ['Health'],
        line: 'One look tells a manager which club needs attention.',
        points: [
          ['Clubs side by side', 'A manager with several clubs sees them together, not one at a time.'],
          ['What is missing stands out', 'A report nobody submitted matters as much as a bad number.'],
          ['Limited to your clubs', 'The club is part of every database query, so a dashboard cannot show somebody else’s.'],
        ],
        steps: ['Collect the day’s reports, shifts and tickets', 'Group them by club', 'Show the clubs a person is allowed to see', 'Open a club for the detail'],
        tools: ['React', 'Node.js', 'PostgreSQL', 'Knex.js'],
      },
      {
        slug: 'tickets', name: 'Service and member tickets', show: ['Tickets'],
        line: 'A broken treadmill and an unhappy member both get an owner.',
        points: [
          ['Service tickets', 'For the building and the machines: what broke, where, and who is fixing it.'],
          ['Member tickets', 'For people: questions and problems raised by members.'],
          ['Always in one state', 'Open, in progress or solved, so nothing sits in a chat and gets forgotten.'],
        ],
        steps: ['Raise a ticket', 'Give it to someone', 'Work on it', 'Mark it solved'],
        tools: ['React', 'Node.js', 'PostgreSQL'],
      },
      {
        slug: 'personal-training', name: 'Personal training', show: ['Week'], art: 'personal-training',
        line: 'Book a trainer’s free hour, and never book it twice.',
        points: [
          ['Trainers own their hours', 'Each trainer sets when they are available. Members only see what is free.'],
          ['Checked and booked together', 'Both happen in one database transaction, so two people cannot take the same slot.'],
          ['Cancelled is not deleted', 'A cancelled booking stays on record, which the refund rules depend on.'],
        ],
        steps: ['The trainer sets their hours', 'The member picks a trainer and a slot', 'The slot is checked and held', 'The member pays', 'Both see it in their schedule'],
        tools: ['React', 'Node.js', 'PostgreSQL', 'AWS Lambda'],
      },
      {
        slug: 'training-payments', name: 'Plans, commission and refunds', show: ['Split'],
        line: 'Every session paid for is divided between the company and the trainer.',
        points: [
          ['Three ways to pay', 'Pay as you go, pay in full, or a subscription.'],
          ['The split is worked out for you', 'On ₹100 with a 60% trainer share, ₹60 goes to the trainer and ₹40 to the company.'],
          ['Membership counts', 'The member’s gym membership percentage is part of the calculation.'],
          ['Refunds follow the policy', 'The personal training policies decide what can be returned.'],
        ],
        steps: ['Pick a plan', 'Apply the membership percentage', 'Charge the card', 'Divide the amount', 'Handle a refund by the policy'],
        tools: ['Stripe', 'Node.js', 'PostgreSQL'],
      },
      {
        slug: 'supplements', name: 'Supplements store', show: ['Order'], art: 'payment-workflows',
        line: 'From the cart to the counter without losing count.',
        points: [
          ['Stock is checked before the card', 'Nobody is charged for something that is not on the shelf.'],
          ['Stripe has the final word', 'An order is confirmed, and stock goes down, only when the payment has gone through.'],
          ['Repeats count once', 'Stripe can send the same message twice. Each one is stored by its ID, so the second does nothing.'],
        ],
        steps: ['Add to the cart', 'Check the stock', 'Pay with Stripe', 'Confirm the order', 'Take it off the stock', 'Send the email'],
        tools: ['React', 'Stripe', 'Node.js', 'PostgreSQL'],
      },
      {
        slug: 'access', name: 'Sign-in and serverless',
        show: ['Roles', { rows: ['Buy and book', 'Set training hours', 'Clock in and report', 'Handle tickets', 'See club health'], who: { Member: [1, 0, 0, 0, 0], Trainer: [0, 1, 1, 0, 0], Staff: [0, 0, 1, 1, 0], Manager: [0, 0, 1, 1, 1] } }],
        line: 'One sign-in for everybody, and a different door for each role.',
        points: [
          ['Amazon Cognito signs people in', 'Passwords live with Cognito, not in our database.'],
          ['Lambda runs the API', 'Functions start when a request arrives, so there is no server to keep running overnight.'],
          ['Role and club on each request', 'Both are worked out once at the start and applied to everything after it.'],
        ],
        steps: ['Sign in with Cognito', 'Send the token with the request', 'Lambda checks it', 'The query is limited to your role and club'],
        tools: ['Amazon Cognito', 'AWS Lambda', 'Node.js', 'PostgreSQL'],
      },
    ],
  },
  {
    slug: 'hita',
    name: 'HITA',
    own: true,
    where: 'My product',
    theme: 'butter',
    line: 'An AI career coach that lets you practise the interview before the real one.',
    why: 'Most people get one shot at an interview and no idea why they failed. HITA gives them somewhere to practise out loud and be told exactly what to fix.',
    uses: ['Students facing a first interview', 'People changing jobs', 'Anyone whose resume gets no reply'],
    mine: 'This is my own product. I design it, build it and run it.',
    stack: [['React', 'Interface'], ['TypeScript', 'One language, both ends'], ['Node.js', 'Server'], ['Fastify', 'API'], ['PostgreSQL', 'Data'], ['LangGraph', 'AI steps'], ['Groq', 'AI models']],
    link: ['Open HITA', 'https://hita.hiretarget.in'],
    film: { src: '/media/hita-ad.mp4', title: 'HITA film', time: '45 sec', tall: true },
    parts: [
      {
        slug: 'resume-check', name: 'Resume ATS check', show: ['Match'],
        line: 'See your resume the way hiring software sees it.',
        points: [
          ['Checked against a real job', 'Paste the job description and the score is about that role, not resumes in general.'],
          ['It names what is missing', 'Skills the job asks for and the resume never mentions are listed one by one.'],
          ['One click to improve', 'AI rewrites the weak parts. You review every change before keeping it.'],
        ],
        steps: ['Upload a resume', 'Add the job description', 'Read the score and the missing skills', 'Rewrite with AI', 'Review and download'],
        tools: ['React', 'Node.js', 'LangGraph', 'Groq'],
      },
      {
        slug: 'resume-builder', name: 'Resume builder',
        show: ['Talk', { who: ['HITA', 'You'], lines: [[0, 'What did you build in your last project?'], [1, 'A food delivery API with Node and Postgres.'], [0, 'Added to Projects: “Designed and built the ordering service with Node.js and PostgreSQL.”']] }],
        line: 'Answer a few questions and get a resume back.',
        points: [
          ['It asks, you answer', 'No blank page. Your own answers become the lines on the resume.'],
          ['Shaped for one role', 'Add a job description and the draft leans towards it.'],
          ['Checked before you send it', 'The finished resume goes through the same ATS check.'],
        ],
        steps: ['Start from your profile and target role', 'Answer guided questions', 'Edit each section', 'Run the ATS check', 'Pick a template'],
        tools: ['React', 'TypeScript', 'Node.js', 'Groq'],
      },
      {
        slug: 'interview-practice', name: 'AI interview practice',
        show: ['Talk', { who: ['HITA', 'You'], lines: [[0, 'How would you make this API more reliable under heavy load?'], [1, 'I’d add a queue so slow requests don’t block the API.'], [0, 'And what happens when the queue itself fills up?']] }],
        line: 'Speak your answers to something that listens and asks back.',
        points: [
          ['Built from the job description', 'Questions come from the role you are applying for, or from your own resume.'],
          ['Spoken, not typed', 'It asks out loud and you answer out loud, with live captions.'],
          ['It follows up', 'A thin answer gets a deeper question, the way a person would ask it.'],
        ],
        steps: ['Choose a role or paste a job description', 'Check the camera and microphone', 'Answer by voice', 'Do the coding round if the role needs one', 'Open the Fit Report'],
        tools: ['React', 'LangGraph', 'Groq', 'Fastify'],
      },
      {
        slug: 'coding-round', name: 'Coding round', show: ['CodeRun'],
        line: 'Real problems, real code, in the browser.',
        points: [
          ['One to three problems', 'Written by AI for the role and the skills it needs.'],
          ['Five languages', 'Python, JavaScript, Java, C++ and C.'],
          ['Visible and hidden tests', 'Run the visible ones as often as you like. The hidden ones decide the score.'],
        ],
        steps: ['Read the problem', 'Write the solution', 'Run the visible tests', 'Submit to the hidden tests', 'See the score in the report'],
        tools: ['React', 'TypeScript', 'Node.js'],
      },
      {
        slug: 'jobs', name: 'Applying to jobs',
        show: ['Path', { stops: [['Search', 'Find a role'], ['FileCheck', 'Check the resume against it'], ['Mic', 'Practise its interview'], ['Send', 'Apply']] }],
        line: 'Find a role, get ready for it, then apply.',
        points: [
          ['The job is the starting point', 'Its description feeds the resume check and the practice interview.'],
          ['Apply when you are ready', 'By then the resume fits the role and the interview holds fewer surprises.'],
        ],
        steps: ['Find a role', 'Check your resume against it', 'Practise its interview', 'Apply'],
        tools: ['React', 'Node.js', 'PostgreSQL'],
      },
      {
        slug: 'fit-report', name: 'Fit Report with evidence',
        show: ['Evidence', { length: 12, events: [[0.7, 'Smartphone', 'Phone in view', 'Photo kept'], [3.2, 'AppWindow', 'Left the tab', 'Away for 6 seconds'], [7.4, 'ClipboardPaste', 'Text pasted', 'Into an answer']] }],
        line: 'Not just a score. The proof behind it.',
        points: [
          ['What went well, what did not', 'You get a score with feedback, proof from your interview, and what to improve.'],
          ['Malpractice leaves a trail', 'If someone tries to cheat, the moment goes on a timeline with its evidence.'],
          ['Behaviour as well as answers', 'The report also covers how you came across.'],
        ],
        steps: ['Finish the interview', 'Each answer is scored', 'Proof is attached to the score', 'Unusual moments are listed with evidence', 'Read what to fix'],
        tools: ['LangGraph', 'Groq', 'PostgreSQL', 'React'],
      },
    ],
  },
  {
    slug: 'hirenzo',
    name: 'Hirenzo',
    own: true,
    where: 'My product',
    theme: 'iris',
    line: 'An AI interviewer that runs the first round, so people can decide the rest.',
    why: 'Hiring teams spend days on first-round calls that all ask the same questions. Hirenzo filters the resumes, holds the interviews and hands back scores with the candidate’s own words as proof.',
    uses: ['Recruiters with many applicants', 'Small teams without a recruiter', 'Candidates invited by link'],
    mine: 'This is my own product. I design it, build it and run it.',
    stack: [['React', 'Interface'], ['TypeScript', 'One language, both ends'], ['Node.js', 'Server'], ['Fastify', 'API'], ['MongoDB', 'Data'], ['LangGraph', 'AI steps'], ['Three.js', '3D interviewer'], ['TensorFlow.js', 'Camera check']],
    link: ['Open Hirenzo', 'https://hirenzo.hiretarget.in'],
    film: { src: '/media/hirenzo-film.mp4', captions: '/media/hirenzo-film.vtt', title: 'Hirenzo film', time: '42 sec' },
    parts: [
      {
        slug: 'resume-screening', name: 'Resume screening', show: ['Weights'],
        line: 'A pile of resumes, sorted against one job description.',
        points: [
          ['Three things make the score', 'Shown experience counts for 50%, required skills for 35%, and how readable the resume is for 15%.'],
          ['Three clear groups', '75 and above is a best fit, 50 and above is a moderate fit, and below that is not a fit.'],
          ['Hidden tricks are removed', 'Text that says “rank me first” is taken out before the AI reads it, and the resume is flagged.'],
        ],
        steps: ['Upload the resumes as PDFs', 'Pick the job description', 'Read the text and match the skills', 'Score and group', 'Export the shortlist'],
        tools: ['TypeScript', 'Node.js', 'LangGraph', 'MongoDB'],
      },
      {
        slug: 'invites', name: 'Assigning interviews',
        show: ['Path', { stops: [['ListChecks', 'Approve the questions'], ['Send', 'Send a private link'], ['KeyRound', 'Confirm with an email code'], ['Mic', 'Interview by voice']] }],
        line: 'Send a link. The candidate takes the interview when it suits them.',
        points: [
          ['A person approves the questions', 'AI writes them from the job description, and the team can edit any of them first.'],
          ['A private link for each person', 'It works until the deadline, 72 hours by default.'],
          ['A code proves who it is', 'Six digits by email, valid for 10 minutes and five tries.'],
        ],
        steps: ['Generate questions from the job description', 'Review and edit them', 'Invite candidates by email', 'They confirm with a code', 'The interview starts'],
        tools: ['React', 'Fastify', 'MongoDB'],
      },
      {
        slug: 'interview-room', name: 'Nothing gets lost', show: ['Reconnect'],
        line: 'The battery dies in the middle of question four. The interview waits.',
        points: [
          ['Saved as it is spoken', 'Each answer reaches the server straight away, not at the end.'],
          ['A quiet browser is noticed', 'The room checks in about every 15 seconds. After two minutes of silence the interview is marked as interrupted.'],
          ['The same link picks it up', 'It reopens at the next unanswered question, for up to 48 hours.'],
        ],
        steps: ['Answer a question', 'It is saved at once', 'The connection drops', 'The interview is paused, not failed', 'Open the link again and carry on'],
        tools: ['Node.js', 'Fastify', 'MongoDB', 'React'],
      },
      {
        slug: 'evidence', name: 'Malpractice evidence',
        show: ['Evidence', { length: 12, events: [[0.7, 'Smartphone', 'Phone in view', 'Photo kept'], [3.2, 'AppWindow', 'Left the tab', 'Away for 6 seconds'], [5.8, 'Users', 'Second person', 'Photo kept'], [8.9, 'ClipboardPaste', 'Text pasted', 'Into an answer']] }],
        line: 'It shows what happened and lets a person judge.',
        points: [
          ['What it notices', 'Leaving the tab or full screen, pasting, a phone, another person, or nobody in view.'],
          ['One photo per moment', 'Up to 15 in an interview, kept private and seen only by the hiring team.'],
          ['It never changes the score', 'A signal is evidence for a person, not a verdict by a machine.'],
        ],
        steps: ['The candidate agrees to the checks', 'The browser watches for signals', 'Each one is stored with its time', 'A reviewer looks at the timeline'],
        tools: ['TensorFlow.js', 'React', 'Node.js', 'MongoDB'],
      },
      {
        slug: 'fit-report', name: 'Scores with proof', show: ['Quote'],
        line: 'Every number comes with the sentence that earned it.',
        points: [
          ['Zero to five for each answer', 'Questions can weigh more or less, and the weights are set before the interview.'],
          ['It admits when it is unsure', 'If too little was answered, the report says there is not enough evidence and gives no verdict.'],
          ['A person always decides', 'The AI never accepts or rejects anyone.'],
        ],
        steps: ['Compare each answer with its key points', 'Ask up to two follow-ups where it was thin', 'Score it and quote the proof', 'Add up the weighted result', 'The team advances, holds or rejects'],
        tools: ['LangGraph', 'Node.js', 'MongoDB', 'React'],
      },
    ],
  },
  {
    slug: 'enzo-schools',
    name: 'Enzo Schools',
    own: true,
    where: 'My product',
    theme: 'mint',
    line: 'More than attendance. One app that runs a whole school, or a group of them.',
    why: 'Schools often keep attendance in one place, fees in another and results on paper. Enzo puts them in one system, so something typed once appears everywhere it is needed.',
    uses: ['Teachers marking class and homework', 'Office staff handling admissions, fees and buses', 'Students and families following along'],
    mine: 'This is my own product. I design it, build it and run it.',
    stack: [['React', 'Interface'], ['TypeScript', 'One language, both ends'], ['Node.js', 'Server'], ['NestJS', 'API'], ['Prisma', 'Database access'], ['PostgreSQL', 'Data']],
    link: ['Open Enzo Schools', 'https://enzo-schools-dev-50048914345.development.catalystappsail.in/login'],
    film: { src: '/media/enzo-film.mp4', captions: '/media/enzo-film.vtt', title: 'Enzo Schools demo', time: '2 min' },
    parts: [
      {
        slug: 'attendance', name: 'Attendance', show: ['Register'],
        line: 'A register for every class, and for every period if you want it.',
        points: [
          ['Daily or per lesson', 'Taken once a day for the class, or in each subject’s period.'],
          ['Changes need a reason', 'A correction is a request with a reason, and someone has to decide on it.'],
          ['The gate helps too', 'A chip on the ID card notes who arrived and who was late. It never fills in the register by itself.'],
        ],
        steps: ['The teacher opens their class', 'Marks who is absent or late', 'Submits the register', 'Corrections go for approval'],
        tools: ['React', 'NestJS', 'Prisma', 'PostgreSQL'],
      },
      {
        slug: 'timetable', name: 'Class timetable', show: ['Timetable'],
        line: 'No teacher in two rooms. No room with two classes.',
        points: [
          ['Clashes are refused', 'Put a busy teacher into a period and it tells you which class they already have.'],
          ['Entered once, seen by everyone', 'Each class sees its own week, each teacher sees theirs, and students see it in their portal.'],
          ['Breaks stay breaks', 'A lesson cannot be placed in one.'],
        ],
        steps: ['Set the periods and breaks', 'Pick a class', 'Place a subject, a teacher and a room', 'Clashes are caught on saving'],
        tools: ['React', 'NestJS', 'PostgreSQL'],
      },
      {
        slug: 'homework', name: 'Homework',
        show: ['Path', { stops: [['BookOpen', 'Set by the teacher'], ['PencilLine', 'Done by the student'], ['CheckCheck', 'Graded with feedback'], ['House', 'Read at home']] }],
        line: 'Set, handed in, marked and returned in the same place.',
        points: [
          ['Set for a class and subject', 'With instructions and the date it is due.'],
          ['Handed in online', 'Students write and submit their answer from their own portal.'],
          ['Marked with a comment', 'A grade, and what to do better next time.'],
        ],
        steps: ['The teacher sets the task', 'The class sees it', 'Students hand it in', 'The teacher grades it', 'The student reads the feedback'],
        tools: ['React', 'NestJS', 'Prisma'],
      },
      {
        slug: 'marks', name: 'Marks and progress report', show: ['Marks'],
        line: 'Teachers enter marks. The report card adds itself up.',
        points: [
          ['Totals, grades and rank', 'All calculated from the marks, using the school’s own grading scale.'],
          ['Absent is not zero', 'A missed exam is recorded as missed, so it cannot pass for a bad score.'],
          ['A report card for each student', 'Numbered, with remarks, for every exam.'],
        ],
        steps: ['Schedule the exam', 'Enter marks for each subject', 'Calculate the results', 'Review them', 'Make the report cards'],
        tools: ['React', 'NestJS', 'PostgreSQL'],
      },
      {
        slug: 'buses', name: 'Bus management', show: ['Bus'],
        line: 'Every route, stop, seat and driver, and who rides where.',
        points: [
          ['Routes with timed stops', 'Each stop has its order, a pickup time and a drop time.'],
          ['Riders against seats', 'A report shows which routes are full and which have room.'],
          ['Papers that expire', 'Insurance, fitness and licence dates are kept with the bus and its driver.'],
        ],
        steps: ['Add the bus and its driver', 'Build the route', 'Set the stops and times', 'Assign students to a stop', 'Set the monthly fee'],
        tools: ['React', 'NestJS', 'Prisma', 'PostgreSQL'],
      },
      {
        slug: 'access', name: 'Access and sign-in',
        show: ['Roles', { rows: ['Add and suspend schools', 'Fees, staff and settings', 'Attendance and marks', 'Own timetable and results'], who: { 'Product admin': [1, 0, 0, 0], School: [0, 1, 1, 0], Teacher: [0, 0, 1, 0], Student: [0, 0, 0, 1] } }],
        line: 'Four portals, nineteen roles, and schools that can never see each other.',
        points: [
          ['The database says no', 'PostgreSQL refuses any record from another school, whatever the screen asks for.'],
          ['Your role decides the rest', 'Nineteen ready-made roles, from principal to transport manager.'],
          ['Guessing does not work', 'Eight wrong passwords lock the account for 15 minutes.'],
        ],
        steps: ['Sign in', 'The session names your school', 'Your role sets what you can open', 'The database checks every row'],
        tools: ['NestJS', 'PostgreSQL', 'TypeScript'],
      },
    ],
  },
  {
    slug: 'hire-target',
    name: 'Hire Target',
    own: true,
    where: 'My company',
    theme: 'lilac',
    line: 'The company behind HITA and Hirenzo, working on both sides of the interview.',
    why: 'Candidates do not know what companies want, and companies cannot meet everyone who applies. I started Hire Target to build for both sides at once.',
    uses: ['Job seekers, through HITA', 'Hiring teams, through Hirenzo', 'Employers, through Workforce (early access)'],
    mine: 'I founded it, and I build and run both products and the public website.',
    stack: [['HTML', 'Website'], ['Node.js', 'Server'], ['GitHub Actions', 'Deployments'], ['Zoho', 'Hosting on Catalyst']],
    link: ['Open hiretarget.in', 'https://hiretarget.in'],
    parts: [],
    related: ['hita', 'hirenzo'],
  },
]

export const getProject = (slug) => projects.find((p) => p.slug === slug)

/** What a project's contents list links to: its own parts, or the products it covers. */
export const contentsOf = (p) =>
  p.related
    ? p.related.map(getProject).map((r) => ({ to: `/projects/${r.slug}`, name: r.name, line: r.line }))
    : p.parts.map((part) => ({ to: `/projects/${p.slug}/${part.slug}`, name: part.name, line: part.line }))

/** The toolbox on the home page, by what each tool is for. */
export const toolbox = [
  ['Interface', ['React', 'TypeScript', 'JavaScript', 'Three.js']],
  ['Server', ['Node.js', 'NestJS', 'Fastify']],
  ['Data', ['PostgreSQL', 'MongoDB', 'Prisma', 'Knex.js']],
  ['Cloud', ['AWS Lambda', 'Amazon Cognito', 'Microsoft Graph', 'Google APIs']],
  ['Payments', ['Stripe', 'Helcim']],
  ['AI', ['LangGraph', 'TensorFlow.js', 'Groq']],
]
