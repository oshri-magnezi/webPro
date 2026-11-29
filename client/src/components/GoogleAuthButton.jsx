import { GoogleLogin } from '@react-oauth/google';

// Official Google Identity Services button.
// On success Google gives us a "credential" (ID token) that we send to our server,
// the server verifies it with Google and signs the user in (or creates the account).
export default function GoogleAuthButton({ mode = 'signin', onCredential, onError }) {
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    return <p className="google-missing">Google login: set VITE_GOOGLE_CLIENT_ID in client/.env</p>;
  }

  return (
    <div className="google-btn">
      <GoogleLogin
        text={mode === 'signup' ? 'signup_with' : 'signin_with'}
        shape="pill"
        width="240"
        onSuccess={(res) => onCredential(res.credential)}
        onError={() => onError?.('Google sign in was cancelled or failed')}
      />
    </div>
  );
}
