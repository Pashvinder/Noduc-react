/*
 * Prompt banner asking signed-in users without a profile picture to add one.
 * Course concept: Conditional rendering, role-scoped profile link, non-intrusive reminder.
 */
import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { getUserAvatarSrc } from '../utils/navConfig.js';

function ProfilePhotoPrompt() {
  const { role, profile } = useAuth();
  const { students } = useStudents();
  if (!role) return null;

  const avatarSrc = getUserAvatarSrc(role, profile, students);
  if (avatarSrc) return null;

  const targetPath = role === 'student' ? '/me/profile' : '/account';

  return (
    <div className="alert-card alert-card-info photo-prompt-banner" role="status">
      <div className="photo-prompt-copy">
        <Camera size={18} aria-hidden="true" />
        <div>
          <strong>Add your profile picture: </strong>
          <span>Complete your account by uploading a profile photo.</span>
        </div>
      </div>
      <Link to={targetPath} className="photo-prompt-cta">
        Add photo
      </Link>
    </div>
  );
}

export default ProfilePhotoPrompt;
