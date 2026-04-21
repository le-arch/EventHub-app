import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  UsersIcon,
  CalendarIcon,
  CheckCircleIcon,
  PlusIcon,
  ChatBubbleLeftIcon,
  DocumentIcon,
  UserPlusIcon,
  Cog6ToothIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';
import { Tab } from '@headlessui/react';
import { format } from 'date-fns';
import axios from 'axios';
import toast from 'react-hot-toast';
import FileUpload from '../components/FileUpload';

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  start_date: string;
  end_date: string;
  owner_id: string;
  owner_name: string;
  progress: number;
}

interface TeamMember {
  id: string;
  full_name: string;
  email: string;
  avatar: string;
  role: string;
}

interface Todo {
  id: string;
  title: string;
  status: string;
  priority: string;
  assigned_to: string;
  assignee_name: string;
  due_date: string;
}

interface Meeting {
  id: string;
  title: string;
  start_time: string;
  status: string;
}

interface File {
  id: string;
  name: string;
  size: number;
  uploaded_by: string;
  uploaded_at: string;
  url: string;
}

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showCreateTodo, setShowCreateTodo] = useState(false);

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      const [projectRes, membersRes, todosRes, meetingsRes, filesRes] = await Promise.all([
        axios.get(`http://localhost:8080/api/projects/${id}`),
        axios.get(`http://localhost:8080/api/projects/${id}/members`),
        axios.get(`http://localhost:8080/api/projects/${id}/todos`),
        axios.get(`http://localhost:8080/api/projects/${id}/meetings`),
        axios.get(`http://localhost:8080/api/projects/${id}/files`),
      ]);

      setProject(projectRes.data);
      setTeamMembers(membersRes.data);
      setTodos(todosRes.data);
      setMeetings(meetingsRes.data);
      setFiles(filesRes.data);
    } catch (error) {
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (email: string, role: string) => {
    try {
      await axios.post(`http://localhost:8080/api/projects/${id}/members`, {
        email,
        role
      });
      toast.success('Team member added successfully');
      setShowAddMember(false);
      fetchProjectDetails();
    } catch (error) {
      toast.error('Failed to add team member');
    }
  };

  const handleCreateTodo = async (todoData: any) => {
    try {
      await axios.post(`http://localhost:8080/api/projects/${id}/todos`, todoData);
      toast.success('Task created successfully');
      setShowCreateTodo(false);
      fetchProjectDetails();
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  const handleUpdateTodoStatus = async (todoId: string, status: string) => {
    try {
      await axios.put(`http://localhost:8080/api/todos/${todoId}`, { status });
      toast.success('Task updated');
      fetchProjectDetails();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleFileUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('project_id', id!);

    try {
      await axios.post('http://localhost:8080/api/files/upload', formData);
      toast.success('File uploaded successfully');
      fetchProjectDetails();
    } catch (error) {
      toast.error('Failed to upload file');
    }
  };

  if (loading || !project) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Project Header */}
      <div className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
            <p className="text-gray-600 mt-2">{project.description}</p>
            
            <div className="flex items-center gap-6 mt-4">
              <div className="flex items-center text-sm text-gray-500">
                <CalendarIcon className="h-5 w-5 mr-2 text-purple-500" />
                {format(new Date(project.start_date), 'MMM dd, yyyy')} - {format(new Date(project.end_date), 'MMM dd, yyyy')}
              </div>
              
              <div className="flex items-center text-sm text-gray-500">
                <UsersIcon className="h-5 w-5 mr-2 text-purple-500" />
                {teamMembers.length} team members
              </div>
              
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                project.status === 'active' ? 'bg-green-100 text-green-700' :
                project.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {project.status}
              </span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button className="p-2 text-gray-400 hover:text-purple-600 transition-colors">
              <Cog6ToothIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
            <span className="text-sm font-medium text-purple-600">{project.progress}%</span>
          </div>
          <div className="h-2 bg-purple-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${project.progress}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tab.Group>
        <Tab.List className="flex space-x-2 rounded-xl bg-white p-1 shadow-sm ring-1 ring-purple-100">
          {['Overview', 'Tasks', 'Team', 'Meetings', 'Files', 'Activity'].map((tab) => (
            <Tab
              key={tab}
              className={({ selected }) =>
                `w-full rounded-lg py-2.5 text-sm font-medium leading-5 transition-all
                ${selected
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow'
                  : 'text-gray-600 hover:bg-purple-50 hover:text-purple-700'
                }`
              }
            >
              {tab}
            </Tab>
          ))}
        </Tab.List>
        
        <Tab.Panels className="mt-6">
          {/* Overview Panel */}
          <Tab.Panel>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Stats */}
              <div className="lg:col-span-2 space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-4 shadow-sm ring-1 ring-purple-100">
                    <CheckCircleIcon className="h-8 w-8 text-green-500 mb-2" />
                    <p className="text-2xl font-bold text-gray-900">
                      {todos.filter(t => t.status === 'completed').length}
                    </p>
                    <p className="text-sm text-gray-500">Completed Tasks</p>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 shadow-sm ring-1 ring-purple-100">
                    <ClockIcon className="h-8 w-8 text-yellow-500 mb-2" />
                    <p className="text-2xl font-bold text-gray-900">
                      {todos.filter(t => t.status === 'in_progress').length}
                    </p>
                    <p className="text-sm text-gray-500">In Progress</p>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 shadow-sm ring-1 ring-purple-100">
                    <ArrowTrendingUpIcon className="h-8 w-8 text-purple-500 mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{files.length}</p>
                    <p className="text-sm text-gray-500">Files</p>
                  </div>
                </div>
                
                {/* Recent Tasks */}
                <div className="bg-white rounded-xl p-6 shadow-sm ring-1 ring-purple-100">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Tasks</h3>
                    <button
                      onClick={() => setShowCreateTodo(true)}
                      className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                    >
                      + Add Task
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {todos.slice(0, 5).map((todo) => (
                      <div key={todo.id} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={todo.status === 'completed'}
                            onChange={() => handleUpdateTodoStatus(todo.id, 
                              todo.status === 'completed' ? 'pending' : 'completed'
                            )}
                            className="rounded border-purple-300 text-purple-600 focus:ring-purple-500"
                          />
                          <div>
                            <p className="font-medium text-gray-900">{todo.title}</p>
                            <p className="text-sm text-gray-500">
                              Assigned to {todo.assignee_name} • Due {format(new Date(todo.due_date), 'MMM dd')}
                            </p>
                          </div>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          todo.priority === 'high' ? 'bg-red-100 text-red-700' :
                          todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {todo.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Team Members */}
              <div className="bg-white rounded-xl p-6 shadow-sm ring-1 ring-purple-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Team Members</h3>
                  <button
                    onClick={() => setShowAddMember(true)}
                    className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                  >
                    <UserPlusIcon className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="space-y-3">
                  {teamMembers.map((member) => (
                    <div key={member.id} className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold">
                        {member.full_name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{member.full_name}</p>
                        <p className="text-sm text-gray-500">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Upcoming Meetings */}
                <div className="mt-6 pt-6 border-t border-purple-100">
                  <h4 className="font-medium text-gray-900 mb-3">Upcoming Meetings</h4>
                  <div className="space-y-2">
                    {meetings.slice(0, 3).map((meeting) => (
                      <Link
                        key={meeting.id}
                        to={`/meetings/${meeting.id}`}
                        className="block p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                      >
                        <p className="font-medium text-gray-900">{meeting.title}</p>
                        <p className="text-sm text-gray-500">
                          {format(new Date(meeting.start_time), 'MMM dd, hh:mm a')}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Tab.Panel>
          
          {/* Tasks Panel */}
          <Tab.Panel>
            <div className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">All Tasks</h2>
                <button
                  onClick={() => setShowCreateTodo(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all"
                >
                  <PlusIcon className="h-5 w-5" />
                  Add Task
                </button>
              </div>
              
              {/* Task Board */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {['pending', 'in_progress', 'completed'].map((status) => (
                  <div key={status} className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-3 capitalize">
                      {status.replace('_', ' ')}
                      <span className="ml-2 text-sm text-gray-500">
                        {todos.filter(t => t.status === status).length}
                      </span>
                    </h3>
                    
                    <div className="space-y-2">
                      {todos
                        .filter(todo => todo.status === status)
                        .map(todo => (
                          <motion.div
                            key={todo.id}
                            layout
                            className="bg-white p-3 rounded-lg shadow-sm cursor-move hover:shadow-md transition-shadow"
                          >
                            <h4 className="font-medium text-gray-900">{todo.title}</h4>
                            <div className="flex items-center justify-between mt-2">
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                todo.priority === 'high' ? 'bg-red-100 text-red-700' :
                                todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {todo.priority}
                              </span>
                              <span className="text-xs text-gray-500">
                                {format(new Date(todo.due_date), 'MMM dd')}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                              Assigned to: {todo.assignee_name}
                            </p>
                          </motion.div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Tab.Panel>
          
          {/* Team Panel */}
          <Tab.Panel>
            <div className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Team Members</h2>
                <button
                  onClick={() => setShowAddMember(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all"
                >
                  <UserPlusIcon className="h-5 w-5" />
                  Add Member
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Member
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tasks
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {teamMembers.map((member) => (
                      <tr key={member.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold">
                              {member.full_name.charAt(0)}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {member.full_name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                            {member.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {member.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {todos.filter(t => t.assigned_to === member.id).length} tasks
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-purple-600 hover:text-purple-900 mr-3">
                            Edit
                          </button>
                          <button className="text-red-600 hover:text-red-900">
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Tab.Panel>
          
          {/* Meetings Panel */}
          <Tab.Panel>
            <div className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Meetings</h2>
                <Link
                  to={`/meetings/create?project_id=${id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all"
                >
                  <PlusIcon className="h-5 w-5" />
                  Schedule Meeting
                </Link>
              </div>
              
              <div className="space-y-4">
                {meetings.map((meeting) => (
                  <div key={meeting.id} className="flex items-center justify-between p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
                    <div className="flex items-center gap-4">
                      <VideoCameraIcon className="h-8 w-8 text-purple-600" />
                      <div>
                        <h4 className="font-medium text-gray-900">{meeting.title}</h4>
                        <p className="text-sm text-gray-500">
                          {format(new Date(meeting.start_time), 'EEEE, MMMM dd, yyyy • hh:mm a')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 text-xs rounded-full ${
                        meeting.status === 'upcoming' ? 'bg-green-100 text-green-700' :
                        meeting.status === 'ongoing' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {meeting.status}
                      </span>
                      <Link
                        to={`/meetings/${meeting.id}`}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                      >
                        Join
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Tab.Panel>
          
          {/* Files Panel */}
          <Tab.Panel>
            <div className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Project Files</h2>
              
              <FileUpload onUpload={handleFileUpload} />
              
              <div className="mt-6">
                <div className="grid grid-cols-1 gap-2">
                  {files.map((file) => (
                    <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center gap-3">
                        <DocumentIcon className="h-6 w-6 text-purple-600" />
                        <div>
                          <p className="font-medium text-gray-900">{file.name}</p>
                          <p className="text-sm text-gray-500">
                            Uploaded by {file.uploaded_by} • {(file.size / 1024).toFixed(2)} KB • {format(new Date(file.uploaded_at), 'MMM dd, yyyy')}
                          </p>
                        </div>
                      </div>
                      <a
                        href={file.url}
                        download
                        className="px-4 py-2 text-sm text-purple-600 hover:text-purple-700 font-medium"
                      >
                        Download
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Tab.Panel>
        </Tab.Panels>
      </Tab.Group>
    </div>
  );
};

export default ProjectDetails;