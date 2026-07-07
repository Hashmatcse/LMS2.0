import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getCourseApi } from '../../api/courseApi';
import { checkEnrollmentApi } from '../../api/enrollmentApi';
import { createCheckoutApi } from '../../api/paymentApi';
import { useAuth } from '../../hooks/useAuth';

function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getCourseApi(id);
        setCourse(res.data.data);

        if (user?.role === 'student') {
          const enrollRes = await checkEnrollmentApi(id);
          setEnrolled(enrollRes.data.data.enrolled);
        }
      } catch {
        toast.error('Failed to load course');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, user]);

  const handleEnroll = async () => {
    if (!user) {
      toast.error('Please log in to enroll');
      return navigate('/login');
    }
    setEnrolling(true);
    try {
      const res = await createCheckoutApi(id);
      window.location.href = res.data.data.url;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start checkout');
      setEnrolling(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!course) return <div className="min-h-screen flex items-center justify-center">Course not found</div>;

  const totalLectures = course.sections.reduce((sum, s) => sum + s.lectures.length, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gray-900 text-white px-6 py-10">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-3">{course.title}</h1>
          <p className="text-gray-300 mb-3">{course.description}</p>
          <p className="text-sm text-gray-400">
            {course.category} · {course.level} · {totalLectures} lectures · By {course.instructor?.name}
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">Course Content</h2>
          {course.sections.map((section) => (
            <div key={section._id} className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-900 mb-2">{section.title}</h3>
              <ul className="space-y-1">
                {section.lectures.map((lecture) => (
                  <li key={lecture._id} className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                    {lecture.title}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 h-fit sticky top-6">
          {course.thumbnail && (
            <img src={course.thumbnail} alt={course.title} className="w-full h-36 object-cover rounded-lg mb-4" />
          )}
          <p className="text-2xl font-bold text-gray-900 mb-4">₹{course.price}</p>

          {user?.role === 'instructor' ? (
            <p className="text-sm text-gray-500 text-center">Instructors cannot enroll in courses.</p>
          ) : enrolled ? (
            <Link
              to={`/learn/${course._id}`}
              className="block text-center w-full bg-green-600 text-white font-medium py-2.5 rounded-lg hover:bg-green-700 transition"
            >
              Continue Learning
            </Link>
          ) : (
            <button
              onClick={handleEnroll}
              disabled={enrolling}
              className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {enrolling ? 'Redirecting to payment...' : 'Buy Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CourseDetail;