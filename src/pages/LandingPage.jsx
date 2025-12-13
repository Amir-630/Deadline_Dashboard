import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Sparkles, BarChart2, Calendar, CheckCircle2, ArrowRight, Clock, Target, TrendingUp, Users, Zap, Shield, Globe } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <LayoutDashboard size={32} />,
      title: 'Smart Dashboard',
      description: 'Organize all your deadlines in one place with an intuitive interface that adapts to your workflow'
    },
    {
      icon: <Sparkles size={32} />,
      title: 'AI-Powered Planning',
      description: 'Generate personalized work plans using advanced AI technology that breaks down complex tasks into manageable steps'
    },
    {
      icon: <BarChart2 size={32} />,
      title: 'Analytics & Insights',
      description: 'Track your progress, identify patterns in your work habits, and improve your productivity over time'
    },
    {
      icon: <Calendar size={32} />,
      title: 'Calendar View',
      description: 'Visualize your deadlines in a beautiful calendar format with color-coded priorities and status indicators'
    },
    {
      icon: <Target size={32} />,
      title: 'Task Management',
      description: 'Break down large assignments into sub-tasks, track completion, and stay on top of your academic goals'
    },
    {
      icon: <TrendingUp size={32} />,
      title: 'Progress Tracking',
      description: 'Monitor your on-time completion rate and see how you\'re improving semester after semester'
    }
  ];

  const stats = [
    { label: 'Tasks Managed', value: '10,000+', icon: <CheckCircle2 size={24} /> },
    { label: 'Active Users', value: '5,000+', icon: <Users size={24} /> },
    { label: 'On-Time Rate', value: '85%', icon: <TrendingUp size={24} /> },
    { label: 'Time Saved', value: '20hrs/week', icon: <Clock size={24} /> }
  ];

  const howItWorks = [
    {
      step: '1',
      title: 'Add Your Deadlines',
      description: 'Quickly add assignments, exams, projects, and other academic tasks with due dates and priorities',
      icon: <Calendar size={40} />
    },
    {
      step: '2',
      title: 'Generate AI Work Plans',
      description: 'Let AI break down your tasks into actionable sub-tasks with a personalized schedule',
      icon: <Sparkles size={40} />
    },
    {
      step: '3',
      title: 'Track Your Progress',
      description: 'Mark sub-tasks as complete and watch your overall progress update in real-time',
      icon: <CheckCircle2 size={40} />
    },
    {
      step: '4',
      title: 'Analyze & Improve',
      description: 'Review your analytics to understand your productivity patterns and optimize your workflow',
      icon: <BarChart2 size={40} />
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <LayoutDashboard className="text-indigo-600" size={32} />
          <span className="text-2xl font-bold text-indigo-600">DeadlineDash</span>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-md"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Never Miss a Deadline Again
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            The smart way to manage your academic deadlines with AI-powered planning and insights. 
            Stay organized, stay ahead, and achieve your academic goals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-4 bg-indigo-600 text-white rounded-lg font-semibold text-lg hover:bg-indigo-700 transition-colors flex items-center justify-center space-x-2 shadow-lg"
            >
              <span>Get Started Free</span>
              <ArrowRight size={20} />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-4 bg-white text-indigo-600 border-2 border-indigo-600 rounded-lg font-semibold text-lg hover:bg-indigo-50 transition-colors shadow-md"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="container mx-auto px-4 py-12 bg-white">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="flex justify-center text-indigo-600 mb-3">
                {stat.icon}
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
          Everything You Need to Stay Organized
        </h2>
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
          Powerful features designed to help you manage your academic workload efficiently
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300 hover:-translate-y-1"
            >
              <div className="text-indigo-600 mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How It Works Section */}
      <div className="container mx-auto px-4 py-20 bg-white">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
          How It Works
        </h2>
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
          Get started in minutes and transform how you manage your academic deadlines
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {howItWorks.map((item, index) => (
            <div key={index} className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 mb-4">
                {item.icon}
              </div>
              <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 text-white text-sm font-bold mb-3">
                {item.step}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-gray-600 text-sm">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Demo Section with Graphs */}
      <div className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
          See Your Progress at a Glance
        </h2>
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
          Visual analytics help you understand your productivity patterns and stay on track
        </p>
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Sample Chart 1 */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Completion Over Time</h3>
            <div className="h-48 flex items-end justify-between space-x-2">
              {[65, 80, 75, 90, 85, 95, 88].map((height, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full bg-indigo-500 rounded-t transition-all duration-500 hover:bg-indigo-600"
                    style={{ height: `${height}%` }}
                  ></div>
                  <span className="text-xs text-gray-500 mt-2">Week {index + 1}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-4 text-center">
              Track your weekly completion rate and see improvement trends
            </p>
          </div>

          {/* Sample Chart 2 */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tasks by Course</h3>
            <div className="space-y-3">
              {[
                { course: 'Computer Science', count: 12, percentage: 85 },
                { course: 'Mathematics', count: 8, percentage: 60 },
                { course: 'Physics', count: 5, percentage: 40 },
                { course: 'English', count: 3, percentage: 25 }
              ].map((item, index) => (
                <div key={index}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700 font-medium">{item.course}</span>
                    <span className="text-gray-600">{item.count} tasks</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-4 text-center">
              Visualize workload distribution across your courses
            </p>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Why Choose DeadlineDash?
        </h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
              <Zap size={32} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Save Time</h3>
            <p className="text-gray-600">
              AI-powered planning reduces the time you spend organizing tasks by up to 70%
            </p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-600 mb-4">
              <Shield size={32} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Never Miss Deadlines</h3>
            <p className="text-gray-600">
              Smart reminders and visual calendar keep you aware of upcoming deadlines
            </p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 text-purple-600 mb-4">
              <Globe size={32} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Work Anywhere</h3>
            <p className="text-gray-600">
              Access your dashboard from any device, anywhere, at any time
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-12 text-center text-white shadow-xl">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Organized?</h2>
          <p className="text-indigo-100 mb-8 text-lg">
            Join thousands of students who are staying on top of their deadlines and achieving their academic goals
          </p>
          <button
            onClick={() => navigate('/login')}
            className="px-8 py-4 bg-white text-indigo-600 rounded-lg font-semibold text-lg hover:bg-indigo-50 transition-colors shadow-lg"
          >
            Start Free Today
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 border-t border-gray-200 bg-white">
        <div className="text-center text-gray-600">
          <p>&copy; 2024 DeadlineDash. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
