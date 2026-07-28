import { useState, useEffect } from 'react';
import { useAuth } from '../../state/AuthContext.jsx';
import { updateNote, deleteNote } from '../../lib/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

function ConfirmationModal({ isOpen, onClose, onConfirm, title, children }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center"
      onClick={onClose}
    >
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md m-4" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        <div className="mt-2 text-sm text-slate-600">{children}</div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white rounded-md border border-slate-300 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function NoteCard({ note, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(note.transcript);
  const { api } = useAuth();
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  const handleSave = async () => {
    if (editText === note.transcript) {
      setIsEditing(false);
      return;
    }

    const toastId = toast.loading('Saving note...');
    try {
      const response = await updateNote(api, note._id, editText);
      onUpdate(response.data.note);
      toast.success('Note saved!', { id: toastId });
      setIsEditing(false);
    } catch (error) {
      const message = error.response?.data?.message || 'Could not save note.';
      toast.error(message, { id: toastId });
    }
  };

  const handleDelete = () => {
    setDeleteModalOpen(false);
    onDelete(note._id);
  };

  return (
    <>
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Note"
      >
        <p>Are you sure you want to delete this note? This action cannot be undone.</p>
      </ConfirmationModal>
      <div className="bg-white p-4 rounded-lg shadow-md border border-slate-200">
        <div className="text-xs text-slate-500 mb-2">
          {new Date(note.createdAt).toLocaleString()}
        </div>
        {isEditing ? (
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="w-full p-2 border rounded-md text-sm text-slate-800"
            rows={4}
          />
        ) : (
          <p className="text-sm text-slate-700 whitespace-pre-wrap">{note.transcript}</p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          {isEditing ? (
            <>
              <button onClick={() => setIsEditing(false)} className="text-sm text-slate-600 hover:text-slate-900">Cancel</button>
              <button onClick={handleSave} className="text-sm font-semibold text-brand-600 hover:text-brand-800">Save</button>
            </>
          ) : (
            <>
              <button onClick={() => setDeleteModalOpen(true)} className="text-sm font-semibold text-red-600 hover:text-red-800">Delete</button>
              <button onClick={() => setIsEditing(true)} className="text-sm font-semibold text-slate-600 hover:text-slate-900">Edit</button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function AudioUploader({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const { api } = useAuth();

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first.');
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading('Uploading and transcribing...');

    const formData = new FormData();
    formData.append('audio', file);

    try {
      const { data } = await api.post('/api/transcribe', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Transcription successful!', { id: toastId });
      onUploadSuccess(data.note);
      setFile(null); // Reset file input
    } catch (error) {
      const message = error.response?.data?.message || 'Upload failed. Please try again.';
      toast.error(message, { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
      <h2 className="text-lg font-semibold text-slate-800">Transcribe New Audio</h2>
      <div className="mt-4 flex flex-col sm:flex-row items-center gap-4">
        <label className="w-full sm:w-auto flex-grow">
          <span className="sr-only">Choose file</span>
          <input type="file" onChange={handleFileChange} accept="audio/*" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"/>
        </label>
        <button
          onClick={handleUpload}
          disabled={!file || isUploading}
          className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-md hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? 'Transcribing...' : 'Upload & Transcribe'}
        </button>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { api } = useAuth();

  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    limit: 6 // Default limit
  });

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setIsLoading(true);
        // Pass the limit to the API call
        const response = await api.get(`/api/notes?page=${pagination.currentPage}&limit=${pagination.limit}`);
        setNotes(response.data.notes);
        // Update pagination state from the response
        setPagination({ currentPage: response.data.currentPage, totalPages: response.data.totalPages, limit: response.data.limit });
      } catch (err) {
        setError('Failed to fetch notes. Please try again later.');
        toast.error('Failed to fetch notes.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotes();
  }, [api, pagination.currentPage]);

  const handleNoteUpdate = (updatedNote) => {
    setNotes(currentNotes =>
      currentNotes.map(n => (n._id === updatedNote._id ? updatedNote : n))
    );
  };

  const handleUploadSuccess = (newNote) => {
    
    if (pagination.currentPage === 1) {
      setNotes(currentNotes => [newNote, ...currentNotes].slice(0, pagination.limit));
    } else {
      handlePageChange(1);
    }
  };

  const handleNoteDelete = async (noteId) => {
    const originalNotes = [...notes];
    
    setNotes(currentNotes => currentNotes.filter(n => n._id !== noteId));

    const toastId = toast.loading('Deleting note...');
    try {
      await deleteNote(api, noteId);
      toast.success('Note deleted.', { id: toastId });
    } catch (error) {
      
      setNotes(originalNotes);
      const message = error.response?.data?.message || 'Could not delete note.';
      toast.error(message, { id: toastId });
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    setPagination(prev => ({ ...prev, currentPage: newPage }));
    
    window.scrollTo(0, 0);
  };

  if (isLoading) {
    return <div className="text-center p-8">Loading your notes...</div>;
  }

  if (error) {
    return <div className="text-center p-8 text-red-500">{error}</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 relative">
      <button
        onClick={() => navigate('/')}
        className="absolute top-4 left-4 px-3 py-1 text-sm font-medium text-slate-700 bg-white rounded-md border border-slate-300 hover:bg-slate-50"
      >
        ← Back to Landing
      </button>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Your Voice Notes</h1>
      <AudioUploader onUploadSuccess={handleUploadSuccess} />
      {notes.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map(note => (
            <NoteCard key={note._id} note={note} onUpdate={handleNoteUpdate} onDelete={handleNoteDelete} />
          ))}
        </div>
      ) : (
        <div className="text-center bg-slate-50 p-8 rounded-lg">
          <h3 className="text-lg font-semibold text-slate-800">No notes yet</h3>
          <p className="text-sm text-slate-600 mt-2"> 
            Transcribe your first voice note to see it here.
          </p>
        </div>
      )}
      {pagination.totalPages > 1 && (
        <div className="mt-8 flex justify-center items-center gap-4">
          <button
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            disabled={pagination.currentPage <= 1}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white rounded-md border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            disabled={pagination.currentPage >= pagination.totalPages}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white rounded-md border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}