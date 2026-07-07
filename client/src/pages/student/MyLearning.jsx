import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyEnrollmentsApi } from '../../api/enrollmentApi';

function MyLearning() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyEnrollmentsApi()
      .then((res) => setEnrollments(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Learning</h1>

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : enrollments.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 mb-4">You haven't enrolled in any courses yet.</p>
            <Link to="/" className="text-blue-600 font-medium hover:underline">
              Browse courses
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((enr) => (
              <Link
                key={enr._id}
                to={`/learn/${enr.course._id}`}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition"
              >
                <div className="h-36 bg-gray-100">
                  {enr.course.thumbnail ? (
                    <img src={enr.course.thumbnail} alt={enr.course.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                      No thumbnail
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 line-clamp-2">{enr.course.title}</h3>
                  <p className="text-sm text-blue-600 font-medium mt-2">Continue Learning →</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyLearning;