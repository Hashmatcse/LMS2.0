import { useState, useEffect } from 'react';
import { useParams,useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player';
import toast from 'react-hot-toast';
import { getCourseApi } from '../../api/courseApi';
import { getProgressApi, updateProgressApi } from '../../api/progressApi';
import { checkEnrollmentApi } from '../../api/enrollmentApi';


function Player() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [activeLecture, setActiveLecture] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const enrollRes = await checkEnrollmentApi(courseId);
        if (!enrollRes.data.data.enrolled) {
          toast.error('You are not enrolled in this course');
          return navigate(`/courses/${courseId}`);
        }

        const [courseRes, progressRes] = await Promise.all([
          getCourseApi(courseId),
          getProgressApi(courseId),
        ]);
        setCourse(courseRes.data.data);
        setProgress(progressRes.data.data);

        const allLectures = courseRes.data.data.sections.flatMap((s) => s.lectures);
        const lastId = progressRes.data.data.lastWatchedLecture;
        const resumeLecture = allLectures.find((l) => l._id === lastId) || allLectures[0];
        setActiveLecture(resumeLecture);
      } catch {
        toast.error('Failed to load course');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [courseId]);

  const handleLectureEnd = async () => {
    if (!activeLecture) return;
    try {
      const res = await updateProgressApi(courseId, activeLecture._id);
      setProgress(res.data.data);
      toast.success('Progress saved');
    } catch {
      // silent
    }
  };

  const isCompleted = (lectureId) =>
    progress?.completedLectures?.some((id) => id === lectureId);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!course || !activeLecture) return <div className="min-h-screen flex items-center justify-center">No lectures available</div>;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col lg:flex-row">
      {/* Video area */}
      <div className="flex-1 flex flex-col">
        <div className="bg-black aspect-video">
          <ReactPlayer
            src={activeLecture.videoUrl}
            controls
            width="100%"
            height="100%"
            onEnded={handleLectureEnd}
          />
        </div>
        <div className="p-6 text-white">
          <h1 className="text-xl font-bold">{activeLecture.title}</h1>
          <p className="text-sm text-gray-400 mt-1">{course.title}</p>
          {progress && (
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>Progress</span>
                <span>{progress.percentComplete}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${progress.percentComplete}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lecture sidebar */}
      <div className="w-full lg:w-80 bg-gray-900 border-l border-gray-800 overflow-y-auto max-h-screen">
        {course.sections.map((section) => (
          <div key={section._id} className="border-b border-gray-800">
            <h3 className="text-white font-semibold px-4 py-3 text-sm">{section.title}</h3>
            {section.lectures.map((lecture) => (
              <button
                key={lecture._id}
                onClick={() => setActiveLecture(lecture)}
                className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition ${
                  activeLecture._id === lecture._id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    isCompleted(lecture._id) ? 'bg-green-400' : 'bg-gray-600'
                  }`}
                />
                {lecture.title}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Player;