import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import CreateCourse from '../pages/instructor/CreateCourse';
import ManageCourse from '../pages/instructor/ManageCourse';
import Home from '../pages/student/Home';
import CourseDetail from '../pages/student/CourseDetail';
import Player from '../pages/student/Player';
import MyLearning from '../pages/student/MyLearning';
import ProtectedRoute from './ProtectedRoute';
import PaymentSuccess from '../pages/student/PaymentSuccess';
import PaymentCancel from '../pages/student/PaymentCancel';
import InstructorDashboard from '../pages/instructor/InstructorDashboard';
import NotFound from '../pages/NotFound';
function AppRoutes() {
  return (
    <Routes>
      <Route path="/payment/success" element={<PaymentSuccess />} />
<Route path="/payment/cancel" element={<PaymentCancel />} />
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/courses/:id" element={<CourseDetail />} />

      <Route
        path="/learn/:courseId"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Player />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-learning"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <MyLearning />
          </ProtectedRoute>
        }
      />
    <Route
  path="/instructor/dashboard"
  element={
    <ProtectedRoute allowedRoles={['instructor']}>
      <InstructorDashboard />
    </ProtectedRoute>
  }
/>
      <Route
        path="/instructor/create"
        element={
          <ProtectedRoute allowedRoles={['instructor']}>
            <CreateCourse />
          </ProtectedRoute>
        }
      />
      <Route
        path="/instructor/manage/:id"
        element={
          <ProtectedRoute allowedRoles={['instructor']}>
            <ManageCourse />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;