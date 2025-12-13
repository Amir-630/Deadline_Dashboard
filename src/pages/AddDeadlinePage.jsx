import { useState, useEffect } from 'react';
import { useFirebase } from '../context/FirebaseContext';
import { collection, addDoc, serverTimestamp, Timestamp, query, getDocs } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Loader2, X, Upload, FileText, CheckCircle2 } from 'lucide-react';
import FormInput from '../components/Forms/FormInput';
import FormSelect from '../components/Forms/FormSelect';
import FormTextarea from '../components/Forms/FormTextarea';
import Alert from '../components/UI/Alert';
import { extractTextFromDocument, validateFile } from '../services/azureDocumentIntelligence';

export default function AddDeadlinePage({ onTaskAdded }) {
  const navigate = useNavigate();
  const { db, userId, appId } = useFirebase();
  const [formData, setFormData] = useState({
    title: '',
    course: '',
    dueDate: '',
    dueTime: '',
    type: 'Assignment',
    priority: 'Medium',
    notes: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [previousCourses, setPreviousCourses] = useState([]);
  const [showNewCourseInput, setShowNewCourseInput] = useState(false);
  const [newCourse, setNewCourse] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [extractedText, setExtractedText] = useState(null);

  // Fetch previous courses
  useEffect(() => {
    if (!db || !userId || !appId) return;

    const fetchCourses = async () => {
      try {
        const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
        const q = query(collection(db, collectionPath));
        const snapshot = await getDocs(q);
        const courses = [...new Set(snapshot.docs.map(doc => doc.data().course).filter(Boolean))];
        setPreviousCourses(courses);
      } catch (e) {
        console.error('Error fetching courses:', e);
      }
    };

    fetchCourses();
  }, [db, userId, appId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    const validation = validateFile(file);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setUploadedFile(file);
    setError(null);
    setExtractedText(null);

    // Extract text from document
    setIsExtracting(true);
    try {
      const text = await extractTextFromDocument(file);
      setExtractedText(text);
      setSuccess("Document processed successfully! Text extracted. You can generate a plan later using the 'Generate Plan' button.");
    } catch (err) {
      console.error("Error extracting text:", err);
      setError(`Failed to extract text from document: ${err.message}`);
      setUploadedFile(null);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setExtractedText(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!db || !userId || !appId) {
      setError("Database connection not ready. Please wait a moment and try again.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (!formData.title || !formData.course || !formData.dueDate || !formData.dueTime) {
        throw new Error("Please fill in all required fields (Title, Course, Due Date, Due Time).");
      }
      
      const [year, month, day] = formData.dueDate.split('-').map(Number);
      const [hours, minutes] = formData.dueTime.split(':').map(Number);
      const combinedDueDate = new Date(year, month - 1, day, hours, minutes);

      if (isNaN(combinedDueDate.getTime())) {
        throw new Error("Invalid date or time.");
      }

      // Validate future date
      if (combinedDueDate <= new Date()) {
        throw new Error("Due date must be in the future.");
      }
      
      const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
      
      await addDoc(collection(db, collectionPath), {
        title: formData.title,
        course: formData.course,
        dueDate: Timestamp.fromDate(combinedDueDate),
        type: formData.type,
        priority: formData.priority,
        notes: formData.notes,
        isComplete: false,
        createdAt: serverTimestamp(),
        userId: userId,
        subTasks: [],
        extractedText: extractedText || null,
        schedule: null
      });

      setSuccess("Deadline added successfully!");
      setFormData({
        title: '', course: '', dueDate: '', dueTime: '', 
        type: 'Assignment', priority: 'Medium', notes: ''
      });
      setUploadedFile(null);
      setExtractedText(null);
      
      setTimeout(() => {
        onTaskAdded();
      }, 1500);

    } catch (e) {
      console.error("Error adding document:", e);
      setError(e.message || "Failed to add deadline.");
    }
    setIsLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto animate-fadeIn">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Add New Deadline</h2>
      <form onSubmit={handleSubmit} className="p-8 bg-white rounded-lg shadow-sm border border-gray-200 space-y-6">
        
        <FormInput 
          label="Task Title" 
          name="title" 
          value={formData.title} 
          onChange={handleChange} 
          required 
        />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Course <span className="text-red-500">*</span>
          </label>
          {!showNewCourseInput ? (
            <div className="space-y-2">
              {previousCourses.length > 0 && (
                <FormSelect
                  label=""
                  name="course"
                  value={formData.course}
                  onChange={(e) => {
                    if (e.target.value === 'new') {
                      setShowNewCourseInput(true);
                    } else {
                      setFormData(prev => ({ ...prev, course: e.target.value }));
                    }
                  }}
                  options={['', ...previousCourses, 'new']}
                  optionLabelMap={{ '': 'Select a course...', 'new': '+ Add New Course' }}
                />
              )}
              {previousCourses.length === 0 && (
                <FormInput
                  label=""
                  name="course"
                  value={formData.course}
                  onChange={handleChange}
                  placeholder="e.g., SWE 401"
                  required
                />
              )}
              {previousCourses.length > 0 && !formData.course && (
                <button
                  type="button"
                  onClick={() => setShowNewCourseInput(true)}
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  + Add New Course
                </button>
              )}
            </div>
          ) : (
            <div className="flex space-x-2">
              <FormInput
                label=""
                name="course"
                value={newCourse}
                onChange={(e) => setNewCourse(e.target.value)}
                placeholder="e.g., SWE 401"
                required
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => {
                  setFormData(prev => ({ ...prev, course: newCourse }));
                  setNewCourse('');
                  setShowNewCourseInput(false);
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNewCourseInput(false);
                  setNewCourse('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <FormInput 
            label="Due Date" 
            name="dueDate" 
            type="date" 
            value={formData.dueDate} 
            onChange={handleChange} 
            required 
          />
          <FormInput 
            label="Due Time" 
            name="dueTime" 
            type="time" 
            value={formData.dueTime} 
            onChange={handleChange} 
            required 
          />
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <FormSelect
            label="Type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            options={['Assignment', 'Quiz', 'Exam', 'Project', 'Reading', 'Other']}
          />
          <FormSelect
            label="Priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            options={['High', 'Medium', 'Low']}
          />
        </div>

        {/* File Upload Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Project Description File (Optional)
          </label>
          <p className="text-xs text-gray-500 mb-3">
            Upload a PDF, Word document, or image containing the project description. 
            The system will extract text and use it to generate detailed sub-tasks.
          </p>
          
          {!uploadedFile ? (
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-indigo-400 transition-colors">
              <div className="space-y-1 text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="flex text-sm text-gray-600">
                  <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                    <span>Upload a file</span>
                    <input
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      className="sr-only"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.tiff"
                      onChange={handleFileChange}
                      disabled={isExtracting}
                    />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PDF, DOC, DOCX, JPG, PNG, TIFF up to 50MB</p>
              </div>
            </div>
          ) : (
            <div className="mt-1 p-4 bg-indigo-50 border border-indigo-200 rounded-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FileText className="h-8 w-8 text-indigo-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{uploadedFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      {extractedText && (
                        <span className="ml-2 text-green-600 flex items-center">
                          <CheckCircle2 size={12} className="mr-1" />
                          Text extracted
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="p-2 text-gray-400 hover:text-red-600"
                >
                  <X size={20} />
                </button>
              </div>
              
              {isExtracting && (
                <div className="mt-3 flex items-center text-sm text-indigo-600">
                  <Loader2 size={16} className="animate-spin mr-2" />
                  Extracting text from document...
                </div>
              )}

              {extractedText && !isExtracting && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-gray-700 mb-2">Extracted Text Preview:</p>
                  <div className="max-h-32 overflow-y-auto p-2 bg-white border border-gray-200 rounded text-xs text-gray-600">
                    {extractedText.substring(0, 500)}
                    {extractedText.length > 500 && '...'}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Text extracted successfully. Generate a plan after saving the deadline using the "Generate Plan" button.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
        
        <FormTextarea
          label="Notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Add any details, links, or requirements..."
        />
        
        <div className="pt-2">
          {error && <Alert type="error" message={error} />}
          {success && <Alert type="success" message={success} />}
        
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => {
                if (onTaskAdded) {
                  onTaskAdded();
                } else {
                  navigate('/dashboard');
                }
              }}
              className="flex-1 flex justify-center py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || isExtracting || !appId}
              className="flex-1 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
            >
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Save'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
