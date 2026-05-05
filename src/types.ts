/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Category = 'voyage' | 'frontiere' | 'education' | 'civil' | 'societe';

export interface Step {
  title: string;
  description: string;
}

export interface Document {
  name: string;
  isMandatory: boolean;
  notes?: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: any; // Can be Date or Firebase Timestamp
}

export interface Procedure {
  id: string;
  title: string;
  description: string;
  category: Category;
  documents: Document[];
  steps: Step[];
  officialFees?: string;
  duration?: string;
  location?: string;
  downloads?: number;
  comments?: Comment[];
}

export interface News {
  id: string;
  title: string;
  content: string;
  date: string;
  source: string;
  type: 'alerte' | 'info' | 'mise-a-jour';
  category: Category | 'general';
}

export interface SocialContent {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: 'genre' | 'masculinité' | 'conflits' | 'relations';
  tags: string[];
}
