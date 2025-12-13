import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Firebase Admin
let db, auth;
try {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT 
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : null;

  if (!serviceAccount) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT environment variable is required');
  }

  initializeApp({
    credential: cert(serviceAccount)
  });

  db = getFirestore();
  auth = getAuth();
  console.log('Firebase Admin initialized successfully');
} catch (error) {
  console.error('Firebase Admin initialization error:', error.message);
  console.error('Please set FIREBASE_SERVICE_ACCOUNT environment variable with your service account JSON');
}

// Helper function to verify ID token
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await auth.verifyIdToken(token);
    req.userId = decodedToken.uid;
    req.appId = decodedToken.app_id || process.env.FIREBASE_APP_ID;
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend server is running' });
});

// Get all tasks
app.get('/api/tasks', verifyToken, async (req, res) => {
  try {
    const { userId, appId } = req;
    const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
    const snapshot = await db.collection(collectionPath).get();
    
    const tasks = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dueDate: doc.data().dueDate?.toDate ? doc.data().dueDate.toDate().toISOString() : null,
      completedAt: doc.data().completedAt?.toDate ? doc.data().completedAt.toDate().toISOString() : null,
      createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate().toISOString() : null,
    }));

    res.json({ success: true, tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Create a new task
app.post('/api/tasks', verifyToken, async (req, res) => {
  try {
    const { userId, appId } = req;
    const { title, course, dueDate, dueTime, type, priority, notes } = req.body;

    if (!title || !course || !dueDate || !dueTime) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Combine date and time
    const [year, month, day] = dueDate.split('-').map(Number);
    const [hours, minutes] = dueTime.split(':').map(Number);
    const combinedDueDate = new Date(year, month - 1, day, hours, minutes);

    if (isNaN(combinedDueDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date or time' });
    }

    // Validate future date
    if (combinedDueDate <= new Date()) {
      return res.status(400).json({ error: 'Due date must be in the future' });
    }

    const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
    const Timestamp = db.Timestamp;
    
    const docRef = await db.collection(collectionPath).add({
      title,
      course,
      dueDate: Timestamp.fromDate(combinedDueDate),
      type: type || 'Assignment',
      priority: priority || 'Medium',
      notes: notes || '',
      isComplete: false,
      createdAt: Timestamp.now(),
      userId,
      subTasks: [],
      schedule: null
    });

    res.json({ success: true, taskId: docRef.id, message: 'Task created successfully' });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update a task
app.put('/api/tasks/:taskId', verifyToken, async (req, res) => {
  try {
    const { userId, appId } = req;
    const { taskId } = req.params;
    const updates = req.body;

    const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
    const taskRef = db.collection(collectionPath).doc(taskId);

    // Convert date strings back to Timestamps if needed
    if (updates.dueDate && typeof updates.dueDate === 'string') {
      updates.dueDate = db.Timestamp.fromDate(new Date(updates.dueDate));
    }
    if (updates.completedAt && typeof updates.completedAt === 'string') {
      updates.completedAt = db.Timestamp.fromDate(new Date(updates.completedAt));
    }

    await taskRef.update(updates);
    res.json({ success: true, message: 'Task updated successfully' });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Delete a task
app.delete('/api/tasks/:taskId', verifyToken, async (req, res) => {
  try {
    const { userId, appId } = req;
    const { taskId } = req.params;

    const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
    await db.collection(collectionPath).doc(taskId).delete();

    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// Generate AI work plan
app.post('/api/tasks/:taskId/generate-plan', verifyToken, async (req, res) => {
  try {
    const { userId, appId } = req;
    const { taskId } = req.params;
    const { apiKey } = req.body;

    const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
    const taskDoc = await db.collection(collectionPath).doc(taskId).get();
    
    if (!taskDoc.exists) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = { id: taskDoc.id, ...taskDoc.data() };
    
    // Call Gemini API
    const { generateWorkPlan } = await import('./services/geminiService.js');
    const subTasks = await generateWorkPlan(task, apiKey);

    res.json({ success: true, subTasks });
  } catch (error) {
    console.error('Error generating plan:', error);
    res.status(500).json({ error: error.message || 'Failed to generate plan' });
  }
});

// Generate schedule
app.post('/api/tasks/:taskId/generate-schedule', verifyToken, async (req, res) => {
  try {
    const { userId, appId } = req;
    const { taskId } = req.params;
    const { subTasks } = req.body;

    const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
    const taskDoc = await db.collection(collectionPath).doc(taskId).get();
    
    if (!taskDoc.exists) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = taskDoc.data();
    const dueDate = task.dueDate?.toDate ? task.dueDate.toDate() : new Date(task.dueDate);
    const now = new Date();
    
    // Generate schedule: distribute sub-tasks between now and due date
    const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
    const tasksPerDay = Math.max(1, Math.ceil(subTasks.length / daysUntilDue));
    
    const schedule = [];
    let taskIndex = 0;
    let currentDate = new Date(now);
    
    while (taskIndex < subTasks.length && currentDate < dueDate) {
      const dayTasks = [];
      for (let i = 0; i < tasksPerDay && taskIndex < subTasks.length; i++) {
        dayTasks.push({
          ...subTasks[taskIndex],
          scheduledDate: new Date(currentDate).toISOString()
        });
        taskIndex++;
      }
      schedule.push({
        date: new Date(currentDate).toISOString(),
        tasks: dayTasks
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Save schedule to task
    await db.collection(collectionPath).doc(taskId).update({ schedule });

    res.json({ success: true, schedule });
  } catch (error) {
    console.error('Error generating schedule:', error);
    res.status(500).json({ error: 'Failed to generate schedule' });
  }
});

// Get analytics data
app.get('/api/analytics', verifyToken, async (req, res) => {
  try {
    const { userId, appId } = req;
    const { course, timePeriod } = req.query;
    
    const collectionPath = `artifacts/${appId}/users/${userId}/tasks`;
    let query = db.collection(collectionPath);

    // Apply filters
    if (course && course !== 'all') {
      query = query.where('course', '==', course);
    }

    const snapshot = await query.get();
    const tasks = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dueDate: doc.data().dueDate?.toDate ? doc.data().dueDate.toDate().toISOString() : null,
      completedAt: doc.data().completedAt?.toDate ? doc.data().completedAt.toDate().toISOString() : null,
    }));

    // Filter by time period if specified
    let filteredTasks = tasks;
    if (timePeriod && timePeriod !== 'all') {
      const now = new Date();
      const cutoffDate = new Date();
      
      if (timePeriod === 'week') {
        cutoffDate.setDate(now.getDate() - 7);
      } else if (timePeriod === 'month') {
        cutoffDate.setMonth(now.getMonth() - 1);
      } else if (timePeriod === 'semester') {
        cutoffDate.setMonth(now.getMonth() - 4);
      }
      
      filteredTasks = tasks.filter(t => {
        const taskDate = t.dueDate ? new Date(t.dueDate) : null;
        return taskDate && taskDate >= cutoffDate;
      });
    }

    // Calculate analytics
    const totalTasks = filteredTasks.length;
    const completedTasks = filteredTasks.filter(t => t.isComplete);
    const pendingTasks = totalTasks - completedTasks.length;
    
    const onTimeTasks = completedTasks.filter(t => {
      if (!t.completedAt || !t.dueDate) return false;
      return new Date(t.completedAt) <= new Date(t.dueDate);
    });
    
    const onTimeCompletionRate = completedTasks.length > 0 
      ? (onTimeTasks.length / completedTasks.length) * 100 
      : 0;
      
    const taskByCourse = filteredTasks.reduce((acc, task) => {
      const courseName = task.course || 'Uncategorized';
      acc[courseName] = (acc[courseName] || 0) + 1;
      return acc;
    }, {});

    // Tasks completed vs overdue per week/month
    const weeklyStats = {};
    const monthlyStats = {};
    
    filteredTasks.forEach(task => {
      const dueDate = task.dueDate ? new Date(task.dueDate) : null;
      if (!dueDate) return;
      
      const weekKey = `${dueDate.getFullYear()}-W${Math.ceil(dueDate.getDate() / 7)}`;
      const monthKey = `${dueDate.getFullYear()}-${dueDate.getMonth() + 1}`;
      
      if (!weeklyStats[weekKey]) {
        weeklyStats[weekKey] = { completed: 0, overdue: 0 };
      }
      if (!monthlyStats[monthKey]) {
        monthlyStats[monthKey] = { completed: 0, overdue: 0 };
      }
      
      if (task.isComplete) {
        weeklyStats[weekKey].completed++;
        monthlyStats[monthKey].completed++;
      } else if (dueDate < new Date()) {
        weeklyStats[weekKey].overdue++;
        monthlyStats[monthKey].overdue++;
      }
    });

    // Recently completed tasks
    const recentlyCompleted = completedTasks
      .filter(t => t.completedAt)
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
      .slice(0, 5);

    res.json({
      success: true,
      analytics: {
        totalTasks,
        completedCount: completedTasks.length,
        pendingCount: pendingTasks,
        onTimeCompletionRate,
        taskByCourse: Object.entries(taskByCourse).sort((a, b) => b[1] - a[1]),
        weeklyStats,
        monthlyStats,
        recentlyCompleted
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});



