/*
 * Unified auth operations routing between Supabase Auth and local fallback auth.
 * Course concept: Service abstraction, async/await, automatic student onboarding.
 */
import { supabase, isSupabaseConfigured } from './supabase.js';
import {
  getLocalSession,
  localSignIn,
  localSignUp,
  localSignOut,
  localUpdatePassword,
  localClaimStudent,
} from './localAuth.js';
import { fetchSupabaseProfile, claimSupabaseStudent } from './profileService.js';
import { onboardStudentAccount, normalizeStudentDetails } from './studentOnboarding.js';
import { normalizeAccountType } from '../utils/roleHome.js';

export async function getInitialSession() {
  if (!isSupabaseConfigured || !supabase) {
    return getLocalSession();
  }
  const { data } = await supabase.auth.getSession();
  const authUser = data && data.session ? data.session.user : null;
  if (!authUser) return null;
  const profile = await fetchSupabaseProfile(authUser.id);
  return { user: authUser, profile };
}

export async function signUpAccount({ email, password, fullName, accountType, rollNo, studentDetails = null }) {
  const safeType = normalizeAccountType(accountType);
  const details = safeType === 'student'
    ? normalizeStudentDetails({ ...(studentDetails || {}), rollNo: studentDetails?.rollNo || rollNo })
    : null;

  if (!isSupabaseConfigured || !supabase) {
    return localSignUp({ email, password, fullName, accountType: safeType, rollNo, studentDetails: details });
  }

  const cleanEmail = String(email || '').trim();
  const cleanName = String(fullName || '').trim();
  const cleanRoll = details ? details.rollNo : '';
  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        full_name: cleanName,
        account_type: safeType,
        roll_no: cleanRoll,
        student_details: details,
      },
    },
  });
  if (error) throw new Error(error.message || 'Sign up failed.');
  if (!data.session) {
    return { user: data.user, profile: null, needsConfirmation: true, claimFailed: false };
  }

  let profile = await fetchSupabaseProfile(data.user.id);
  if (safeType === 'student' && cleanRoll && profile && !profile.student_id) {
    await onboardStudentAccount({ userId: data.user.id, fullName: cleanName, email: cleanEmail, details });
    await supabase.auth.updateUser({ data: { roll_no: '', student_details: null } });
    profile = await fetchSupabaseProfile(data.user.id);
  }
  return { user: data.user, profile, needsConfirmation: false, claimFailed: false };
}

export async function signInAccount(email, password) {
  if (!isSupabaseConfigured || !supabase) {
    return localSignIn(email, password);
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(email || '').trim(),
    password,
  });
  if (error) throw new Error('Wrong email or password');

  let profile = await fetchSupabaseProfile(data.user.id);
  let claimFailed = false;
  const meta = data.user && data.user.user_metadata ? data.user.user_metadata : {};
  if (profile && profile.role === 'student' && !profile.student_id) {
    if (meta.student_details && meta.student_details.rollNo) {
      await onboardStudentAccount({
        userId: data.user.id,
        fullName: profile.full_name || meta.full_name,
        email: data.user.email,
        details: meta.student_details,
      });
      await supabase.auth.updateUser({ data: { roll_no: '', student_details: null } });
      profile = await fetchSupabaseProfile(data.user.id);
    } else if (meta.roll_no) {
      const claimedId = await claimSupabaseStudent(meta.roll_no);
      await supabase.auth.updateUser({ data: { roll_no: '' } });
      if (claimedId) profile = await fetchSupabaseProfile(data.user.id);
      else claimFailed = true;
    }
  }
  return { user: data.user, profile, claimFailed };
}

export async function signOutAccount() {
  if (isSupabaseConfigured && supabase) await supabase.auth.signOut();
  else localSignOut();
}

export async function sendPasswordReset(email) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.auth.resetPasswordForEmail(String(email || '').trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
}

export async function updateAccountPassword(newPassword) {
  if (!isSupabaseConfigured || !supabase) return localUpdatePassword(newPassword);
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message || 'Could not update password.');
  return undefined;
}

export async function claimStudentForUser(userId, rollNo) {
  if (!userId) return null;
  if (!isSupabaseConfigured || !supabase) return localClaimStudent(userId, rollNo);
  return claimSupabaseStudent(rollNo);
}
