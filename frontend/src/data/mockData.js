export const jobs = [
  { id:'1', title:'Senior Product Designer', company:'Linear', mark:'L', color:'violet', location:'Remote · United States', type:'Full-time', salary:'$140k – $180k', posted:'2h ago', tags:['Product design','Figma','SaaS'], featured:true },
  { id:'2', title:'Staff Frontend Engineer', company:'Vercel', mark:'▲', color:'dark', location:'New York, NY · Hybrid', type:'Full-time', salary:'$190k – $240k', posted:'5h ago', tags:['React','TypeScript','Next.js'] },
  { id:'3', title:'Product Marketing Manager', company:'Notion', mark:'N', color:'warm', location:'San Francisco, CA · Hybrid', type:'Full-time', salary:'$130k – $165k', posted:'1d ago', tags:['Go-to-market','B2B','SaaS'] },
  { id:'4', title:'UX Researcher', company:'Figma', mark:'◉', color:'multi', location:'Remote · North America', type:'Full-time', salary:'$125k – $155k', posted:'1d ago', tags:['Research','Prototyping','Design'] },
  { id:'5', title:'Growth Marketing Lead', company:'Ramp', mark:'R', color:'green', location:'New York, NY · On-site', type:'Full-time', salary:'$150k – $195k', posted:'2d ago', tags:['Growth','Analytics','B2B'] },
  { id:'6', title:'People Operations Partner', company:'Airtable', mark:'A', color:'blue', location:'Remote · United States', type:'Full-time', salary:'$115k – $145k', posted:'3d ago', tags:['People','Operations','HR'] },
  { id:'7', title:'Customer Success Manager', company:'Webflow', mark:'W', color:'blue', location:'Remote · United States', type:'Full-time', salary:'$105k – $135k', posted:'3d ago', tags:['Customer success','SaaS','B2B'] },
  { id:'8', title:'Senior Backend Engineer', company:'Stripe', mark:'S', color:'dark', location:'Seattle, WA · Hybrid', type:'Full-time', salary:'$180k – $225k', posted:'4d ago', tags:['Node.js','Distributed systems','API'] },
  { id:'9', title:'Brand Designer', company:'Notion', mark:'N', color:'warm', location:'San Francisco, CA · Hybrid', type:'Contract', salary:'$95 – $125 / hour', posted:'5d ago', tags:['Brand','Illustration','Design'] },
  { id:'10', title:'Data Analyst', company:'Ramp', mark:'R', color:'green', location:'Remote · United States', type:'Full-time', salary:'$115k – $145k', posted:'1w ago', tags:['SQL','Analytics','Looker'] },
]

export const candidates = [
  ['Olivia Rhye','Product Designer','San Francisco, CA','98%','OR','violet','Shortlisted'],
  ['Phoenix Baker','UX Researcher','New York, NY','94%','PB','amber','Interview'],
  ['Lana Steiner','Product Designer','Austin, TX','91%','LS','green','Review'],
  ['Demi Wilkinson','Visual Designer','Remote · US','88%','DW','rose','Shortlisted'],
  ['Candice Wu','Product Designer','Seattle, WA','86%','CW','blue','Review'],
  ['Natali Craig','Product Designer','Boston, MA','85%','NC','amber','Review'],
  ['Drew Cano','UX Designer','Chicago, IL','83%','DC','green','Interview'],
  ['Andi Lane','Brand Designer','Remote · US','82%','AL','rose','Shortlisted'],
  ['Kate Morrison','Product Designer','Denver, CO','80%','KM','blue','Review'],
  ['Ralph Edwards','UX Researcher','Portland, OR','78%','RE','violet','Review'],
]

export const recruiters = [
  { name:'Studio North', contact:'Mia Chen', jobs:8, status:'Active' },
  { name:'Linear', contact:'Sam Rivera', jobs:12, status:'Active' },
  { name:'Figma', contact:'Jordan Lee', jobs:7, status:'Pending' },
  { name:'Webflow', contact:'Taylor Kim', jobs:5, status:'Active' },
  { name:'Ramp', contact:'Priya Sharma', jobs:9, status:'Active' },
]

export const applications = [
  { role:'Product Designer', company:'Linear', status:'Under Review', date:'Jun 12, 2025' },
  { role:'UX Designer', company:'Figma', status:'Interview Scheduled', date:'Jun 11, 2025' },
  { role:'Senior Product Designer', company:'Notion', status:'Applied', date:'Jun 10, 2025' },
]

export const interviewSchedules = [
  { date:'2025-06-17T10:30:00', candidate:'Phoenix Baker', role:'UX Researcher', type:'Portfolio review', feedbackDue:true },
  { date:'2025-06-18T14:00:00', candidate:'Olivia Rhye', role:'Product Designer', type:'Hiring manager', feedbackDue:false },
  { date:'2025-06-19T11:00:00', candidate:'Candice Wu', role:'Product Designer', type:'Design panel', feedbackDue:true },
]

export const talentPool = candidates.slice(0, 5).map((candidate, index) => ({
  candidate,
  consent: { granted: true, recordedAt: '2025-06-16', reviewAfter: '2026-06-16' },
  lastFeedback: ['Strong product sense and clear communication.', 'Excellent research synthesis.', 'Thoughtful systems thinking.'][index % 3],
}))

export const activity = [
  ['Product Designer','Linear','Under Review','2 hours ago'],
  ['UX Designer','Figma','Interview Scheduled','Yesterday'],
  ['Senior Product Designer','Notion','Applied','Jun 12'],
]
