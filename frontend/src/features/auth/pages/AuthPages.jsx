import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, Check, UserRound, Shield } from 'lucide-react'
import { roleHome } from '../../../constants/routes'
import { ROLES } from '../../../constants/roles'
import { authService } from '../services/authService'

export function AuthPage({
  mode,
  signIn,
  notify
}) {
  const nav = useNavigate();
  const [role, setRole] = useState(ROLES.CANDIDATE);
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isLogin = mode === 'login',
    isRegister = mode === 'register';
  const demoMode = import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true';
  const candidatePreviewRegistration = import.meta.env.DEV && isRegister && role === ROLES.CANDIDATE && import.meta.env.VITE_CANDIDATE_PREVIEW !== 'false';
  const recruiterPreviewRegistration = import.meta.env.DEV && isRegister && role === ROLES.RECRUITER && import.meta.env.VITE_RECRUITER_PREVIEW !== 'false';
  const adminPreviewLogin = import.meta.env.DEV && isLogin && role === ROLES.ADMIN && import.meta.env.VITE_ADMIN_PREVIEW_EMAIL && import.meta.env.VITE_ADMIN_PREVIEW_PASSWORD;
  const roleOptions = isLogin ? [{
    name: ROLES.CANDIDATE,
    label: 'Candidate Login',
    Icon: UserRound
  }, {
    name: ROLES.RECRUITER,
    label: 'Recruiter Login',
    Icon: BriefcaseBusiness
  }, {
    name: ROLES.ADMIN,
    label: 'Admin Login',
    Icon: Shield
  }] : [{
    name: ROLES.CANDIDATE,
    label: 'Candidate',
    Icon: UserRound
  }, {
    name: ROLES.RECRUITER,
    label: 'HR Recruiter',
    Icon: BriefcaseBusiness
  }];
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError('');
    if (isRegister && data.get('password') !== data.get('confirm')) {
      setError('Passwords do not match.');
      return;
    }
    if (mode === 'forgot') {
      setError('Password reset is not available until the backend provides a reset endpoint.');
      return;
    }
    setLoading(true);
    try {
      if (adminPreviewLogin && data.get('email') === import.meta.env.VITE_ADMIN_PREVIEW_EMAIL && data.get('password') === import.meta.env.VITE_ADMIN_PREVIEW_PASSWORD) {
        signIn('Artizent Admin', ROLES.ADMIN, data.get('email'));
        notify?.('Signed in to the local Admin preview.');
        nav(roleHome[ROLES.ADMIN]);
        return;
      }
      if (demoMode || candidatePreviewRegistration || recruiterPreviewRegistration) {
        signIn(isRegister ? data.get('name') : 'Alex Morgan', role, data.get('email'));
        notify?.(candidatePreviewRegistration ? 'Candidate preview account created.' : recruiterPreviewRegistration ? 'Recruiter preview account created.' : `Development demo: signed in as ${role}.`);
        nav(roleHome[role]);
        return;
      }
      const result = isLogin ? await authService.login({
        email: data.get('email'),
        password: data.get('password'),
        requestedRole: role
      }) : await authService.register({
        name: data.get('name'),
        email: data.get('email'),
        phone: data.get('phone'),
        password: data.get('password'),
        role
      });
      const account = result?.user || result?.data?.user;
      const actualRole = String(account?.role || '').toLowerCase();
      const expectedRole = role.toLowerCase();
      if (account && actualRole !== expectedRole) {
        setError(`This account is registered as ${account.role || 'a different role'}. Choose the matching account type to continue.`);
        notify?.('The account role does not match the selected sign-in option.', 'error');
        return;
      }
      if (isLogin && !account) {
        setError('The server did not return an account role, so sign-in was stopped.');
        notify?.('Sign-in could not be verified.', 'error');
        return;
      }
      if (account) {
        const roleName = actualRole === 'candidate' ? 'Candidate' : actualRole === 'recruiter' ? 'Recruiter' : actualRole === 'admin' ? 'Admin' : null;
        if (!roleName) {
          setError('The server returned an unsupported account role.');
          return;
        }
        signIn(account.name || account.fullName || data.get('name') || data.get('email'), roleName, account.email || data.get('email'));
        notify?.(isRegister ? 'Your account is ready.' : 'Signed in successfully.');
        nav(roleHome[roleName]);
      } else {
        notify?.('Registration received. Sign in when your account is ready.');
        nav('/login');
      }
    } catch (requestError) {
      const message = requestError?.response?.data?.message || requestError?.message || 'Please try again.';
      setError(message);
      notify?.(isLogin ? 'Sign-in failed. Check your details and try again.' : 'Registration failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }
  const heroTitle = isLogin ? 'Find Your Next Career Opportunity' : isRegister ? 'Create Your Professional Profile' : 'Welcome back to Artizent';
  const heroText = isLogin ? 'Connect with leading companies, discover opportunities and take the next step in your professional journey.' : isRegister ? 'Join Artizent and connect with opportunities that match your skills and ambitions.' : 'Return to your opportunities and keep your career moving forward.';
  const image = isRegister ? 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1500&q=85' : 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1500&q=85';
  return <main className={`auth-page auth-split ${isRegister ? 'auth-register' : 'auth-login'}`}>
    <section className="auth-visual" style={{
      '--auth-image': `url("${image}")`
    }} aria-label={isRegister ? 'Professionals collaborating in a modern workspace' : 'Professional working at a laptop in a modern workspace'}>
      <img className="auth-photo" src={image} alt={isRegister ? 'A diverse team collaborating around a table in a bright workspace' : 'A professional working at a laptop in a modern office'} onError={e => {
        e.currentTarget.style.display = 'none';
      }} />
      <div className="auth-visual-overlay" />
      <Link className="auth-visual-brand" to="/">artizent<span>.</span></Link>
      <div className="auth-visual-copy">
        <span className="auth-kicker">A BETTER WAY TO FIND YOUR FIT</span>
        <h1>{heroTitle}</h1>
        <p>{heroText}</p>
        <div className="auth-highlights">
          <span><Check size={15} /> Discover opportunities</span>
          <span><Check size={15} /> Connect with recruiters</span>
          <span><Check size={15} /> Track your career journey</span>
        </div>
      </div>
      <div className="auth-visual-footer">Make your next move a meaningful one.</div>
    </section>
    <section className="auth-panel">
      <div className="auth-form-wrap">
        <Link className="auth-panel-brand" to="/">artizent<span>.</span></Link>
        <div className="auth-card auth-premium-card">
          <div className="auth-form-heading">
            <span className="auth-eyebrow">{isLogin ? 'YOUR NEXT CHAPTER STARTS HERE' : isRegister ? 'BUILD YOUR PROFESSIONAL PROFILE' : 'ACCOUNT RECOVERY'}</span>
            <h2>{isLogin ? 'Welcome back' : isRegister ? 'Create your account' : 'Reset your password'}</h2>
            <p>{isLogin ? 'Sign in to find your next opportunity.' : isRegister ? 'Set up your profile and find work that fits.' : 'We’ll help you get back into your account.'}</p>
          </div>
          {(demoMode || candidatePreviewRegistration || recruiterPreviewRegistration || adminPreviewLogin) && <div className="demo-note">{candidatePreviewRegistration ? 'Candidate preview registration is enabled for local development.' : recruiterPreviewRegistration ? 'Recruiter preview registration is enabled for local development.' : adminPreviewLogin ? 'Local Admin preview credentials are enabled for development.' : 'Development demo mode is enabled.'}</div>}
          {(isLogin || isRegister) && <div className={`role-select ${isLogin ? 'login-role-select' : 'register-role-select'}`} role="group" aria-label={isLogin ? 'Choose account type' : 'Choose registration type'}>{roleOptions.map(item => <button key={item.name} className={role === item.name ? 'selected' : ''} onClick={() => setRole(item.name)} type="button" aria-pressed={role === item.name}><item.Icon className="role-icon" size={17} aria-hidden="true" /><span className="role-desktop-label">{item.label}</span><span className="role-mobile-label">{item.name}</span></button>)}</div>}
          <form onSubmit={submit} className="auth-form">
            {isRegister && <label>Full name<input name="name" autoComplete="name" placeholder="Alex Morgan" required /></label>}
            <label>Email address<input type="email" name="email" autoComplete="email" placeholder="you@company.com" required /></label>
            {isRegister && <label>Phone number<input type="tel" name="phone" autoComplete="tel" placeholder="+1 (555) 000-0000" required /></label>}
            {mode !== 'forgot' && <label>Password<div className="password-wrap"><input name="password" autoComplete={isLogin ? 'current-password' : 'new-password'} type={show ? 'text' : 'password'} placeholder="At least 8 characters" minLength="8" required /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button></div></label>}
            {isRegister && <label>Confirm password<input name="confirm" autoComplete="new-password" type="password" placeholder="Repeat your password" required /></label>}
            {isLogin && <div className="form-between"><label className="check-label"><input type="checkbox" name="remember" /> <span>Remember me</span></label><Link to="/forgot-password">Forgot password?</Link></div>}
            {isRegister && <label className="check-label terms-check"><input type="checkbox" name="terms" required /> <span>I agree to the <a href="#terms">Terms and Conditions</a></span></label>}
            {error && <div className="form-message" role="alert">{error}</div>}
            <button className="button primary full auth-submit" type="submit" disabled={loading}>{loading ? <><span className="auth-spinner" /> {isLogin ? 'Signing in…' : 'Creating account…'}</> : isLogin ? 'Sign In' : isRegister ? 'Create account' : 'Send reset link'}</button>
          </form>
          <div className="auth-footer">{isLogin ? <>Don't have an account? <Link to="/register">Create one.</Link></> : isRegister ? <>Already have an account? <Link to="/login">Sign in</Link></> : <>Remembered it? <Link to="/login">Back to sign in</Link></>}</div>
          <p className="auth-note">Your information stays private and secure</p>
        </div>
        <div className="auth-bottom">© 2025 Artizent, Inc. <span>·</span> <a href="#privacy">Privacy</a> <span>·</span> <a href="#terms">Terms</a></div>
      </div>
    </section>
  </main>;
}

export function Guard({
  user,
  role,
  children
}) {
  if (!user) return <NavigateLogin />;
  if (user.role !== role) return <Navigate to={roleHome[user.role] || '/'} replace />;
  return children;
}

export function NavigateLogin() {
  const loc = useLocation();
  return <Navigate to="/login" state={{
    from: loc.pathname
  }} replace />;
}
