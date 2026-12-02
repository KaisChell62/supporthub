import { useState } from 'react';
import { Link } from 'react-router';

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RULES = '12 caractères minimum : majuscule, minuscule, chiffre et caractère spécial';

function isStrongPassword(password) {
  return (
    password.length >= 12 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

function Field({ label, name, type = 'text', value, error, help, placeholder, autoComplete, onChange }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        onChange={onChange}
      />
      {help && !error && <p className="help">{help}</p>}
      {error && <p className="error" id={`${name}-error`}>⚠ {error}</p>}
    </div>
  );
}

export default function Auth({ mode, onLogin }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '', acceptPrivacy: false });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  function validate() {
    const newErrors = {};
    if (isRegister && !form.fullName.trim()) newErrors.fullName = 'Le nom est obligatoire.';
    if (!EMAIL_FORMAT.test(form.email)) newErrors.email = "L'email n'est pas valide.";
    if (!isRegister && !form.password) newErrors.password = 'Le mot de passe est obligatoire.';
    if (isRegister && !isStrongPassword(form.password)) newErrors.password = `Le mot de passe doit contenir ${PASSWORD_RULES}.`;
    if (isRegister && form.confirmPassword !== form.password) newErrors.confirmPassword = 'Les mots de passe ne sont pas identiques.';
    if (isRegister && !form.acceptPrivacy) newErrors.acceptPrivacy = 'Vous devez accepter la politique de confidentialité.';
    return newErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    setServerError('');
    if (Object.keys(newErrors).length > 0) return;

    const response = await fetch(`/api/auth/${isRegister ? 'register' : 'login'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok) return setServerError(data.error);
    onLogin(data);
  }

  return (
    <form className="card auth-card" onSubmit={handleSubmit} noValidate>
      <h1>{isRegister ? 'Créer un compte' : 'Connexion'}</h1>
      {!isRegister && <p className="subtitle">Accédez à vos tickets d'assistance</p>}

      {isRegister && (
        <Field label="Nom complet" name="fullName" value={form.fullName} error={errors.fullName}
          placeholder="Marie Dupont" autoComplete="name" onChange={handleChange} />
      )}
      <Field label={isRegister ? 'Email professionnel' : 'Email'} name="email" type="email" value={form.email}
        error={errors.email} placeholder="exemple@entreprise.fr" autoComplete="email" onChange={handleChange} />
      <Field label="Mot de passe" name="password" type="password" value={form.password} error={errors.password}
        help={isRegister && PASSWORD_RULES} autoComplete={isRegister ? 'new-password' : 'current-password'}
        onChange={handleChange} />

      {isRegister && (
        <>
          <Field label="Confirmer le mot de passe" name="confirmPassword" type="password" value={form.confirmPassword}
            error={errors.confirmPassword} autoComplete="new-password" onChange={handleChange} />
          <div className="field">
            <label className="checkbox">
              <input type="checkbox" name="acceptPrivacy" checked={form.acceptPrivacy} onChange={handleChange} />
              J'accepte la <Link to="/mentions-legales">politique de confidentialité (RGPD)</Link>
            </label>
            {errors.acceptPrivacy && <p className="error">⚠ {errors.acceptPrivacy}</p>}
          </div>
        </>
      )}

      {serverError && <p className="error" role="alert">⚠ {serverError}</p>}
      <button type="submit" className="button button-full">
        {isRegister ? 'Créer mon compte' : 'Se connecter'}
      </button>

      <p className="switch-link">
        {isRegister ? 'Déjà un compte ? ' : 'Pas encore de compte ? '}
        <Link to={isRegister ? '/connexion' : '/inscription'}>{isRegister ? 'Se connecter' : 'Créer un compte'}</Link>
      </p>
    </form>
  );
}
