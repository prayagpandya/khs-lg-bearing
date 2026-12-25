import { COMPANY_WHATSAPP_URL } from './company';

export interface Job {
  id: string;
  title: string;
  location: string;
  department: string;
  type: string;
  overview: string;
  responsibilities: string[];
  requirements: string[];
}

export interface ApplicationFormData {
  fullName: string;
  mobile: string;
  email: string;
  location: string;
  qualification: string;
  experience: string;
  currentCompany: string;
  resumeLink: string;
  message: string;
}

export function generateWhatsAppMessage(job: Job, form: ApplicationFormData) {
  return [
    `*Job Application — KHS-LG Careers*`,
    ``,
    `*Position:* ${job.title} (${job.department})`,
    `*Full Name:* ${form.fullName}`,
    `*Mobile:* ${form.mobile}`,
    `*Email:* ${form.email}`,
    `*Current Location:* ${form.location || 'Not provided'}`,
    `*Qualification:* ${form.qualification || 'Not provided'}`,
    `*Experience:* ${form.experience || 'Not provided'}`,
    `*Current Company:* ${form.currentCompany || 'Not provided'}`,
    `*Resume / CV Link:* ${form.resumeLink || 'Not provided'}`,
    ``,
    `*Cover Note / Message:*`,
    form.message || 'None provided',
    ``,
    `_Sent via KHS-LG Web Portal_`
  ].join('\n');
}

export function openWhatsAppApplication(job: Job, form: ApplicationFormData) {
  window.open(
    `${COMPANY_WHATSAPP_URL}?text=${encodeURIComponent(generateWhatsAppMessage(job, form))}`,
    '_blank',
    'noopener,noreferrer'
  );
}
