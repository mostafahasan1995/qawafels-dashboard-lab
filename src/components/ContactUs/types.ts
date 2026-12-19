export interface ContactUsSubject {
  id: string;
  name: string;
}
export interface SubjectDetails {
  id: string;
  name_ar: string;
  name_en: string;
}
export interface ContactUs {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: ContactUsSubject;
  message_body: string;
  contact_method: string;
  media_files: {
    attachments: string;
  };
  created_at: Date;
}
