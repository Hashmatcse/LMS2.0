import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  getCourseApi,
  uploadThumbnailApi,
  addSectionApi,
  addLectureApi,
  publishCourseApi,
} from '../../api/courseApi';

function ManageCourse() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sectionTitle, setSectionTitle] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [lectureUploads, setLectureUploads] = useState({}); // { sectionId: { title, file, uploading } }

  const fetchCourse = async () => {
    try {
      const res = await getCourseApi(id);
      setCourse(res.data.data);
    } catch {
      toast.error('Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const handleThumbnailUpload = async () => {
    if (!thumbnailFile) return toast.error('Choose an image first');
    setUploadingThumb(true);
    const formData = new FormData();
    formData.append('thumbnail', thumbnailFile);
    try {
      await uploadThumbnailApi(id, formData);
      toast.success('Thumbnail uploaded');
      fetchCourse();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleAddSection = async (e) => {
    e.preventDefault();
    if (!sectionTitle.trim()) return;
    try {
      await addSectionApi(id, sectionTitle);
      setSectionTitle('');
      toast.success('Section added');
      fetchCourse();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add section');
    }
  };

  const handleLectureFieldChange = (sectionId, field, value) => {
    setLectureUploads((prev) => ({
      ...prev,
      [sectionId]: { ...prev[sectionId], [field]: value },
    }));
  };

  const handleAddLecture = async (sectionId) => {
    const data = lectureUploads[sectionId];
    if (!data?.title || !data?.file) return toast.error('Add a title and choose a video');

    handleLectureFieldChange(sectionId, 'uploading', true);
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('video', data.file);

    try {
      await addLectureApi(id, sectionId, formData);
      toast.success('Lecture uploaded');
      setLectureUploads((prev) => ({ ...prev, [sectionId]: {} }));
      fetchCourse();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
      handleLectureFieldChange(sectionId, 'uploading', false);
    }
  };

  const handlePublish = async () => {
    try {
      await publishCourseApi(id);
      toast.success('Course published!');
      fetchCourse();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!course) return <div className="min-h-screen flex items-center justify-center">Course not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Header */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
            <p className="text-gray-500 mt-1">{course.description}</p>
            <span
              className={`inline-block mt-2 text-xs font-medium px-2 py-1 rounded-full ${
                course.isPublished ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
              }`}
            >
              {course.isPublished ? 'Published' : 'Draft'}
            </span>
          </div>
          {!course.isPublished && (
            <button
              onClick={handlePublish}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition whitespace-nowrap"
            >
              Publish Course
            </button>
          )}
        </div>

        {/* Thumbnail */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="font-semibold text-gray-900 mb-3">Thumbnail</h2>
          {course.thumbnail && (
            <img src={course.thumbnail} alt="thumbnail" className="w-64 h-36 object-cover rounded-lg mb-3" />
          )}
          <div className="flex gap-3 items-center">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setThumbnailFile(e.target.files[0])}
              className="text-sm"
            />
            <button
              onClick={handleThumbnailUpload}
              disabled={uploadingThumb}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
            >
              {uploadingThumb ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </div>

        {/* Add Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="font-semibold text-gray-900 mb-3">Add Section</h2>
          <form onSubmit={handleAddSection} className="flex gap-3">
            <input
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              placeholder="e.g. Introduction"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition"
            >
              Add
            </button>
          </form>
        </div>

        {/* Sections + Lectures */}
        {course.sections.map((section) => (
          <div key={section._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">{section.title}</h3>

            <ul className="space-y-2 mb-4">
              {section.lectures.map((lecture) => (
                <li key={lecture._id} className="text-sm text-gray-600 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full" />
                  {lecture.title}
                </li>
              ))}
              {section.lectures.length === 0 && (
                <li className="text-sm text-gray-400">No lectures yet</li>
              )}
            </ul>

            <div className="border-t border-gray-100 pt-4 space-y-2">
              <input
                placeholder="Lecture title"
                value={lectureUploads[section._id]?.title || ''}
                onChange={(e) => handleLectureFieldChange(section._id, 'title', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex gap-3 items-center">
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => handleLectureFieldChange(section._id, 'file', e.target.files[0])}
                  className="text-sm flex-1"
                />
                <button
                  onClick={() => handleAddLecture(section._id)}
                  disabled={lectureUploads[section._id]?.uploading}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 whitespace-nowrap"
                >
                  {lectureUploads[section._id]?.uploading ? 'Uploading...' : 'Add Lecture'}
                </button>
              </div>
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}

export default ManageCourse;