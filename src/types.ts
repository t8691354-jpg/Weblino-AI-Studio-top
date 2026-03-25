export interface UserProfile {
  uid: string;
  email: string;
  role: "admin" | "user";
  createdAt: string;
}

export interface WebsiteTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  html: string;
  css: string;
  js: string;
  previewUrl?: string;
  createdAt: string;
}

export interface GeneratedWebsite {
  id: string;
  userId: string;
  name: string;
  businessType: string;
  description: string;
  style: string;
  generatedCode: {
    html: string;
    css: string;
    js: string;
  };
  createdAt: string;
}

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  service: string;
  createdAt: string;
}
