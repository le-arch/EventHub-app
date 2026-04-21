export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string;
  avatar?: string;
  bio?: string;
  location?: string;
  website?: string;
  created_at?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  start_date: string;
  end_date: string;
  location: string;
  organizer_id: string;
  organizer_name: string;
  organizer_avatar: string;
  max_attendees: number;
  attendee_count: number;
  image_url: string;
  is_attending?: boolean;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  owner_id: string;
  owner_name: string;
  status: 'active' | 'completed' | 'on_hold' | 'planning';
  start_date: string;
  end_date: string;
  progress: number;
  created_at: string;
}

export interface ProjectMember {
  user_id: string;
  full_name: string;
  email: string;
  avatar: string;
  role: 'owner' | 'admin' | 'member';
  created_at: string;
}

export interface Todo {
  id: string;
  title: string;
  description: string;
  project_id: string;
  project_name: string;
  assigned_to: string | null;
  assignee_name: string;
  created_by: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date: string;
  created_at: string;
}

export interface Meeting {
  id: string;
  title: string;
  description: string;
  project_id: string;
  project_name: string;
  host_id: string;
  host_name: string;
  start_time: string;
  end_time: string;
  meeting_link: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  attendees_count: number;
  created_at: string;
}

export interface Message {
  id: string;
  room_id: string;
  user_id: string;
  username: string;
  content: string;
  type: 'text' | 'file' | 'system';
  file_url?: string;
  file_name?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  data?: any;
  created_at: string;
}

export interface AnalyticsOverview {
  total_events: number;
  total_projects: number;
  total_users: number;
  total_todos: number;
  completed_todos: number;
  upcoming_meetings: number;
}

export interface Pagination {
  current_page: number;
  total_pages: number;
  total_items: number;
  limit: number;
}