import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/axios';
import GoogleAuthButton from '../components/GoogleAuthButton';
import '../styles/auth.css';

export default function AuthPage() {
  const { user, loading, signIn, signUp, googleSignIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [isSignUp, setIsSignUp] = useState(false); // was container.classList "active"
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [signInForm, setSignInForm] = useState({ email: '', password: '' });
  const [signUpForm, setSignUpForm] = useState({ username: '', email: '', password: '' });

  if (!loading && user) return <Navigate to={redirectTo} replace />;

  const run = async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSignIn = (e) => {
    e.preventDefault();
    run(() => signIn(signInForm.email, signInForm.password));
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    run(() => signUp(signUpForm.username, signUpForm.email, signUpForm.password));
  };

  const handleGoogle = (credential) => run(() => googleSignIn(credential));

  const toggle = (value) => {
    setError('');
    setIsSignUp(value);
  };

  return (
    <div className="auth-page">
      {location.state?.message && <p className="auth-message">{location.state.message}</p>}

      <div className={`container ${isSignUp ? 'active' : ''}`}>
        {/* ---------- Sign up ---------- */}
        <div className="form-container sign-up">
          <form onSubmit={handleSignUp}>
            <h1>Create Account</h1>
            <GoogleAuthButton mode="signup" onCredential={handleGoogle} onError={setError} />
            <span>or use your email for registration</span>
            <input
              type="text"
              placeholder="Name"
              required
              value={signUpForm.username}
              onChange={(e) => setSignUpForm({ ...signUpForm, username: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email"
              required
              value={signUpForm.email}
              onChange={(e) => setSignUpForm({ ...signUpForm, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              required
              minLength={6}
              value={signUpForm.password}
              onChange={(e) => setSignUpForm({ ...signUpForm, password: e.target.value })}
            />
            {isSignUp && error && <p className="error-text">{error}</p>}
            <button type="submit" disabled={busy}>
              {busy ? 'Please wait...' : 'Sign Up'}
            </button>
          </form>
        </div>

        {/* ---------- Sign in ---------- */}
        <div className="form-container sign-in">
          <form onSubmit={handleSignIn}>
            <h1>Sign In</h1>
            <GoogleAuthButton mode="signin" onCredential={handleGoogle} onError={setError} />
            <span>or use your email password</span>
            <input
              type="email"
              placeholder="Email"
              required
              value={signInForm.email}
              onChange={(e) => setSignInForm({ ...signInForm, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              required
              value={signInForm.password}
              onChange={(e) => setSignInForm({ ...signInForm, password: e.target.value })}
            />
            {!isSignUp && error && <p className="error-text">{error}</p>}
            <button type="submit" disabled={busy}>
              {busy ? 'Please wait...' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* ---------- Sliding panel ---------- */}
        <div className="toggle-container">
          <div className="toggle">
            <div className="toggle-panel toggle-left">
              <h1>Welcome Back!</h1>
              <p>Enter your personal details to use all of site features</p>
              <button className="hidden" type="button" onClick={() => toggle(false)}>
                Sign In
              </button>
            </div>
            <div className="toggle-panel toggle-right">
              <h1>Hello, Friend!</h1>
              <p>Register with personal details to use all of site features</p>
              <button className="hidden" type="button" onClick={() => toggle(true)}>
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>

      <button className="link-button mobile-only" type="button" onClick={() => toggle(!isSignUp)}>
        {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
      </button>

      <button className="link-button" type="button" onClick={() => navigate('/')}>
        ← continue to the shop
      </button>
    </div>
  );
}
