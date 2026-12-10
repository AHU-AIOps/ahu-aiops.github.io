/**
 * Top Navigation Bar Configuration
 *
 * Customize the links displayed in the primary header masthead.
 */

export interface NavItem {
  /** Navigation item label */
  title: string;
  /** Destination route or external URL */
  url: string;
}

export const navigation: NavItem[] = [
  { title: 'About', url: '/' },
  { title: 'Publications', url: '/publications/' },
  { title: 'Projects', url: '/projects/' },
  { title: 'Students', url: '/students/' },
  { title: 'Contact', url: '/contact/' },
];
