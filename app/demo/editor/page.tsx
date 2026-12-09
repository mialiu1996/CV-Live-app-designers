import { EditorLayout } from '@/components/editor/EditorLayout'
import { createDefaultCV } from '@/lib/default-cv'
import type { CVData } from '@/lib/cv-types'

const blank = createDefaultCV('Alex', 'Morgan', 'sample-cv')

const sampleCV: CVData = {
  ...blank,
  bio: {
    ...blank.bio,
    title: 'Product Designer',
    location: 'Stockholm, Sweden',
    summary: 'I design tools that make complex work easier. My focus is on accessibility, design systems, and research.',
    email: 'alex.morgan@example.com',
  },
  experience: [
    {
      id: 'sample-role-1',
      title: 'Product Designer',
      company: 'Sample Studio',
      startDate: 'Mar 2023',
      endDate: 'Present',
      impactLine: 'Cut the time it took new customers to set up a project by 30%.',
      description: '- Interviewed new customers and tested a simpler setup flow.\n- Built accessible form patterns for the design system.',
      skills: ['Product Design', 'Accessibility'],
    },
    {
      id: 'sample-role-2',
      title: 'UX Designer',
      company: 'Example Works',
      startDate: 'Aug 2020',
      endDate: 'Feb 2023',
      impactLine: '',
      description: 'Designed search and navigation for a library of learning resources.',
      skills: ['User Research', 'Prototyping'],
    },
  ],
  skills: ['Product Design', 'User Research', 'Accessibility', 'Design Systems'],
  education: [
    {
      id: 'sample-education',
      degree: 'B.A. Interaction Design',
      institution: 'Example College',
      startDate: '2017',
      endDate: '2020',
    },
  ],
  languages: [
    { id: 'sample-language', name: 'English', level: 'Native' },
  ],
}

export default function DemoEditorPage() {
  return <EditorLayout initialCV={sampleCV} isDemo />
}
